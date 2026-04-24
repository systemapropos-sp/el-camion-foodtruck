export interface Category {
  id: number
  name: string
  slug: string
  sort_order: number
}

export interface MenuItem {
  id: number
  name: string
  description: string
  price: number
  image_url: string | null
  category_id: number
  is_vegetarian: boolean
  spice_level: number
  is_popular: boolean
}

export interface Drink {
  id: number
  name: string
  description: string
  price: number
  image_url: string | null
  is_alcoholic: boolean
}

export interface MenuData {
  categories: Category[]
  menuItems: MenuItem[]
  drinks: Drink[]
}
