import Head from 'next/head'
import Link from 'next/link'
import Navbar from '@/components/Navbar'

export default function Home() {
  return (<>
    <Head><title>Domine vídeos realistas com IA | VideosCraft</title></Head>
    <Navbar />
    <main className="max-w-5xl mx-auto px-4 pt-10 pb-20">
      <section className="grid md:grid-cols-2 gap-8 items-center">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
            Transforme qualquer ideia em <span className="text-blue-400">vídeo cinematográfico</span> — sem câmera, sem estúdio.
          </h1>
          <p className="mt-4 text-neutral-300">
            Curso completo: deepfake realista, clonagem de voz com emoção, imagens fiéis e edição final. Domine a técnica para criar <b>qualquer</b> peça.
          </p>
          <div className="mt-6 flex gap-3">
            <Link className="btn btn-primary" href="#comprar">Garantir minha vaga</Link>
            <Link className="btn" href="/dashboard">Ver por dentro</Link>
          </div>
        </div>
        <div className="card">
          <div className="aspect-video rounded-xl bg-neutral-800 flex items-center justify-center text-neutral-400">Trailer (colocar depois)</div>
          <p className="text-sm text-neutral-400 mt-2">Compilado rápido do que você vai aprender.</p>
        </div>
      </section>

      <section className="mt-14 grid md:grid-cols-3 gap-6">
        {[
          {t:'Deepfake realista',d:'Rosto e expressões idênticas ao original.'},
          {t:'Clonagem de voz',d:'Performance com emoção real e sincronia.'},
          {t:'Fotos que ganham vida',d:'Restaure e transforme em vídeo vivo.'},
        ].map((c,i)=>(
          <div key={i} className="card">
            <h3 className="text-xl font-bold">{c.t}</h3>
            <p className="text-neutral-300 mt-2">{c.d}</p>
          </div>
        ))}
      </section>

      <section id="comprar" className="mt-16 card">
        <h2 className="text-2xl font-bold">Pronto pra começar?</h2>
        <p className="text-neutral-300 mt-2">Acesso vitalício + atualizações. Liberação automática após pagamento.</p>
        <Link href="/login" className="btn btn-primary mt-4">Entrar e comprar</Link>
      </section>
    </main>
  </>)
}
