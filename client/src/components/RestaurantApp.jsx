import { useState, useEffect } from "react"
import API_BASE from "../config/api"
import { MenuSection } from "./MenuSection"
import { Cart } from "./Cart"
import { Handbag, MapPin } from "lucide-react"
import { BurgerMenu } from "./BurgerMenu"

export function RestaurantApp({ tableNumber }) {
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)
  const [selectedSection, setSelectedSection] = useState(null)
  const [addMessage, setAddMessage] = useState("")
  const [purchaseCompleted, setPurchaseCompleted] = useState(false) 
  const [menuItems, setMenuItems] = useState([])
  const [loading, setLoading] = useState(false) 
  const [error, setError] = useState(null) 
  

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    const loadProducts = async () => {
      setLoading(true)
      setError(null)
      const start = Date.now()
      try {
        const url = `${API_BASE}/api/products`
        const res = await fetch(url, { signal })

        if (!res.ok) {
          throw new Error(`Error al cargar productos: ${res.status} ${res.statusText}`)
        }

        const data = await res.json()
        const items = Array.isArray(data) ? data : data?.data ?? []
        setMenuItems(items)
      } catch (err) {
        if (err.name === 'AbortError') {
          // petición abortada
          return
        }
        console.error(err)
        setError(err.message || 'Error desconocido')
      } finally {
        const elapsed = Date.now() - start
        const minDuration = 1000 
        if (elapsed < minDuration) {
          await new Promise((r) => setTimeout(r, minDuration - elapsed))
        }
        setLoading(false)
      }
    }

    loadProducts()

    return () => controller.abort()
  }, [])

// console.log(menuItems)

  const addToCart = (item) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((cartItem) => cartItem.id === item.id)
      if (existingItem) {
        return prevCart.map((cartItem) =>
          cartItem.id === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem,
        )
      } else {
        return [...prevCart, { ...item, quantity: 1 }]
      }
    })
    setAddMessage(`"${item.nombre}" agregado al carrito`)
    setTimeout(() => setAddMessage(""), 1800)
  }

  const removeFromCart = (itemId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== itemId))
  }

  const updateQuantity = (itemId, quantity) => {
    if (quantity === 0) {
      removeFromCart(itemId)
      return
    }

    setCart((prevCart) => prevCart.map((item) => (item.id === itemId ? { ...item, quantity } : item)))
  }

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0)
  }

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.precio * item.quantity, 0)
  }

  // Filtrado por categoría
  const hamburguesas = menuItems.filter((item) => item.categoria === "hamburguesas")
  const cervezas = menuItems.filter((item) => item.categoria === "cervezas")
  const gaseosas = menuItems.filter((item) => item.categoria === "gaseosas")
  const acompañamientos = menuItems.filter((item) => item.categoria === "acompañamientos")

   const sections = [
    { key: "hamburguesas", title: "🍔 Hamburguesas", items: hamburguesas },
    { key: "cervezas", title: "🍺 Cervezas", items: cervezas },
    { key: "acompañamientos", title: "🍟 Acompañamientos", items: acompañamientos },
    { key: "gaseosas", title: "🥤 Gaseosas", items: gaseosas },
  ]

 
  const handleFinishOrder = (deviceType) => {    
    setPurchaseCompleted(true)
    setCart([]) 
    setShowCart(false)
    setTimeout(() => setPurchaseCompleted(false), 3000) 
  }

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {/* Logo */}
              <div className="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">🍔</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Burger & Beer</h1>
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="w-4 h-4 mr-1" />
                  Mesa {tableNumber}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {/* Botón Bag */}
              <button
                onClick={() => setShowCart(true)}
                className="w-10 h-10 bg-orange-600 hover:bg-orange-700 text-white rounded-full flex items-center justify-center relative transition-colors"
              >
                <Handbag className="w-5 h-5" />
                {getTotalItems() > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full min-w-[20px] h-5 flex items-center justify-center">
                    {getTotalItems()}
                  </span>
                )}
              </button>
              {/* Menú hamburguesa */}
              <BurgerMenu onSelect={setSelectedSection} />
            </div>
          </div>
          {/* Mensaje flotante fuera del flex */}
          {addMessage && (
            <div
              className="absolute !right-4 top-full mt-2 max-w-[400px] bg-orange-600 text-white p-3 rounded-xl shadow-lg font-semibold text-center z-50 transition-all"
            >
              {addMessage}
            </div>
          )}
          {/* Mensaje de compra realizada */}
          {purchaseCompleted && (
            <div className="fixed top-10 left-1/2 transform -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-xl shadow-lg z-50 font-bold">
              ¡Compra realizada!
            </div>
          )}
        </div>
      </header>
      {/* Menu */}
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-8">
        {loading ? (
          <div className="flex items-center justify-center min-h-[60vh]" role="status" aria-live="polite" aria-label="Cargando">
            <div className="flex items-center space-x-4">
              <span className="h-8 w-8 bg-orange-600 rounded-full animate-pulse" style={{ animationDelay: "0ms" }} />
              <span className="h-8 w-8 bg-orange-600 rounded-full animate-pulse" style={{ animationDelay: "150ms" }} />
              <span className="h-8 w-8 bg-orange-600 rounded-full animate-pulse" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        ) : error ? (
          <div className="text-center text-red-600 py-8">
            <p className="font-semibold">Error al cargar productos</p>
            <p className="text-sm mt-2">{error}</p>
          </div>
        ) : menuItems.length === 0 ? (
          <div className="text-center text-gray-600 py-8">No hay productos disponibles.</div>
        ) : selectedSection ? (
          sections
            .filter((section) => section.key === selectedSection)
            .map((section) => (
              <MenuSection
                key={section.key}
                title={section.title}
                items={section.items}
                onAddToCart={addToCart}
              />
            ))
        ) : (
          sections.map((section) => (
            <MenuSection
              key={section.key}
              title={section.title}
              items={section.items}
              onAddToCart={addToCart}
            />
          ))
        )}
      </main>
      {/* Cart Modal */}
      <Cart
        isOpen={showCart}
        onClose={() => setShowCart(false)}
        items={cart}
        onRemoveItem={removeFromCart}
        onUpdateQuantity={updateQuantity}
        tableNumber={tableNumber}
        totalPrice={getTotalPrice()}
        // Nuevo: pasa la función y el estado del carrito
        onFinishOrder={handleFinishOrder}
        cartIsEmpty={cart.length === 0}
      />
    </div>
  )
}
