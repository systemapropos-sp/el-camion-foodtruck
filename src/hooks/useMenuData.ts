import { useState, useEffect } from 'react'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import type { MenuData, Category, MenuItem, Drink } from '@/types/menu'

const DEMO_DATA: MenuData = {
  categories: [
    { id: 1, name: 'Hamburguesas', slug: 'hamburguesas', sort_order: 1 },
    { id: 2, name: 'Perros & Salchipapas', slug: 'perros', sort_order: 2 },
    { id: 3, name: 'Arepas & Empanadas', slug: 'arepas', sort_order: 3 },
  ],
  menuItems: [
    {
      id: 1,
      name: 'Burger Clasica',
      description: 'Carne 150g, queso cheddar, lechuga, tomate, cebolla caramelizada, salsa especial de la casa.',
      price: 6.50,
      image_url: '/burger.jpg',
      category_id: 1,
      is_vegetarian: false,
      spice_level: 0,
      is_popular: true,
    },
    {
      id: 2,
      name: 'Burger Bacon BBQ',
      description: 'Doble carne, bacon crispy, cebolla crispy, queso americano, salsa BBQ ahumada.',
      price: 8.00,
      image_url: '/burger.jpg',
      category_id: 1,
      is_vegetarian: false,
      spice_level: 0,
      is_popular: true,
    },
    {
      id: 3,
      name: 'Burger Picante',
      description: 'Carne 180g, jalapeños frescos, queso pepper jack, salsa chipotle, cebolla morada.',
      price: 7.50,
      image_url: '/burger.jpg',
      category_id: 1,
      is_vegetarian: false,
      spice_level: 2,
      is_popular: false,
    },
    {
      id: 4,
      name: 'Perro Caliente Full',
      description: 'Salchicha premium, tocineta, cebolla caramelizada, queso derretido, papas cabello de angel.',
      price: 5.00,
      image_url: '/hotdog.jpg',
      category_id: 2,
      is_vegetarian: false,
      spice_level: 0,
      is_popular: true,
    },
    {
      id: 5,
      name: 'Salchipapas Supreme',
      description: 'Papas fritas crujientes, salchicha picada, queso cheddar, salsa de ajo, cilantro fresco.',
      price: 5.50,
      image_url: '/fries.jpg',
      category_id: 2,
      is_vegetarian: false,
      spice_level: 1,
      is_popular: true,
    },
    {
      id: 6,
      name: 'Arepa Reina Pepiada',
      description: 'Arepa venezolana con pollo desmechado, aguacate fresco, mayonesa y cilantro.',
      price: 4.50,
      image_url: '/arepa.jpg',
      category_id: 3,
      is_vegetarian: false,
      spice_level: 0,
      is_popular: true,
    },
    {
      id: 7,
      name: 'Empanada de Carne',
      description: 'Masa dorada y crujiente rellena de carne molida con aceitunas, huevo y pasas.',
      price: 3.50,
      image_url: '/empanada.jpg',
      category_id: 3,
      is_vegetarian: false,
      spice_level: 0,
      is_popular: false,
    },
    {
      id: 8,
      name: 'Empanada de Queso',
      description: 'Masa crujiente rellena de queso mozzarella derretido con un toque de oregano.',
      price: 3.00,
      image_url: '/empanada.jpg',
      category_id: 3,
      is_vegetarian: true,
      spice_level: 0,
      is_popular: false,
    },
  ],
  drinks: [
    {
      id: 1,
      name: 'Limonada de Mango Biche',
      description: 'Limonada con mango verde, hierbabuena y un toque de panela.',
      price: 2.50,
      image_url: '/drinks-truck.jpg',
      is_alcoholic: false,
    },
    {
      id: 2,
      name: 'Jugo de Maracuya',
      description: 'Maracuya fresca, pulpa natural, hielo y un toque de azucar.',
      price: 2.50,
      image_url: '/drinks-truck.jpg',
      is_alcoholic: false,
    },
    {
      id: 3,
      name: 'Coca-Cola Personal',
      description: '350ml bien fria.',
      price: 1.50,
      image_url: '/drinks-truck.jpg',
      is_alcoholic: false,
    },
    {
      id: 4,
      name: 'Cerveza Nacional',
      description: '355ml, bien fria.',
      price: 2.50,
      image_url: '/drinks-truck.jpg',
      is_alcoholic: true,
    },
  ],
}

export function useMenuData() {
  const [data, setData] = useState<MenuData>(DEMO_DATA)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      if (!isSupabaseConfigured) {
        setLoading(false)
        return
      }

      try {
        const [{ data: categories }, { data: menuItems }, { data: drinks }] = await Promise.all([
          supabase.from('categories').select('*').order('sort_order'),
          supabase.from('menu_items').select('*').order('id'),
          supabase.from('drinks').select('*').order('id'),
        ])

        if (categories && categories.length > 0) {
          setData({
            categories: categories as Category[],
            menuItems: menuItems as MenuItem[] || [],
            drinks: drinks as Drink[] || [],
          })
        }
      } catch (err) {
        setError('Error cargando el menu. Usando datos de demostracion.')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return { data, loading, error }
}
