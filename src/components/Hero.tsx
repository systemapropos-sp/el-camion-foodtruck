import Picture from './Picture'

export default function Hero() {
  return (
    <section className="relative w-full h-[45vh] max-h-[450px] min-h-[300px] overflow-hidden">
      <Picture
        src="/hero-truck.jpg"
        alt="Food truck latino de noche con luces neon"
        className="absolute inset-0 w-full h-full object-cover"
        loading="eager"
      />
      <div className="absolute inset-0 bg-black/50" />
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
        <span className="text-5xl mb-2">🚚</span>
        <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight text-shadow text-glow">
          El Camion
        </h1>
        <p className="mt-3 text-lg md:text-xl text-white/80 font-medium text-shadow">
          Fast food con sabor latino
        </p>
        <div className="mt-4 inline-flex items-center bg-[#facc15] text-black text-sm font-extrabold px-5 py-2.5 rounded-full shadow-lg shadow-[#facc15]/30">
          <span className="mr-1.5">⚡</span> Menu Digital
        </div>
      </div>
    </section>
  )
}
