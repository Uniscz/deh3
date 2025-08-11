export default async function handler(req, res){
  if (req.method !== 'POST') return res.status(405).end()
  try {
    const { customerId, user_id, value, description='Curso Domine IA' } = req.body || {}
    if (!customerId || !user_id || !value) return res.status(400).json({ error: 'missing fields' })
    const r = await fetch('https://sandbox.asaas.com/api/v3/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'access_token': process.env.ASAAS_API_KEY },
      body: JSON.stringify({
        customer: customerId, billingType: 'PIX', value,
        dueDate: new Date().toISOString().slice(0,10), description,
        externalReference: user_id
      })
    })
    const data = await r.json()
    res.status(200).json(data)
  } catch (e) { console.error(e); res.status(500).json({ error: 'internal' }) }
}
