import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import { getSupabase } from '@/lib/supabaseClient'
import Link from 'next/link'

export default function Dashboard(){
  const [courses, setCourses] = useState([])
  useEffect(()=>{
    async function load(){
      const { data: { user } } = await getSupabase().auth.getUser()
      if(!user){ window.location.href='/login'; return }
      const { data } = await getSupabase().from('enrollments')
        .select('course_id, status, courses(id, title, slug, summary)')
        .eq('user_id', user.id)
        .eq('status','active')
      setCourses((data||[]).map(d=>d.courses).filter(Boolean))
    }
    load()
  },[])
  return (<>
    <Navbar />
    <main className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Minha área</h1>
      <div className="grid md:grid-cols-2 gap-6 mt-6">
        {courses.length ? courses.map(c=>(
          <div key={c.id} className="card">
            <h3 className="text-xl font-bold">{c.title}</h3>
            <p className="text-neutral-300 mt-2">{c.summary}</p>
            <Link className="btn btn-primary mt-4" href={`/course/${c.slug}`}>Entrar no curso</Link>
          </div>
        )) : (
          <div className="card">
            <p className="text-neutral-300">Você ainda não tem cursos ativos.</p>
            <Link className="btn btn-primary mt-3" href="/#comprar">Comprar acesso</Link>
          </div>
        )}
      </div>
    </main>
  </>)
}
