export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6">
      <p className="text-sciox-green tracking-[0.3em] text-sm">
        SOFTWARE STUDIO
      </p>
      <h1 className="font-display text-6xl">SCIOX</h1>
      <p className="text-white/60">Lexend para el texto normal</p>
      <button className="bg-sciox-green text-sciox-black px-8 py-3 rounded-full">
        Iniciar proyecto
      </button>
    </main>
  );
}