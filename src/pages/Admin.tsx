import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { useAdminAuth } from '@/hooks/useAdminAuth'
import type { MenuItem, Category, Drink } from '@/types/menu'
import {
  LogOut, Plus, Pencil, Trash2, Save, X, Upload, AlertCircle,
  Flame, Leaf, Zap, ChevronLeft,
} from 'lucide-react'

interface FormData {
  name: string
  description: string
  price: string
  category_id: number
  is_vegetarian: boolean
  spice_level: number
  is_popular: boolean
  image_url: string
}

const EMPTY_FORM: FormData = {
  name: '',
  description: '',
  price: '',
  category_id: 1,
  is_vegetarian: false,
  spice_level: 0,
  is_popular: false,
  image_url: '',
}

export default function Admin() {
  const { isAuthenticated, error: authError, login, logout } = useAdminAuth()
  const navigate = useNavigate()

  const [localItems, setLocalItems] = useState<MenuItem[]>([])
  const [localCategories] = useState<Category[]>([
    { id: 1, name: 'Hamburguesas', slug: 'hamburguesas', sort_order: 1 },
    { id: 2, name: 'Perros & Salchipapas', slug: 'perros', sort_order: 2 },
    { id: 3, name: 'Arepas & Empanadas', slug: 'arepas', sort_order: 3 },
  ])

  const [categories, setCategories] = useState<Category[]>([])
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [drinks, setDrinks] = useState<Drink[]>([])
  const [loading, setLoading] = useState(true)
  const [password, setPassword] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<FormData>(EMPTY_FORM)
  const [uploading, setUploading] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'items' | 'drinks'>('items')

  const fetchData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setCategories(localCategories)
      setMenuItems(localItems)
      setDrinks([])
      setLoading(false)
      return
    }
    setLoading(true)
    const [{ data: catData }, { data: itemsData }, { data: drinksData }] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order'),
      supabase.from('menu_items').select('*').order('id'),
      supabase.from('drinks').select('*').order('id'),
    ])
    if (catData) setCategories(catData as Category[])
    if (itemsData) setMenuItems(itemsData as MenuItem[])
    if (drinksData) setDrinks(drinksData as Drink[])
    setLoading(false)
  }, [localCategories, localItems])

  useEffect(() => {
    if (isAuthenticated) fetchData()
  }, [isAuthenticated, fetchData])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    login(password)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setFormError('La imagen debe pesar menos de 2MB')
      return
    }
    setUploading(true)
    setFormError(null)
    try {
      if (!isSupabaseConfigured) {
        const reader = new FileReader()
        reader.onloadend = () => {
          setForm((prev) => ({ ...prev, image_url: reader.result as string }))
          setUploading(false)
        }
        reader.readAsDataURL(file)
        return
      }
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('menu-images')
        .upload(fileName, file, { contentType: file.type })
      if (uploadError) throw uploadError
      const { data: urlData } = supabase.storage.from('menu-images').getPublicUrl(fileName)
      setForm((prev) => ({ ...prev, image_url: urlData.publicUrl }))
    } catch (err: any) {
      setFormError('Error subiendo imagen: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    if (!form.name.trim() || !form.price.trim()) {
      setFormError('Nombre y precio son obligatorios')
      return
    }
    const price = parseFloat(form.price)
    if (isNaN(price) || price <= 0) {
      setFormError('Precio invalido')
      return
    }
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      category_id: form.category_id,
      is_vegetarian: form.is_vegetarian,
      spice_level: form.spice_level,
      is_popular: form.is_popular,
      image_url: form.image_url || null,
    }
    if (!isSupabaseConfigured) {
      if (editingId) {
        setLocalItems((prev) =>
          prev.map((item) => (item.id === editingId ? { ...item, ...payload, id: item.id } : item))
        )
        setMenuItems((prev) =>
          prev.map((item) => (item.id === editingId ? { ...item, ...payload, id: item.id } : item))
        )
      } else {
        const newItem: MenuItem = { ...payload, id: Date.now(), image_url: payload.image_url || '/burger.jpg' }
        setLocalItems((prev) => [...prev, newItem])
        setMenuItems((prev) => [...prev, newItem])
      }
      setShowForm(false)
      setEditingId(null)
      setForm(EMPTY_FORM)
      return
    }
    try {
      if (editingId) {
        const { error } = await supabase.from('menu_items').update(payload).eq('id', editingId)
        if (error) throw error
      } else {
        const { error } = await supabase.from('menu_items').insert(payload)
        if (error) throw error
      }
      await fetchData()
      setShowForm(false)
      setEditingId(null)
      setForm(EMPTY_FORM)
    } catch (err: any) {
      setFormError('Error guardando: ' + err.message)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Eliminar este platillo?')) return
    if (!isSupabaseConfigured) {
      setLocalItems((prev) => prev.filter((item) => item.id !== id))
      setMenuItems((prev) => prev.filter((item) => item.id !== id))
      return
    }
    const { error } = await supabase.from('menu_items').delete().eq('id', id)
    if (error) alert('Error eliminando: ' + error.message)
    else await fetchData()
  }

  const handleEdit = (item: MenuItem) => {
    setForm({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      category_id: item.category_id,
      is_vegetarian: item.is_vegetarian,
      spice_level: item.spice_level,
      is_popular: item.is_popular,
      image_url: item.image_url || '',
    })
    setEditingId(item.id)
    setShowForm(true)
  }

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('es-US', { style: 'currency', currency: 'USD' }).format(price)

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
        <div className="bg-[#141414] rounded-2xl border border-white/5 shadow-lg p-8 w-full max-w-sm">
          <div className="flex items-center justify-center gap-2 mb-6">
            <span className="text-3xl">🚚</span>
            <span className="font-extrabold text-xl text-white">El Camion</span>
          </div>
          <h1 className="text-center font-bold text-lg text-white mb-4">
            Panel de Administracion
          </h1>
          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña"
              className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0a0a0a] text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-[#facc15]"
            />
            {authError && (
              <p className="text-[#ef4444] text-sm flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {authError}
              </p>
            )}
            <button
              type="submit"
              className="w-full bg-[#facc15] text-black font-bold py-3 rounded-xl hover:bg-[#eab308] transition-colors"
            >
              Entrar
            </button>
          </form>
          <button
            onClick={() => navigate('/')}
            className="w-full mt-3 text-white/30 text-sm hover:text-white/60 transition-colors flex items-center justify-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            Volver al menu
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <header className="bg-[#141414] border-b border-white/5 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🚚</span>
            <span className="font-extrabold text-lg text-white">Admin El Camion</span>
            {!isSupabaseConfigured && (
              <span className="bg-[#facc15]/10 text-[#facc15] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                Demo local
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/')}
              className="px-3 py-2 rounded-xl text-sm font-semibold text-white/50 hover:text-white hover:bg-white/5 transition-colors"
            >
              Ver menu
            </button>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-[#ef4444] hover:bg-[#ef4444]/5 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('items')}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
              activeTab === 'items'
                ? 'bg-[#facc15] text-black shadow-lg shadow-[#facc15]/20'
                : 'bg-white/5 text-white/50 hover:text-white border border-white/10'
            }`}
          >
            Platillos ({menuItems.length})
          </button>
          <button
            onClick={() => setActiveTab('drinks')}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
              activeTab === 'drinks'
                ? 'bg-[#facc15] text-black shadow-lg shadow-[#facc15]/20'
                : 'bg-white/5 text-white/50 hover:text-white border border-white/10'
            }`}
          >
            Bebidas ({drinks.length})
          </button>
        </div>

        {!showForm && (
          <button
            onClick={() => {
              setForm(EMPTY_FORM)
              setEditingId(null)
              setShowForm(true)
              setFormError(null)
            }}
            className="mb-6 flex items-center gap-2 bg-[#facc15] text-black font-bold px-5 py-3 rounded-xl hover:bg-[#eab308] transition-colors shadow-lg shadow-[#facc15]/10"
          >
            <Plus className="w-5 h-5" />
            Agregar platillo
          </button>
        )}

        {showForm && (
          <div className="bg-[#141414] rounded-2xl border border-white/5 p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">
                {editingId ? 'Editar platillo' : 'Nuevo platillo'}
              </h2>
              <button
                onClick={() => {
                  setShowForm(false)
                  setEditingId(null)
                  setForm(EMPTY_FORM)
                  setFormError(null)
                }}
                className="text-white/40 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 bg-[#ef4444]/10 text-[#ef4444] px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-white/70 mb-1">Nombre</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-[#0a0a0a] text-white focus:outline-none focus:ring-2 focus:ring-[#facc15]"
                    placeholder="Ej. Burger Clasica"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-white/70 mb-1">Precio</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-[#0a0a0a] text-white focus:outline-none focus:ring-2 focus:ring-[#facc15]"
                    placeholder="6.50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-white/70 mb-1">Descripcion</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-[#0a0a0a] text-white focus:outline-none focus:ring-2 focus:ring-[#facc15] resize-none"
                  placeholder="Ingredientes y descripcion del platillo"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-white/70 mb-1">Categoria</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-[#0a0a0a] text-white focus:outline-none focus:ring-2 focus:ring-[#facc15]"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-white/70 mb-1">Picante</label>
                  <select
                    value={form.spice_level}
                    onChange={(e) => setForm({ ...form, spice_level: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-[#0a0a0a] text-white focus:outline-none focus:ring-2 focus:ring-[#facc15]"
                  >
                    <option value={0}>Sin picante</option>
                    <option value={1}>Suave</option>
                    <option value={2}>Medio</option>
                    <option value={3}>Hot</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-white/70 mb-1">Imagen</label>
                  <label className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-white/10 bg-[#0a0a0a] hover:bg-[#facc15]/5 hover:border-[#facc15]/20 cursor-pointer transition-colors text-sm text-white/40">
                    <Upload className="w-4 h-4" />
                    {uploading ? 'Subiendo...' : form.image_url ? 'Cambiar' : 'Subir'}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
                  </label>
                </div>
              </div>

              {form.image_url && (
                <div className="flex items-center gap-3">
                  <img src={form.image_url} alt="Preview" className="w-16 h-16 rounded-xl object-cover border border-white/10" />
                  <button type="button" onClick={() => setForm({ ...form, image_url: '' })} className="text-[#ef4444] text-sm hover:underline">
                    Eliminar
                  </button>
                </div>
              )}

              <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_vegetarian} onChange={(e) => setForm({ ...form, is_vegetarian: e.target.checked })} className="w-4 h-4 rounded accent-[#22c55e]" />
                  <span className="text-sm font-medium text-white">Vegetariano</span>
                  <Leaf className="w-4 h-4 text-[#22c55e]" />
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_popular} onChange={(e) => setForm({ ...form, is_popular: e.target.checked })} className="w-4 h-4 rounded accent-[#facc15]" />
                  <span className="text-sm font-medium text-white">Popular</span>
                  <Zap className="w-4 h-4 text-[#facc15]" />
                </label>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={uploading} className="flex items-center gap-2 bg-[#facc15] text-black font-bold px-6 py-2.5 rounded-xl hover:bg-[#eab308] transition-colors disabled:opacity-50">
                  <Save className="w-4 h-4" />
                  {editingId ? 'Guardar cambios' : 'Crear platillo'}
                </button>
                <button type="button" onClick={() => { setShowForm(false); setEditingId(null); setForm(EMPTY_FORM); }} className="px-6 py-2.5 rounded-xl font-semibold text-white/40 hover:text-white hover:bg-white/5 transition-colors">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'items' && (
          <div className="space-y-3">
            {loading ? (
              <p className="text-center text-white/30 py-12">Cargando...</p>
            ) : menuItems.length === 0 ? (
              <div className="text-center py-12 bg-[#141414] rounded-2xl border border-white/5">
                <p className="text-white/30">No hay platillos aun. Agrega uno nuevo.</p>
              </div>
            ) : (
              menuItems.map((item) => (
                <div key={item.id} className="bg-[#141414] rounded-2xl p-4 flex items-center gap-4 border border-white/5">
                  <img src={item.image_url || '/burger.jpg'} alt={item.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-white">{item.name}</h3>
                      {item.is_popular && <Zap className="w-3.5 h-3.5 text-[#facc15]" />}
                      {item.is_vegetarian && <Leaf className="w-3.5 h-3.5 text-[#22c55e]" />}
                      {item.spice_level > 0 && <Flame className="w-3.5 h-3.5 text-[#ef4444]" fill="currentColor" />}
                    </div>
                    <p className="text-sm text-white/40 line-clamp-1 mt-0.5">{item.description}</p>
                    <span className="text-sm font-bold text-[#facc15] mt-1 block">{formatPrice(item.price)}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => handleEdit(item)} className="p-2 rounded-lg text-white/30 hover:text-[#facc15] hover:bg-[#facc15]/5 transition-colors" title="Editar">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 rounded-lg text-white/30 hover:text-[#ef4444] hover:bg-[#ef4444]/5 transition-colors" title="Eliminar">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'drinks' && (
          <div className="space-y-3">
            {drinks.length === 0 ? (
              <div className="text-center py-12 bg-[#141414] rounded-2xl border border-white/5">
                <p className="text-white/30">No hay bebidas registradas.</p>
              </div>
            ) : (
              drinks.map((drink) => (
                <div key={drink.id} className="bg-[#141414] rounded-2xl p-4 flex items-center gap-4 border border-white/5">
                  <img src={drink.image_url || '/drinks-truck.jpg'} alt={drink.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-white">{drink.name}</h3>
                    <p className="text-sm text-white/40 line-clamp-1">{drink.description}</p>
                    <span className="text-sm font-bold text-[#facc15] mt-1 block">{formatPrice(drink.price)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  )
}
