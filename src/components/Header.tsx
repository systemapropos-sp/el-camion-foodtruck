import { useState, useEffect } from 'react'
import { type Category } from '@/types/menu'

interface HeaderProps {
  categories: Category[]
}

export default function Header({ categories }: HeaderProps) {
  const [activeSection, setActiveSection] = useState('')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
      const sections = categories.map((c) => c.slug)
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i])
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= 120) {
            setActiveSection(sections[i])
            break
          }
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [categories])

  const scrollToSection = (slug: string) => {
    const el = document.getElementById(slug)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0a0a0a]/92 backdrop-blur-md border-b border-white/5'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-2xl">🚚</span>
          <span
            className={`font-extrabold text-xl tracking-tight transition-colors duration-300 ${
              scrolled ? 'text-white' : 'text-white text-shadow'
            }`}
          >
            El Camion
          </span>
        </div>

        <nav className="flex-1 overflow-x-auto no-scrollbar">
          <div className="flex gap-2 px-1">
            {categories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => scrollToSection(cat.slug)}
                className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                  activeSection === cat.slug
                    ? 'bg-[#facc15] text-black shadow-lg shadow-[#facc15]/20'
                    : scrolled
                    ? 'bg-white/5 text-white/70 border border-white/10 hover:bg-white/10 hover:text-white'
                    : 'bg-black/20 text-white/80 border border-white/20 backdrop-blur-sm hover:bg-black/40'
                }`}
              >
                {cat.name}
              </button>
            ))}
            <button
              onClick={() => {
                const el = document.getElementById('bebidas-section')
                if (el) el.scrollIntoView({ behavior: 'smooth' })
              }}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                activeSection === 'bebidas'
                  ? 'bg-[#facc15] text-black shadow-lg shadow-[#facc15]/20'
                  : scrolled
                  ? 'bg-white/5 text-white/70 border border-white/10 hover:bg-white/10 hover:text-white'
                  : 'bg-black/20 text-white/80 border border-white/20 backdrop-blur-sm hover:bg-black/40'
              }`}
            >
              Bebidas
            </button>
            <button
              onClick={() => {
                const el = document.getElementById('qr-section')
                if (el) el.scrollIntoView({ behavior: 'smooth' })
              }}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                activeSection === 'qr'
                  ? 'bg-[#facc15] text-black shadow-lg shadow-[#facc15]/20'
                  : scrolled
                  ? 'bg-white/5 text-white/70 border border-white/10 hover:bg-white/10 hover:text-white'
                  : 'bg-black/20 text-white/80 border border-white/20 backdrop-blur-sm hover:bg-black/40'
              }`}
            >
              QR
            </button>
          </div>
        </nav>
      </div>
    </header>
  )
}
