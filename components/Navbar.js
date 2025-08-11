import Link from 'next/link'
import { getSupabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'

export default function Navbar() {
  const [user, setUser] = useState(null)
  useEffect(() => {
    getSupabase()?.auth.getUser().then(({ data }) => setUser(data.user || null))
    const { data: sub } = getSupabase()?.auth.onAuthStateChange((_e, s) => setUser(s?.user || null))
    return () => sub?.subscription?.unsubscribe()
  }, [])
  async function logout(){ await getSupabase()?.auth.signOut(); window.location.href='/' }
  return (
    <nav className="sticky top-0 z-40 backdrop-blur bg-neutral-950/60 border-b border-neutral-800">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="font-extrabold text-lg">VideosCraft</Link>
        <div className="flex gap-3">
          <Link className="btn btn-primary" href="/#comprar">Comprar</Link>
          {user ? (<>
              <Link className="btn" href="/dashboard">Minha área</Link>
              <button className="btn" onClick={logout}>Sair</button>
            </>) : (<Link className="btn" href="/login">Entrar</Link>)}
        </div>
      </div>
    </nav>
  )
}
