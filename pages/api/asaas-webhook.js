import { createClient } from '@supabase/supabase-js'
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE, { auth: { persistSession: false } })
export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed')
    const token = req.headers['asaas-access-token']
    if (!token || token !== process.env.ASAAS_WEBHOOK_TOKEN) return res.status(401).send('Unauthorized')
    const p = (req.body || {}).payment
    if (!p) return res.status(400).send('Missing payment')
    const status = p.status
    const user_id = p.externalReference || null
    if (!user_id) return res.status(400).send('Missing externalReference')
    let purchaseStatus = 'pending', enrollmentActive = false
    if (['RECEIVED','CONFIRMED','RECEIVED_IN_CASH'].includes(status)) { purchaseStatus='paid'; enrollmentActive = true }
    else if (status==='REFUNDED') purchaseStatus='refunded'
    else if (status==='CANCELED') purchaseStatus='canceled'
    const { data: course } = await supabase.from('courses').select('id').eq('slug','domine-ia').single()
    await supabase.from('purchases').upsert({
      user_id, course_id: course.id, asaas_payment_id: p.id, status: purchaseStatus,
      amount_cents: Math.round((p.value||0)*100), external_reference: user_id
    }, { onConflict: 'asaas_payment_id' })
    if (enrollmentActive) {
      await supabase.from('enrollments').upsert({ user_id, course_id: course.id, status:'active', source:'purchase' }, { onConflict:'user_id,course_id' })
    }
    return res.status(200).json({ ok: true })
  } catch (e) { console.error(e); return res.status(500).send('Internal Error') }
}
