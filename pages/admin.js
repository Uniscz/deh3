import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import { getSupabase } from '@/lib/supabaseClient'

export default function Admin(){
  const [allowed, setAllowed] = useState(false)
  const [course, setCourse] = useState({ title:'', slug:'', summary:'' })
  const [module, setModule] = useState({ course_id:'', title:'', idx:1 })
  const [lesson, setLesson] = useState({ module_id:'', title:'', idx:1, video_provider:'youtube', video_url:'' })
  const [courses, setCourses] = useState([])
  const [modules, setModules] = useState([])

  useEffect(()=>{
    (async ()=>{
      const { data: { user } } = await getSupabase().auth.getUser()
      if(!user){ window.location.href='/login'; return }
      const { data: p } = await supabase.from('profiles').select('is_admin').eq('id', user.id).maybeSingle()
      if(p?.is_admin) setAllowed(true)
      const { data: cs } = await getSupabase().from('courses').select('*'); setCourses(cs||[])
      const { data: ms } = await getSupabase().from('modules').select('*'); setModules(ms||[])
    })()
  },[])

  if(!allowed){ return (<><Navbar /><main className="max-w-3xl mx-auto px-4 py-10"><div className="card">Sem acesso. Marque seu usuário como <b>is_admin</b> no Supabase.</div></main></>)}

  return (<>
    <Navbar />
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      <div className="card">
        <h2 className="text-xl font-bold">Criar curso</h2>
        <div className="grid gap-3 mt-3">
          <input className="input" placeholder="Título" value={course.title} onChange={e=>setCourse({...course, title:e.target.value})}/>
          <input className="input" placeholder="slug" value={course.slug} onChange={e=>setCourse({...course, slug:e.target.value})}/>
          <textarea className="input" placeholder="Resumo" value={course.summary} onChange={e=>setCourse({...course, summary:e.target.value})}/>
          <button className="btn btn-primary" onClick={async()=>{ await getSupabase().from('courses').insert(course); alert('Curso criado') }}>Salvar</button>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-bold">Criar módulo</h2>
        <div className="grid gap-3 mt-3">
          <select className="input" value={module.course_id} onChange={e=>setModule({...module, course_id:e.target.value})}>
            <option value="">Selecione o curso</option>
            {courses.map(c=>(<option key={c.id} value={c.id}>{c.title}</option>))}
          </select>
          <input className="input" placeholder="Título" value={module.title} onChange={e=>setModule({...module, title:e.target.value})}/>
          <input className="input" placeholder="Índice" type="number" value={module.idx} onChange={e=>setModule({...module, idx:Number(e.target.value)})}/>
          <button className="btn btn-primary" onClick={async()=>{ await getSupabase().from('modules').insert(module); alert('Módulo criado') }}>Salvar</button>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-bold">Criar aula</h2>
        <div className="grid gap-3 mt-3">
          <select className="input" value={lesson.module_id} onChange={e=>setLesson({...lesson, module_id:e.target.value})}>
            <option value="">Selecione o módulo</option>
            {modules.map(m=>(<option key={m.id} value={m.id}>{m.title}</option>))}
          </select>
          <input className="input" placeholder="Título" value={lesson.title} onChange={e=>setLesson({...lesson, title:e.target.value})}/>
          <input className="input" placeholder="Índice" type="number" value={lesson.idx} onChange={e=>setLesson({...lesson, idx:Number(e.target.value)})}/>
          <select className="input" value={lesson.video_provider} onChange={e=>setLesson({...lesson, video_provider:e.target.value})}>
            <option>youtube</option><option>vimeo</option><option>file</option>
          </select>
          <input className="input" placeholder="URL do vídeo" value={lesson.video_url} onChange={e=>setLesson({...lesson, video_url:e.target.value})}/>
          <button className="btn btn-primary" onClick={async()=>{ await getSupabase().from('lessons').insert(lesson); alert('Aula criada') }}>Salvar</button>
        </div>
      </div>
    </main>
  </>)
}
