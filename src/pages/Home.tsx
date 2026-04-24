import { useMemo } from 'react'
import { useMenuData } from '@/hooks/useMenuData'
import Header from '@/components/Header'
import Hero from '@/components/Hero'
import MenuSection from '@/components/MenuSection'
import DrinksSection from '@/components/DrinksSection'
import QRCodeSection from '@/components/QRCodeSection'
import { Skeleton } from '@/components/ui/skeleton'

export default function Home() {
  const { data, loading } = useMenuData()

  const groupedItems = useMemo(() => {
    const map: Record<number, typeof data.menuItems> = {}
    for (const item of data.menuItems) {
      if (!map[item.category_id]) map[item.category_id] = []
      map[item.category_id].push(item)
    }
    return map
  }, [data.menuItems])

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Header categories={data.categories} />
      <Hero />

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-12 pb-20">
        {loading ? (
          <div className="space-y-8">
            <Skeleton className="h-8 w-48 rounded-lg bg-white/10" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-[#141414] rounded-2xl overflow-hidden border border-white/5">
                  <Skeleton className="h-44 w-full bg-white/5" />
                  <div className="p-4 space-y-2">
                    <Skeleton className="h-5 w-32 rounded bg-white/10" />
                    <Skeleton className="h-4 w-full rounded bg-white/5" />
                    <Skeleton className="h-4 w-3/4 rounded bg-white/5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {data.categories.map((category) => (
              <MenuSection
                key={category.id}
                category={category}
                items={groupedItems[category.id] || []}
              />
            ))}

            <DrinksSection drinks={data.drinks} />
            <QRCodeSection />
          </>
        )}
      </main>

      <footer className="bg-[#0a0a0a] border-t border-white/5 text-white py-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="text-xl">🚚</span>
          <span className="font-extrabold text-lg tracking-tight">El Camion</span>
        </div>
        <p className="text-sm text-white/40">
          Fast food con sabor latino · Hecho en la calle
        </p>
        <p className="text-xs text-white/20 mt-2">
          Menu digital · QR para ordenar
        </p>
        <a
          href="#/admin"
          className="inline-block mt-4 text-xs text-white/15 hover:text-white/40 transition-colors"
        >
          Panel de administracion
        </a>
      </footer>
    </div>
  )
}
