import { experiments, type Experiment } from '../data/experiments'
import { topics, why, safety, alias } from './knowledge'
export type Lang = 'en' | 'fr'
export interface BotLink { label: string; to: string }
export interface BotReply { text: string; source: 'rule-based' | 'ai'; links?: BotLink[]; suggestions?: string[] }
export interface HistoryItem { role: 'user' | 'assistant'; content: string }

const norm = (s: string) => s.toLowerCase().replace(/['’]/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const FR = /\b(le|la|les|des|une?|est|quoi|quel(le)?s?|comment|pourquoi|experiences?|materiel|etapes?|explique\w*|donne\w*|peux|je|tu|vous|bonjour|salut|merci|combien|chute|facile|difficile|duree|pour|avec|dans|sur|et|moi)\b/
const EN = /\b(what|how|why|the|is|are|does|can|you|please|steps|materials|recommend|explain|which|compare|fall|moon|experiment|of|for)\b/
const langOf = (n: string): Lang => (EN.test(n) && !FR.test(n) ? 'en' : 'fr')
const pick = (l: Lang, en: string, fr: string) => (l === 'fr' ? fr : en)
const labLink = (e: Experiment, l: Lang): BotLink => ({ label: pick(l, `Open "${e.name}" in the lab`, `Ouvrir « ${e.name} » dans le labo`), to: `/laboratory?exp=${e.id}` })

function entities(text: string): Experiment[] {
  const n = norm(text)
  return experiments.map(e => ({ e, i: Math.min(...alias[e.id].map(a => { const x = n.indexOf(a); return x < 0 ? 1e9 : x })) }))
    .filter(x => x.i < 1e9).sort((a, b) => a.i - b.i).map(x => x.e)
}
const kw = (n: string, k: string) => (k.length <= 3 ? new RegExp(`\\b${k}\\b`).test(n) : n.includes(k))
const bestTopic = (n: string) => topics.map(t => ({ t, s: t.k.reduce((a, k) => a + (kw(n, k) ? (k.length >= 5 ? 3 : 2) : 0), 0) })).sort((a, b) => b.s - a.s)[0]

function calc(n: string, l: Lang): BotReply | null {
  const m = n.match(/(\d+(?:[.,]\d+)?)\s*(cm|m|meters?|metres?)\b/)
  const x = m ? parseFloat(m[1].replace(',', '.')) / (m[2] === 'cm' ? 100 : 1) : NaN
  if (!isNaN(x) && /pendul/.test(n) && /length|longueur|long|string|ficelle|fil/.test(n)) {
    const g = 9.81, T = 2 * Math.PI * Math.sqrt(x / g)
    return { source: 'rule-based', text: pick(l, `A pendulum of length ${x} m has a period T = 2π√(L/g) ≈ ${T.toFixed(2)} s on Earth (small angles).`, `Un pendule de longueur ${x} m a une période T = 2π√(L/g) ≈ ${T.toFixed(2)} s sur Terre (petits angles).`), links: [labLink(experiments[1], l)] }
  }
  if (!isNaN(x) && /fall|drop|tomb|chute|lach/.test(n)) {
    const body: [RegExp, number, string, string][] = [[/moon|lune/, 1.62, 'the Moon', 'la Lune'], [/mars/, 3.71, 'Mars', 'Mars'], [/jupiter/, 24.79, 'Jupiter', 'Jupiter']]
    const b = body.find(r => r[0].test(n)); const g = b ? b[1] : 9.81
    const t = Math.sqrt((2 * x) / g), v = g * t
    return { source: 'rule-based', text: pick(l, `From ${x} m on ${b ? b[2] : 'Earth'} (g = ${g} m/s²), ignoring air: t = √(2h/g) ≈ ${t.toFixed(2)} s and impact speed v = g·t ≈ ${v.toFixed(1)} m/s (${(v * 3.6).toFixed(0)} km/h). Air resistance would lengthen the fall for light objects.`, `Depuis ${x} m sur ${b ? b[3] : 'la Terre'} (g = ${g} m/s²), sans air : t = √(2h/g) ≈ ${t.toFixed(2)} s et vitesse d’impact v = g·t ≈ ${v.toFixed(1)} m/s (${(v * 3.6).toFixed(0)} km/h). La résistance de l’air allongerait la chute des objets légers.`), links: [labLink(experiments[0], l)] }
  }
  const p = n.match(/\bph\s*(?:of|=|de|:)?\s*(\d+(?:[.,]\d+)?)/)
  if (p) {
    const v = parseFloat(p[1].replace(',', '.'))
    return { source: 'rule-based', text: pick(l, `pH ${v}: [H⁺] = 10^−${v} ≈ ${(10 ** -v).toExponential(1)} mol/L, so the solution is ${v < 6.5 ? 'acidic' : v > 7.5 ? 'basic' : 'close to neutral'}.`, `pH ${v} : [H⁺] = 10^−${v} ≈ ${(10 ** -v).toExponential(1)} mol/L, la solution est ${v < 6.5 ? 'acide' : v > 7.5 ? 'basique' : 'proche de la neutralité'}.`), links: [labLink(experiments[3], l)] }
  }
  return null
}

function recommend(n: string, l: Lang): BotReply {
  const subj = /physic|physique/.test(n) ? 'Physique' : /chimi|chemis/.test(n) ? 'Chimie' : /biolog|svt|vivant/.test(n) ? 'Biologie' : null
  const lvl = /middle|college/.test(n) ? 'Collège' : /high|lycee/.test(n) ? 'Lycée' : null
  const easy = /easy|beginner|simple|facile|debutant/.test(n), quick = /short|quick|fast|court|rapide|vite/.test(n)
  const list = experiments.filter(e => (!subj || e.subject === subj) && (!lvl || e.level === lvl) && (!easy || e.difficulty === 'Facile') && (!quick || parseInt(e.duration) <= 25)).slice(0, 3)
  if (!list.length) return { source: 'rule-based', text: pick(l, 'No experiment matches all of those criteria. Try removing one (subject, level, difficulty or duration).', 'Aucune expérience ne correspond à tous ces critères. Essayez d’en retirer un (matière, niveau, difficulté ou durée).') }
  return { source: 'rule-based', text: pick(l, 'Here is what I suggest:\n', 'Voici mes suggestions :\n') + list.map(e => `• ${e.name} (${e.subject}, ${e.level}, ${e.difficulty}, ${e.duration}): ${e.description}`).join('\n'), links: list.map(e => labLink(e, l)), suggestions: [pick(l, `Materials for ${list[0].name}`, `Matériel pour ${list[0].name}`)] }
}

function expAnswer(e: Experiment, n: string, l: Lang): BotReply | null {
  const links = [labLink(e, l)]
  const sug = [pick(l, `Why does ${e.name} work?`, `Pourquoi ${e.name} fonctionne ?`), pick(l, `Steps for ${e.name}`, `Étapes de ${e.name}`)]
  if (/material|equipment|need|require|ingredient|materiel|besoin|faut|liste/.test(n))
    return { source: 'rule-based', text: pick(l, `Materials for “${e.name}”: ${e.materials.join(', ')}.`, `Matériel pour « ${e.name} » : ${e.materials.join(', ')}.`), links, suggestions: sug.slice(1) }
  if (/step|procedure|instruction|how (do|to|can)|etape|protocole|deroul|comment (faire|realiser)/.test(n))
    return { source: 'rule-based', text: pick(l, `Steps for “${e.name}”:\n`, `Étapes de « ${e.name} » :\n`) + e.steps.map((s, i) => `${i + 1}. ${s}`).join('\n'), links, suggestions: [sug[0]] }
  if (/safe|danger|risk|secur|precaution|attention/.test(n)) { const s = safety[e.subject]; return { source: 'rule-based', text: pick(l, s.en, s.fr), links } }
  if (/why|explain|science|principle|pourquoi|explique|principe|marche/.test(n)) { const w = why[e.id]; return { source: 'rule-based', text: pick(l, w.en, w.fr), links, suggestions: [sug[1]] } }
  if (/how long|duration|difficult|level|time|duree|combien de temps|niveau|difficile|facile/.test(n))
    return { source: 'rule-based', text: pick(l, `“${e.name}”: ${e.duration}, difficulty ${e.difficulty}, level ${e.level}.`, `« ${e.name} » : ${e.duration}, difficulté ${e.difficulty}, niveau ${e.level}.`), links }
  if (/simulat|laborat|virtual|virtuel|launch|lancer|try|essay|\blab\b|labo/.test(n))
    return { source: 'rule-based', text: pick(l, `You can run “${e.name}” in the virtual lab and change its parameters.`, `Vous pouvez lancer « ${e.name} » dans le labo virtuel et modifier ses paramètres.`), links }
  return null
}

export function ruleBased(raw: string, history: HistoryItem[] = []): BotReply {
  const n = norm(raw)
  const l: Lang = langOf(n)
  const R = (text: string, extra: Partial<BotReply> = {}): BotReply => ({ source: 'rule-based', text, ...extra })
  if (/^(hello|hi|hey|bonjour|salut|coucou)\b/.test(n)) return R(pick(l, 'Hello! Ask me about a concept, an experiment, or give me numbers to compute (for example a fall from 45 m on the Moon).', 'Bonjour ! Posez-moi une question sur un concept ou une expérience, ou donnez-moi des valeurs à calculer (par exemple une chute de 45 m sur la Lune).'))
  if (/^(thanks|thank you|merci)/.test(n)) return R(pick(l, 'You’re welcome! Want to try an experiment in the lab?', 'Avec plaisir ! Voulez-vous essayer une expérience dans le labo ?'))
  if (/who are you|what can you do|help|aide|qui es tu|que sais tu|tu peux faire/.test(n)) return R(pick(l, 'I can explain science concepts, recommend experiments, list materials and steps, explain why an experiment works, compare experiments, and calculate fall times, pendulum periods and [H⁺] from pH. I run offline unless a real AI is configured.', 'Je peux expliquer des notions, recommander des expériences, donner matériel et étapes, expliquer pourquoi une expérience marche, comparer des expériences et calculer des temps de chute, périodes de pendule et [H⁺] à partir du pH. Je fonctionne hors ligne sauf si une vraie IA est configurée.'))
  const c = calc(n, l); if (c) return c
  const ents = entities(raw)
  if (ents.length >= 2 && /compare|versus|\bvs\b|differen|comparer/.test(n)) {
    const [a, b] = ents
    const row = (e: Experiment) => `• ${e.name}: ${e.subject}, ${e.level}, ${e.difficulty}, ${e.duration}`
    return R(pick(l, 'Comparison:\n', 'Comparaison :\n') + row(a) + '\n' + row(b), { links: [labLink(a, l), labLink(b, l)] })
  }
  if (/recommend|suggest|which experiment|what experiment|choose|idea|propose|conseill|recommande|quelle experience|idee|que faire/.test(n)) return recommend(n, l)
  let ctx = ents[0]
  if (!ctx && bestTopic(n).s === 0) for (const h of [...history].reverse().slice(0, 6)) { const f = entities(h.content)[0]; if (f) { ctx = f; break } }
  if (ctx) { const a = expAnswer(ctx, n, l); if (a) return a }
  const bt = bestTopic(n)
  const definitional = /^(what is|what are|what s|define|explain|c est quoi|qu est ce|que signifie|definition|explique)/.test(n)
  if (bt.s > 0 && (definitional || !ents[0])) {
    const e = experiments.find(x => alias[x.id].some(a => bt.t.next[0].toLowerCase().includes(a)))
    return R(pick(l, bt.t.en, bt.t.fr), { links: e ? [labLink(e, l)] : undefined, suggestions: [pick(l, bt.t.next[0], bt.t.next[1])] })
  }
  if (ents[0]) return R(`${ents[0].name} (${ents[0].subject}, ${ents[0].level}, ${ents[0].difficulty}, ${ents[0].duration}): ${ents[0].description}`, { links: [labLink(ents[0], l)], suggestions: [pick(l, `Materials for ${ents[0].name}`, `Matériel pour ${ents[0].name}`), pick(l, `Why does ${ents[0].name} work?`, `Pourquoi ${ents[0].name} fonctionne ?`)] })
  return R(pick(l, 'I’m not sure I understood. I know about gravity, free fall, bouncing, pressure, temperature, density, pH, osmosis, reactions, pendulums, cells and germination, and all 8 catalogue experiments. Try one of the suggestions, or connect a real AI for open questions.', 'Je ne suis pas sûr d’avoir compris. Je connais la gravité, la chute libre, les rebonds, la pression, la température, la masse volumique, le pH, l’osmose, les réactions, les pendules, les cellules, la germination et les 8 expériences du catalogue. Essayez une suggestion, ou connectez une vraie IA pour les questions ouvertes.'), { suggestions: pick(l, 'Recommend an easy chemistry experiment', 'Recommande une expérience facile de chimie').length ? [pick(l, 'Recommend an easy chemistry experiment', 'Recommande une expérience facile de chimie'), pick(l, 'What is gravity?', 'C’est quoi la gravité ?')] : [] })
}

// Real AI: enabled with VITE_USE_AI_API=true. Calls our server endpoint /api/chat, which holds the secret key.
async function askAI(message: string, history: HistoryItem[]): Promise<BotReply> {
  const catalogue = experiments.map(e => `- ${e.name} (${e.subject}, ${e.level}): ${e.description} Materials: ${e.materials.join(', ')}.`).join('\n')
  const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message, history: history.slice(-6), catalogue }) })
  if (!r.ok) throw new Error('AI endpoint unavailable')
  const text: string = (await r.json()).reply
  const l: Lang = langOf(norm(message))
  return { text, source: 'ai', links: entities(message + ' ' + text).slice(0, 2).map(e => labLink(e, l)) }
}
export async function sendMessage(message: string, history: HistoryItem[] = []): Promise<BotReply> {
  if (import.meta.env.VITE_USE_AI_API === 'true') {
    try { return await askAI(message, history) } catch { /* fall back below */ }
  }
  await new Promise(r => setTimeout(r, 350))
  return ruleBased(message, history)
}
export const suggestions = ['Pourquoi le verre se brise-t-il ?', 'Qu’est-ce que la gravité ?', 'C’est quoi la pression ?', 'Recommande une expérience facile de chimie', 'Combien de temps tombe une balle de 45 m sur la Lune ?', 'Compare le pendule et la chute libre', 'Explique-moi l’osmose']
export const suggestionsEn = ['What is gravity?', 'C’est quoi la pression ?', 'Recommend an easy chemistry experiment', 'How long does a ball take to fall from 45 m on the Moon?', 'Compare the pendulum and free fall', 'Explique-moi l’osmose', 'What is the pH 3 hydrogen concentration?']
