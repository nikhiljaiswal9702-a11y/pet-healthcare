import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { aiApi, petsApi } from '../services/api';
import { PageHeader, Spinner } from '../components/ui';
import { errMsg } from '../utils/format';

export default function Assistant() {
  const [chat, setChat] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const [pets, setPets] = useState([]);
  const [petId, setPetId] = useState('');
  const [providers, setProviders] = useState([]);
  const [provider, setProvider] = useState('');
  const [modelId, setModelId] = useState('');
  const [loadingModels, setLoadingModels] = useState(false);
  const current = providers.find((p) => p.id === provider);

  const loadModels = () => aiApi.models().then((r) => setProviders(r.data.data)).catch((e) => toast.error(errMsg(e)));
  useEffect(() => {
    petsApi.list().then((r) => setPets(r.data.data)).catch(() => {});
    loadModels();
  }, []);

  const refresh = async () => {
    setLoadingModels(true);
    try {
      const { data } = await aiApi.refresh();
      Object.entries(data.data).forEach(([p, s]) => (s.ok ? toast.success(`${p}: ${s.count} models`) : toast.error(`${p}: ${s.error}`)));
      await loadModels();
    } catch (e) { toast.error(errMsg(e)); } finally { setLoadingModels(false); }
  };

  const send = async (e) => {
    e.preventDefault();
    const message = text.trim();
    if (!message || busy) return;
    setText(''); setBusy(true);
    const next = [...chat, { me: true, text: message }];
    setChat(next);
    try {
      const r = await aiApi.chat({
        messages: next.filter((m) => !m.error).map((m) => ({ role: m.me ? 'user' : 'assistant', content: m.text })),
        petId, provider, modelId,
      });
      setChat((c) => [...c, { text: r.data.data.text, model: r.data.data.model }]);
    } catch (er) {
      setChat((c) => [...c, { text: errMsg(er), error: true }]);
    } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="AI Assistant" subtitle="General pet care guidance, not a diagnosis. Replies can be wrong, so check with your vet." />
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft">
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <select className="input" aria-label="Pet" value={petId} onChange={(e) => { setPetId(e.target.value); setChat([]); }}>
            <option value="">No particular pet</option>
            {pets.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.type})</option>)}
          </select>
          <select className="input" aria-label="AI provider" value={provider} onChange={(e) => { setProvider(e.target.value); setModelId(''); }}>
            <option value="">Automatic</option>
            {providers.map((p) => <option key={p.id} value={p.id}>{{ nvidia: 'NVIDIA', openrouter: 'OpenRouter', openai: 'OpenAI' }[p.id]}</option>)}
          </select>
          <select className="input" aria-label="Model" value={modelId} disabled={!provider} onChange={(e) => setModelId(e.target.value)}>
            <option value="">Default model</option>
            <optgroup label="Suggested">{current?.suggested.map((m) => <option key={'s' + m} value={m}>{m}</option>)}</optgroup>
            <optgroup label="All models">{current?.models.map((m) => <option key={m} value={m}>{m}</option>)}</optgroup>
          </select>
        </div>
        <div className="mb-4 flex gap-3">
          <button type="button" className="btn-secondary" onClick={refresh} disabled={loadingModels}>{loadingModels ? 'Refreshing…' : 'Refresh models'}</button>
          <button type="button" className="btn-secondary" onClick={() => setChat([])} disabled={busy}>New chat</button>
        </div>
        <div className="mb-4 space-y-3">
          {chat.map((m, i) => (
            <div key={i} className={`max-w-xl whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm ${m.me ? 'ml-auto bg-brand-600 text-white' : 'bg-slate-100 text-slate-700'}`}>{m.text}{m.model && <div className="mt-2 text-xs text-slate-400">{m.model}</div>}</div>
          ))}
          {busy && <Spinner className="h-5 w-5" />}
        </div>
        <form onSubmit={send} className="flex gap-3">
          <input className="input flex-1" value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} placeholder="Ask about your pet…" />
          <button className="btn-primary" disabled={busy}>Send</button>
        </form>
      </div>
    </>
  );
}
