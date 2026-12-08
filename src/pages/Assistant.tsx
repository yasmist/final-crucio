import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Send, Loader2, Bot, User, FlaskConical } from 'lucide-react'
import { sendMessage, suggestions, type BotLink } from '../services/chatbot'
interface Msg { role: 'user' | 'bot'; text: string; source?: 'ai' | 'rule-based'; links?: BotLink[]; next?: string[]; fresh?: boolean }
// Reveals a new answer progressively, like someone typing.
function Typed({ text, animate }: { text: string; animate: boolean }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!animate) return
    const id = setInterval(() => setN(x => (x >= text.length ? x : x + 3)), 16)
    return () => clearInterval(id)
  }, [text, animate])
  return <>{animate ? text.slice(0, n) : text}</>
}
export default function Assistant() {
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'bot', text: 'Salut ! Je suis l’assistant de Virtual Lab. Pose-moi une question sur une notion ou une expérience, ou donne-moi des valeurs à calculer.', next: suggestions }])
  const [input, setInput] = useState(''); const [loading, setLoading] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, loading])
  const send = async (text: string) => {
    if (!text.trim() || loading) return
    const history = msgs.map(m => ({ role: m.role === 'bot' ? 'assistant' as const : 'user' as const, content: m.text }))
    setMsgs(m => [...m.map(x => ({ ...x, fresh: false })), { role: 'user', text }]); setInput(''); setLoading(true)
    const r = await sendMessage(text, history)
    setMsgs(m => [...m, { role: 'bot', text: r.text, source: r.source, links: r.links, next: r.suggestions, fresh: true }]); setLoading(false)
  }
  const last = msgs[msgs.length - 1]
  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <div><h1 className="text-2xl font-bold text-deep">Assistant</h1>
        <p className="text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-2 mt-1">Si une vraie IA est configurée sur le serveur, les réponses viennent du modèle d’IA. Sinon, un moteur intégré répond (13 notions, 8 expériences, calculs, mémoire de la conversation). L’IA peut se tromper : vérifiez les informations importantes.</p></div>
      <div className="h-[55vh] overflow-auto rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        {msgs.map((m, i) => (
          <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : ''}`}>
            {m.role === 'bot' && <Bot className="shrink-0 text-teal-600" size={20} />}
            <div className="max-w-[85%] space-y-2">
              <div className={`whitespace-pre-line rounded-xl px-3 py-2 text-sm ${m.role === 'user' ? 'bg-deep text-white' : 'bg-slate-100'}`}><Typed text={m.text} animate={!!m.fresh && i === msgs.length - 1} />
                {m.source && <div className="mt-1 text-[10px] text-slate-400">{m.source === 'ai' ? 'Réponse de l’IA, peut contenir des erreurs' : 'Réponse du moteur intégré'}</div>}</div>
              {m.links?.map(l => <Link key={l.to} to={l.to} className="mr-2 inline-flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1 text-xs text-teal-800 hover:bg-teal-100"><FlaskConical size={12} />{l.label}</Link>)}
            </div>
            {m.role === 'user' && <User className="shrink-0 text-slate-400" size={20} />}
          </div>))}
        {loading && <div className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="animate-spin" size={16} />Je réfléchis…</div>}
        <div ref={end} />
      </div>
      {last.role === 'bot' && last.next && !loading && <div className="flex flex-wrap gap-2">{last.next.map(s => <button key={s} onClick={() => send(s)} className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs hover:bg-slate-100">{s}</button>)}</div>}
      <div className="flex gap-2">
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send(input)} placeholder="Pose une question scientifique" className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2" aria-label="Message" />
        <button onClick={() => send(input)} disabled={loading} className="rounded-lg bg-deep px-4 text-white disabled:opacity-50" aria-label="Envoyer"><Send size={18} /></button>
      </div>
    </div>
  )
}
