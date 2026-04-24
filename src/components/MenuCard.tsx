import { useEffect, useState, useRef } from 'react'
import { Flame, Leaf, Zap } from 'lucide-react'
import Picture from './Picture'
import type { MenuItem } from '@/types/menu'

interface MenuCardProps {
  item: MenuItem
  index: number
}

export default function MenuCard({ item, index }: MenuCardProps) {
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
      { threshold: 0.1 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('es-US', { style: 'currency', currency: 'USD' }).format(price)

  return (
    <div
      ref={ref}
      className={`bg-[#141414] rounded-2xl overflow-hidden border border-white/5 hover:border-[#facc15]/30 hover:-translate-y-1 transition-all duration-300 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
      }`}
      style={{ transitionDelay: `${index * 80}ms` }}
    >
      <div className="relative h-44 overflow-hidden">
        <Picture
          src={item.image_url || '/burger.jpg'}
          alt={item.name}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex gap-1.5">
          {item.is_popular && (
            <span className="inline-flex items-center gap-1 bg-[#facc15] text-black text-[10px] font-extrabold px-2 py-1 rounded-full uppercase tracking-wide">
              <Zap className="w-3 h-3" fill="currentColor" />
              Top
            </span>
          )}
          {item.is_vegetarian && (
            <span className="inline-flex items-center gap-1 bg-[#22c55e] text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wide">
              <Leaf className="w-3 h-3" />
              Veggie
            </span>
          )}
          {item.spice_level > 0 && (
            <span className="inline-flex items-center gap-1 bg-[#ef4444] text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wide">
              <Flame className="w-3 h-3" fill="currentColor" />
              {item.spice_level === 1 ? 'Suave' : item.spice_level === 2 ? 'Medio' : 'Hot'}
            </span>
          )}
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-[17px] text-white leading-tight">{item.name}</h3>
          <span className="font-bold text-lg text-[#facc15] whitespace-nowrap">
            {formatPrice(item.price)}
          </span>
        </div>
        <p className="mt-1.5 text-sm text-white/50 leading-relaxed line-clamp-2">
          {item.description}
        </p>
      </div>
    </div>
  )
}
