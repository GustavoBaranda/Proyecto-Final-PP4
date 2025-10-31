import { useState, useEffect } from "react"
import { MenuSection } from "./MenuSection"
import { Cart } from "./Cart"
import { Handbag, MapPin } from "lucide-react"
import { BurgerMenu } from "./BurgerMenu"

export function RestaurantApp({ tableNumber }) {
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)
  const [selectedSection, setSelectedSection] = useState(null)
  const [addMessage, setAddMessage] = useState("")
  const [purchaseCompleted, setPurchaseCompleted] = useState(false) // Nuevo estado
  const [menuItems, setMenuItems] = useState([
    // Hamburguesas
    {
      id: "1",
      nombre: "Hamburguesa Clásica",
      detalle: "Carne de res, lechuga, tomate, cebolla, pepinillos y salsa especial",
      precio: 12.99,
      imagenUrl: "/classic-hamburger.jpg",
      categoria: "hamburguesas",
    },
    {
      id: "2",
      nombre: "Hamburguesa BBQ",
      detalle: "Carne de res, bacon, cebolla caramelizada, queso cheddar y salsa BBQ",
      precio: 15.99,
      imagenUrl: "/bbq-hamburger-with-bacon.jpg",
      categoria: "hamburguesas",
    },
    {
      id: "3",
      nombre: "Hamburguesa Veggie",
      detalle: "Hamburguesa de lentejas, aguacate, tomate, lechuga y mayonesa vegana",
      precio: 11.99,
      imagenUrl: "/vegetarian-burger.png",
      categoria: "hamburguesas",
    },
    {
      id: "4",
      nombre: "Hamburguesa Doble",
      detalle: "Doble carne de res, doble queso, bacon, lechuga y salsa especial",
      precio: 18.99,
      imagenUrl: "/double-cheeseburger.png",
      categoria: "hamburguesas",
    },
    // Cervezas
    {
      id: "5",
      nombre: "Cerveza Artesanal IPA",
      detalle: "Cerveza India Pale Ale con notas cítricas y amargor balanceado",
      precio: 6.99,
      imagenUrl: "/cerveza-artesanal-ipa.jpg",
      categoria: "cervezas",
    },
    {
      id: "6",
      nombre: "Cerveza Lager",
      detalle: "Cerveza rubia ligera y refrescante, perfecta para acompañar",
      precio: 4.99,
      imagenUrl: "/cerveza-lager-rubia.jpg",
      categoria: "cervezas",
    },
    {
      id: "7",
      nombre: "Cerveza Stout",
      detalle: "Cerveza negra cremosa con notas de café y chocolate",
      precio: 7.99,
      imagenUrl: "/cerveza-stout-negra.jpg",
      categoria: "cervezas",
    },
    {
      id: "8",
      nombre: "Cerveza Sin Alcohol",
      detalle: "Cerveza con todo el sabor pero sin alcohol, refrescante y ligera",
      precio: 3.99,
      imagenUrl: "/cerveza-sin-alcohol.jpg",
      categoria: "cervezas",
    },
    // Gaseosas
    {
      id: "9",
      nombre: "Coca Cola",
      detalle: "Lata de Coca-Cola de 300ml",
      precio: 3.99,
      imagenUrl: "/gaseosa-coca.jpg",
      categoria: "gaseosas",
    },
    {
      id: "10",
      nombre: "Sprite",
      detalle: "Lata de Sprite de 300ml",
      precio: 3.99,
      imagenUrl: "/gaseosa-sprite.jpg",
      categoria: "gaseosas",
    },
    {
      id: "11",
      nombre: "Coca Cola Light",
      detalle: "Lata de Coca-Cola light de 300ml",
      precio: 3.99,
      imagenUrl: "/gaseosa-coca-light.jpg",
      categoria: "gaseosas",
    },
    {
      id: "12",
      nombre: "Sprite Zero",
      detalle: "Lata de Sprite Zero de 300ml",
      precio: 3.99,
      imagenUrl: "/gaseosa-sprite-light.jpg",
      categoria: "gaseosas",
    },
    {
      id: "13",
      nombre: "Fanta",
      detalle: "Lata de Fanta de 300ml",
      precio: 3.99,
      imagenUrl: "/gaseosa-fanta.jpg",
      categoria: "gaseosas",
    },
    {
      id: "14",
      nombre: "Tónica",
      detalle: "Lata de Tónica de 300ml",
      precio: 3.99,
      imagenUrl: "/gaseosa-tonica.jpg",
      categoria: "gaseosas",
    },
    // Acompañamientos
    {
      id: "15",
      nombre: "Papas Fritas",
      detalle: "Plato de papas fritas crujientes",
      precio: 8.99,
      imagenUrl: "/acomp-papas-fritas.jpg",
      categoria: "acompañamientos",
    },
    {
      id: "16",
      nombre: "Ensalada",
      detalle: "Ensalada fresca con lechuga, tomate, cebolla y aderezo",
      precio: 8.99,
      imagenUrl: "/acomp-ensalada.jpg",
      categoria: "acompañamientos",
    }
  ])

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

  // Puedes agregar más categorías aquí si tienes más en tu menú
  const sections = [
    { key: "hamburguesas", title: "🍔 Hamburguesas", items: hamburguesas },
    { key: "cervezas", title: "🍺 Cervezas", items: cervezas },
    { key: "acompañamientos", title: "🍟 Acompañamientos", items: acompañamientos },
    { key: "gaseosas", title: "🥤 Gaseosas", items: gaseosas },
  ]

  // Nuevo: función para finalizar pedido y mostrar mensaje según dispositivo
  const handleFinishOrder = (deviceType) => {
    // Aquí podrías agregar lógica según el dispositivo si lo necesitas
    setPurchaseCompleted(true)
    setCart([]) // Vacía el carrito
    setShowCart(false) // Cierra el modal del carrito
    setTimeout(() => setPurchaseCompleted(false), 3000) // Oculta el mensaje después de 3 segundos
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
        {selectedSection
          ? sections
              .filter((section) => section.key === selectedSection)
              .map((section) => (
                <MenuSection
                  key={section.key}
                  title={section.title}
                  items={section.items}
                  onAddToCart={addToCart}
                />
              ))
          : sections.map((section) => (
              <MenuSection
                key={section.key}
                title={section.title}
                items={section.items}
                onAddToCart={addToCart}
              />
            ))}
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
