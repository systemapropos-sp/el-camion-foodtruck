import { useEffect, useRef, useState } from 'react'
import { Wine, GlassWater } from 'lucide-react'
import Picture from './Picture'
import type { Drink } from '@/types/menu'

interface DrinksSectionProps {
  drinks: Drink[]
}

export default function DrinksSection({ drinks }: DrinksSectionProps) {
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.05 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('es-US', { style: 'currency', currency: 'USD' }).format(price)

  return (
    <section
      id="bebidas-section"
      ref={ref}
      className={`scroll-mt-24 transition-all duration-500 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
    >
      <div className="flex items-center gap-3 mb-5">
        <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
          Bebidas
        </h2>
        <span className="bg-[#facc15]/10 text-[#facc15] text-xs font-bold px-2.5 py-1 rounded-full">
          {drinks.length}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {drinks.map((drink, idx) => (
          <div
            key={drink.id}
            className={`bg-[#141414] rounded-2xl p-4 flex items-center gap-4 border border-white/5 hover:border-[#facc15]/20 transition-all duration-300 ${
              visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
            }`}
            style={{ transitionDelay: `${idx * 80}ms` }}
          >
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden shrink-0 bg-[#1a1a1a] border border-white/5">
              <Picture
                src={drink.image_url || '/drinks-truck.jpg'}
                alt={drink.name}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-[16px] text-white">{drink.name}</h3>
                {drink.is_alcoholic ? (
                  <Wine className="w-4 h-4 text-[#ef4444]" />
                ) : (
                  <GlassWater className="w-4 h-4 text-[#22c55e]" />
                )}
              </div>
              <p className="text-sm text-white/50 mt-0.5 line-clamp-2">{drink.description}</p>
              <span className="inline-block mt-1.5 font-bold text-[#facc15]">
                {formatPrice(drink.price)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
