import { useState } from 'react'
import { getSupabase } from '@/lib/supabaseClient'
import Navbar from '@/components/Navbar'

export default function Login() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  async function sendMagicLink(e){
    e.preventDefault()
    setError('')
    const { error } = await getSupabase().auth.signInWithOtp({ email, options: { emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined } })
    if (error) setError(error.message); else setSent(true)
  }
  return (<>
    <Navbar />
    <main className="max-w-md mx-auto px-4 py-16">
      <div className="card">
        <h1 className="text-2xl font-bold">Entrar</h1>
        <p className="text-neutral-300 mt-2">Receba um link mágico por e-mail.</p>
        <form onSubmit={sendMagicLink} className="mt-6 space-y-4">
          <div><div className="label">E-mail</div>
          <input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
          <button className="btn btn-primary w-full" type="submit">Enviar link</button>
        </form>
        {sent && <p className="text-green-400 mt-3">Verifica teu e-mail e clica no link pra entrar.</p>}
        {error && <p className="text-red-400 mt-3">{error}</p>}
      </div>
    </main>
  </>)
}
