const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const { PROVIDERS, listModels, chat } = require('../services/ai/providers');
const { FEATURES, tagModel } = require('../services/ai/features');
const { runAI } = require('../services/ai');
const { asyncHandler } = require('../utils/helpers');
const Pet = require('../models/Pet');
const AiModel = require('../models/AiModel');
const AiSetting = require('../models/AiSetting');

router.use(protect);

// ---- Any signed-in user: dashboard chat ----
const NOT_CHAT = /embed|rerank|guard|safety|whisper|tts|stt|image|diffusion|clip|parse|moderation|audio|ocr|dall-e|realtime|transcribe|detector|gliner|sora|babbage|davinci/i;
// OpenRouter is limited to free models so users cannot run up a bill
const usable = (m) => !NOT_CHAT.test(m.modelId) && !m.modelId.startsWith('~') && (m.provider !== 'openrouter' || m.isFree);
const hasKey = (p) => Boolean(process.env[p.toUpperCase() + '_API_KEY']);

async function refreshModels() {
  const summary = {};
  await Promise.all(PROVIDERS.filter(hasKey).map(async (p) => {
    try {
      const models = await listModels(p);
      const ops = models.map((m) => ({ updateOne: { filter: { provider: p, modelId: m.modelId }, update: { $set: { ...m, tags: tagModel(m) } }, upsert: true } }));
      if (ops.length) await AiModel.bulkWrite(ops);
      summary[p] = { ok: true, count: models.length };
    } catch (e) { summary[p] = { ok: false, error: e.message }; }
  }));
  return summary;
}

router.get('/chat/models', asyncHandler(async (req, res) => {
  const all = (await AiModel.find().sort({ modelId: 1 })).filter(usable);
  res.json({ data: ['nvidia', 'openrouter', 'openai'].filter(hasKey).map((id) => {
    const mine = all.filter((m) => m.provider === id);
    const suggested = mine.filter((m) => m.tags.includes('fast')).slice(0, 8).map((m) => m.modelId);
    return { id, suggested, models: mine.map((m) => m.modelId) };
  }) });
}));

let lastRefresh = 0; // simple cooldown, per server instance
router.post('/chat/refresh', asyncHandler(async (req, res) => {
  if (Date.now() - lastRefresh < 60000) return res.status(429).json({ message: 'Models were just refreshed. Try again in a minute.' });
  lastRefresh = Date.now();
  res.json({ data: await refreshModels() });
}));

