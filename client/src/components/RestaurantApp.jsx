import { useState } from "react"
import { MenuSection } from "./MenuSection"
import { Cart } from "./Cart"
import { Handbag, MapPin } from "lucide-react"
import { BurgerMenu } from "./BurgerMenu"

const menuItems = [
  // Hamburguesas
  {
    id: "1",
    name: "Hamburguesa Clásica",
    description: "Carne de res, lechuga, tomate, cebolla, pepinillos y salsa especial",
    price: 12.99,
    image: "/classic-hamburger.jpg",
    category: "hamburguesas",
  },
  {
    id: "2",
    name: "Hamburguesa BBQ",
    description: "Carne de res, bacon, cebolla caramelizada, queso cheddar y salsa BBQ",
    price: 15.99,
    image: "/bbq-hamburger-with-bacon.jpg",
    category: "hamburguesas",
  },
  {
    id: "3",
    name: "Hamburguesa Veggie",
    description: "Hamburguesa de lentejas, aguacate, tomate, lechuga y mayonesa vegana",
    price: 11.99,
    image: "/vegetarian-burger.png",
    category: "hamburguesas",
  },
  {
    id: "4",
    name: "Hamburguesa Doble",
    description: "Doble carne de res, doble queso, bacon, lechuga y salsa especial",
    price: 18.99,
    image: "/double-cheeseburger.png",
    category: "hamburguesas",
  },
  // Cervezas
  {
    id: "5",
    name: "Cerveza Artesanal IPA",
    description: "Cerveza India Pale Ale con notas cítricas y amargor balanceado",
    price: 6.99,
    image: "/cerveza-artesanal-ipa.jpg",
    category: "cervezas",
  },
  {
    id: "6",
    name: "Cerveza Lager",
    description: "Cerveza rubia ligera y refrescante, perfecta para acompañar",
    price: 4.99,
    image: "/cerveza-lager-rubia.jpg",
    category: "cervezas",
  },
  {
    id: "7",
    name: "Cerveza Stout",
    description: "Cerveza negra cremosa con notas de café y chocolate",
    price: 7.99,
    image: "/cerveza-stout-negra.jpg",
    category: "cervezas",
  },
  {
    id: "8",
    name: "Cerveza Sin Alcohol",
    description: "Cerveza con todo el sabor pero sin alcohol, refrescante y ligera",
    price: 3.99,
    image: "/cerveza-sin-alcohol.jpg",
    category: "cervezas",
  },
  // Gaseosas
  {
    id: "9",
    name: "Coca Cola",
    description: "Lata de Coca-Cola de 300ml",
    price: 3.99,
    image: "/gaseosa-coca.jpg",
    category: "gaseosas",
  },
  {
    id: "10",
    name: "Sprite",
    description: "Lata de Sprite de 300ml",
    price: 3.99,
    image: "/gaseosa-sprite.jpg",
    category: "gaseosas",
  },
  {
    id: "11",
    name: "Coca Cola Light",
    description: "Lata de Coca-Cola light de 300ml",
    price: 3.99,
    image: "/gaseosa-coca-light.jpg",
    category: "gaseosas",
  },
  {
    id: "12",
    name: "Sprite Zero",
    description: "Lata de Sprite Zero de 300ml",
    price: 3.99,
    image: "/gaseosa-sprite-light.jpg",
    category: "gaseosas",
  },
  {
    id: "13",
    name: "Fanta",
    description: "Lata de Fanta de 300ml",
    price: 3.99,
    image: "/gaseosa-fanta.jpg",
    category: "gaseosas",
  },
  {
    id: "14",
    name: "Tónica",
    description: "Lata de Tónica de 300ml",
    price: 3.99,
    image: "/gaseosa-tonica.jpg",
    category: "gaseosas",
  },
  // Acompañamientos
  {
    id: "15",
    name: "Papas Fritas",
    description: "Plato de papas fritas crujientes",
    price: 8.99,
    image: "/acomp-papas-fritas.jpg",
    category: "acompañamientos",
  },
  {
    id: "16",
    name: "Ensalada",
    description: "Ensalada fresca con lechuga, tomate, cebolla y aderezo",
    price: 8.99,
    image: "/acomp-ensalada.jpg",
    category: "acompañamientos",
  }
]

export function RestaurantApp({ tableNumber }) {
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)
  const [selectedSection, setSelectedSection] = useState(null)
  const [addMessage, setAddMessage] = useState("")
  const [purchaseCompleted, setPurchaseCompleted] = useState(false) // Nuevo estado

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
    setAddMessage(`"${item.name}" agregado al carrito`)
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
    return cart.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  // Filtrado por categoría
  const hamburguesas = menuItems.filter((item) => item.category === "hamburguesas")
  const cervezas = menuItems.filter((item) => item.category === "cervezas")
  const gaseosas = menuItems.filter((item) => item.category === "gaseosas")
  const acompañamientos = menuItems.filter((item) => item.category === "acompañamientos")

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
