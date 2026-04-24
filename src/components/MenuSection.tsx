import { useEffect, useRef, useState } from 'react'
import type { Category, MenuItem } from '@/types/menu'
import MenuCard from './MenuCard'

interface MenuSectionProps {
  category: Category
  items: MenuItem[]
}

export default function MenuSection({ category, items }: MenuSectionProps) {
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

  if (items.length === 0) return null

  return (
    <section
      id={category.slug}
      ref={ref}
      className={`scroll-mt-24 transition-all duration-500 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
    >
      <div className="flex items-center gap-3 mb-5">
        <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
          {category.name}
        </h2>
        <span className="bg-[#facc15]/10 text-[#facc15] text-xs font-bold px-2.5 py-1 rounded-full">
          {items.length}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item, idx) => (
          <MenuCard key={item.id} item={item} index={idx} />
        ))}
      </div>
    </section>
  )
}
