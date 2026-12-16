const { chat } = require('./providers');
const { FEATURES } = require('./features');
const AiSetting = require('../../models/AiSetting');

// Last-resort defaults. Replace with ids that exist in your refreshed model list.
const DEFAULTS = [
  { provider: 'nvidia',     modelId: 'nvidia/nemotron-3.5-lightning-30b-a3b' },
  { provider: 'openrouter', modelId: 'nvidia/nemotron-3.5-lightning:free' },
  { provider: 'openrouter', modelId: 'nvidia/nemotron-3-ultra-550b-a55b:free' },
];

async function runAI(feature, userContent, opts = {}) {
  const f = FEATURES[feature];
  if (!f) throw new Error(`Unknown AI feature: ${feature}`);

  const messages = [
    { role: 'system', content: [f.system, opts.context].filter(Boolean).join('\n') },
    ...(Array.isArray(userContent) ? userContent : [{ role: 'user', content: userContent }]),
  ];

  const setting = await AiSetting.findOne({ feature });
  const attempts = [];
  if (setting) {
    attempts.push({ provider: setting.provider, modelId: setting.modelId });
    if (setting.fallbackProvider && setting.fallbackModelId)
      attempts.push({ provider: setting.fallbackProvider, modelId: setting.fallbackModelId });
  }
  attempts.push(...DEFAULTS);
  // A model picked by the user is used on its own, with no silent fallback
  if (opts.only) attempts.splice(0, attempts.length, opts.only);

  const errors = [];
  for (const a of attempts) {
    try {
      const text = await chat(a.provider, a.modelId, messages, opts);
      return { text, provider: a.provider, model: a.modelId };
    } catch (e) {
      console.error(`[AI] ${a.provider}/${a.modelId} failed: ${e.message}`);
      errors.push(`${a.provider}/${a.modelId}: ${e.message}`);
    }
  }
  throw new Error('All AI providers failed. ' + errors.join(' | '));
}

module.exports = { runAI };