router.post('/chat', asyncHandler(async (req, res) => {
  const { provider, modelId, petId } = req.body;
  const history = (Array.isArray(req.body.messages) ? req.body.messages : []).slice(-10)
    .filter((m) => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  if (history[history.length - 1]?.role !== 'user') return res.status(400).json({ message: 'Enter a question' });

  let only;
  if (modelId) {
    const found = await AiModel.findOne({ provider: String(provider), modelId: String(modelId) });
    if (!found || !usable(found)) return res.status(400).json({ message: 'That model is not available' });
    only = { provider: found.provider, modelId: found.modelId };
  }
  let context = '';
  if (petId) {
    const pet = await Pet.findOne({ _id: String(petId), owner: req.user._id });
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    const { name, type, breed, gender, ageYears, weight, allergies, medicalConditions } = pet;
    context = 'The question is about this pet: ' + JSON.stringify({ name, type, breed, gender, ageYears, weightKg: weight, allergies, medicalConditions });
  }
  let reason = '';
  if (only) {
    try {
      return res.json({ data: await runAI('chatbot', history, { only, context }) });
    } catch (e) {
      console.error(e.message);
      const code = e.message.match(/\b(401|402|403|404|410|429|5\d\d)\b/)?.[1];
      reason = code ? `error ${code}` : /timed? ?out/i.test(e.message) ? 'timed out' : /empty reply/i.test(e.message) ? 'empty reply' : 'no response';
    }
  }
  try {
    const out = await runAI('chatbot', history, { context });
    if (reason) out.text = `(${only.modelId} failed: ${reason}. A backup model answered.)\n\n${out.text}`;
    res.json({ data: out });
  } catch (e) {
    console.error(e.message);
    res.status(502).json({ message: reason ? `The selected model failed (${reason}) and the backups did too.` : 'The assistant is unavailable right now.' });
  }
}));

router.use(authorize('admin'));

// 1. Refresh models from all providers
router.post('/models/refresh', asyncHandler(async (req, res) => {
  const summary = {};
  for (const p of PROVIDERS) {
    try {
      const models = await listModels(p);
      const ops = models.map((m) => ({
        updateOne: {
          filter: { provider: m.provider, modelId: m.modelId },
          update: { $set: { ...m, tags: tagModel(m) } },
          upsert: true,
        },
      }));
      if (ops.length) await AiModel.bulkWrite(ops);
      summary[p] = { ok: true, count: models.length };
    } catch (e) {
      summary[p] = { ok: false, error: e.message };
    }
  }
  res.json(summary);
}));

// 2. List saved models (optional ?provider=nvidia&search=llama&tag=fast)
router.get('/models', asyncHandler(async (req, res) => {
  const q = {};
  if (req.query.provider) q.provider = req.query.provider;
  if (req.query.tag) q.tags = req.query.tag;
  if (req.query.search) q.modelId = new RegExp(String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  res.json(await AiModel.find(q).sort({ provider: 1, modelId: 1 }).limit(500));
}));

// 3. Features and their current selection
router.get('/features', asyncHandler(async (req, res) => {
  const settings = await AiSetting.find();
  res.json(Object.entries(FEATURES).map(([key, f]) => ({
    key, label: f.label, needs: f.needs,
    selected: settings.find((s) => s.feature === key) || null,
  })));
}));

// 4. Suggested models for a feature
router.get('/suggestions/:feature', asyncHandler(async (req, res) => {
  const f = FEATURES[req.params.feature];
  if (!f) return res.status(404).json({ error: 'Unknown feature' });

  const q = { tags: { $in: f.needs }, modelId: { $not: /^~/ } };
  if (req.query.provider) q.provider = req.query.provider;
  const models = await AiModel.find(q).limit(1000);

  const scored = models.map((m) => ({
    m, score: f.needs.filter((n) => m.tags.includes(n)).length,
  }));
  scored.sort((a, b) => (b.score - a.score) || (b.m.isFree - a.m.isFree) || a.m.modelId.localeCompare(b.m.modelId));

  const count = {};
  const suggested = [];
  for (const { m } of scored) {
    count[m.provider] = (count[m.provider] || 0) + 1;
    if (count[m.provider] <= 8) suggested.push(m);
  }
  res.json({ feature: req.params.feature, needs: f.needs, suggested });
}));

// 5. Save the selected model for a feature
router.put('/settings/:feature', asyncHandler(async (req, res) => {
  if (!FEATURES[req.params.feature]) return res.status(404).json({ error: 'Unknown feature' });
  const { provider, modelId, fallbackProvider, fallbackModelId } = req.body;
  if (!provider || !modelId) return res.status(400).json({ error: 'provider and modelId required' });
  const s = await AiSetting.findOneAndUpdate(
    { feature: req.params.feature },
    { provider, modelId, fallbackProvider, fallbackModelId },
    { upsert: true, new: true }
  );
  res.json(s);
}));

// 6. Test a feature with a prompt
router.post('/test', asyncHandler(async (req, res) => {
  try {
    const { feature, prompt } = req.body;
    res.json(await runAI(feature, prompt));
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
}));

router.post('/models/verify', asyncHandler(async (req, res) => {
  const { provider, modelId } = req.body;
  if (!provider || !modelId) return res.status(400).json({ error: 'provider and modelId required' });
  const t = Date.now();
  try {
    await chat(provider, modelId, [{ role: 'user', content: 'Say hi' }], { maxTokens: 30, allowEmpty: true });
    res.json({ ok: true, ms: Date.now() - t });
  } catch (e) {
    res.json({ ok: false, error: e.message.slice(0, 200) });
  }
}));

module.exports = router;