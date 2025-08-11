import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import { getSupabase } from '@/lib/supabaseClient'

export default function Course(){
  const router = useRouter()
  const { slug } = router.query
  const [state, setState] = useState({ loading: true, locked: true, course: null, modules: [], lessons: [] })

  useEffect(()=>{
    if(!slug) return;
    (async () => {
      const { data: course } = await getSupabase().from('courses').select('id,title,summary').eq('slug', slug).maybeSingle()
      if(!course){ setState(s=>({...s, loading:false})); return }
      const { data: enroll } = await getSupabase().from('enrollments').select('status').eq('course_id', course.id).maybeSingle()
      if(!enroll || enroll.status!=='active'){ setState({ loading:false, locked:true, course, modules:[], lessons:[] }); return }
      const { data: modules } = await getSupabase().from('modules').select('id,title,idx').eq('course_id', course.id).order('idx', {ascending:true})
      const { data: lessons } = await getSupabase().from('lessons').select('id,module_id,title,idx,video_provider,video_url').order('idx', {ascending:true})
      setState({ loading:false, locked:false, course, modules: modules||[], lessons: lessons||[] })
    })()
  },[slug])

  return (<>
    <Navbar />
    <main className="max-w-5xl mx-auto px-4 py-10">
      {state.loading && <p>Carregando...</p>}
      {!state.loading && state.course && (<>
        <h1 className="text-3xl font-bold">{state.course.title}</h1>
        <p className="text-neutral-300">{state.course.summary}</p>
        {state.locked ? (
          <div className="card mt-6">
            <p>Você não tem acesso a este curso.</p>
            <a href="/#comprar" className="btn btn-primary mt-3">Comprar agora</a>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6 mt-6">
            <div className="md:col-span-1">
              <div className="card">
                <h3 className="font-bold">Módulos</h3>
                <ul className="mt-3 space-y-2">
                  {state.modules.map(m=>(<li key={m.id} className="text-neutral-300">{m.idx}. {m.title}</li>))}
                </ul>
              </div>
            </div>
            <div className="md:col-span-2 space-y-6">
              {state.lessons.map(l=>(
                <div key={l.id} className="card">
                  <h4 className="font-semibold">{l.idx}. {l.title}</h4>
                  {l.video_provider === 'youtube' ? (
                    <div className="aspect-video mt-3">
                      <iframe className="w-full h-full rounded-xl"
                        src={l.video_url.replace('watch?v=', 'embed/')}
                        title={l.title} frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
                    </div>
                  ) : (<p className="text-neutral-400 mt-2">Vídeo não configurado.</p>)}
                </div>
              ))}
            </div>
          </div>
        )}
      </>)}
    </main>
  </>)
}
