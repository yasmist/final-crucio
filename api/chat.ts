// Fonction serverless Vercel. La clé secrète est lue côté serveur (jamais dans une variable VITE_).
// AI_PROVIDER = "anthropic" (API Claude, par défaut) ou "openai" (OpenAI ou tout fournisseur compatible via AI_BASE_URL).
declare const process: { env: Record<string, string | undefined> }
type Msg = { role: 'user' | 'assistant'; content: string }

export async function POST(req: Request): Promise<Response> {
  const key = process.env.AI_API_KEY, model = process.env.AI_MODEL
  if (!key || !model) return new Response('AI not configured', { status: 503 })
  let body: { message?: unknown; history?: unknown; catalogue?: unknown }
  try { body = await req.json() } catch { return new Response('Bad request', { status: 400 }) }
  const message = typeof body.message === 'string' ? body.message : ''
  if (!message || message.length > 500) return new Response('Bad request', { status: 400 })
  const catalogue = typeof body.catalogue === 'string' ? body.catalogue.slice(0, 3000) : ''

  // Historique nettoyé : rôles valides, longueur limitée, commence par l'élève, rôles alternés.
  const clean: Msg[] = []
  for (const m of (Array.isArray(body.history) ? body.history : []).slice(-6) as any[]) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') continue
    const c = m.content.slice(0, 1000)
    if (!clean.length && m.role === 'assistant') continue
    if (clean.length && clean[clean.length - 1].role === m.role) clean[clean.length - 1].content += '\n' + c
    else clean.push({ role: m.role, content: c })
  }
  if (clean.length && clean[clean.length - 1].role === 'user') clean.pop() // le nouveau message de l'élève suit
  const messages: Msg[] = [...clean, { role: 'user', content: message }]

  const system = `Tu es l'assistant de Virtual Lab, une plateforme de sciences pour collégiens et lycéens. Parle naturellement, comme un prof sympa et patient : phrases courtes, exemples du quotidien, ton chaleureux, tutoiement. Réponds en français, sauf si l'élève écrit dans une autre langue. Sois exact et concret (moins de 150 mots), explique le raisonnement plutôt que de donner juste la réponse, et dis clairement quand tu n'es pas sûr. Termine parfois par une courte question pour relancer. La plateforme a un labo virtuel avec une simulation pour chaque expérience (chute libre avec résistance de l'air, rebonds et verre qui se brise, pendule, bicarbonate et vinaigre, pH du chou rouge, colonne de densité, cellules d'oignon, osmose, germination) et un tableau périodique : suggère-les quand c'est utile. Reste sur les sciences et les expériences scolaires, et rappelle les précautions de sécurité en chimie. Expériences du catalogue :\n${catalogue}`

  let reply = ''
  if ((process.env.AI_PROVIDER || 'anthropic') === 'anthropic') {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: 600, system, messages }),
    })
    if (!r.ok) return new Response('Upstream error', { status: 502 })
    const data = await r.json()
    reply = data.content?.find((b: { type: string }) => b.type === 'text')?.text ?? ''
  } else {
    const r = await fetch(`${process.env.AI_BASE_URL || 'https://api.openai.com/v1'}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages: [{ role: 'system', content: system }, ...messages] }),
    })
    if (!r.ok) return new Response('Upstream error', { status: 502 })
    reply = (await r.json()).choices?.[0]?.message?.content ?? ''
  }
  return Response.json({ reply })
}
