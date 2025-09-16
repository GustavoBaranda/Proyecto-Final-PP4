import { useState } from "react"
import { MenuSection } from "./MenuSection"
import { Cart } from "./Cart"
import { Handbag, MapPin, Menu, X } from "lucide-react"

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
]

function BurgerAccordionMenu({ onSelect }) {
  const [open, setOpen] = useState(false)

  const options = [
    { label: "Hamburguesas", icon: "🍔", value: "hamburguesas" },
    { label: "Acompañamientos", icon: "🍟", value: "acompañamientos" },
    { label: "Cervezas", icon: "🍺", value: "cervezas" },
    { label: "Gaseosas", icon: "🥤", value: "gaseosas" },
  ]

  return (
    <div className="relative">
      <button
        className="w-10 h-10 bg-orange-600 hover:bg-orange-700 text-white rounded-full flex items-center justify-center transition-colors"
        onClick={() => setOpen((prev) => !prev)}
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>
      {open && (
        <div
          className="
            fixed inset-0 bg-orange-600 z-50 flex flex-col items-center justify-center
            rounded-none shadow-none
            md:absolute md:right-0 md:mt-2 md:bg-orange-600 md:rounded-xl md:shadow md:py-6 md:px-6 md:min-w-[220px]
          "
        >
          <h2 className="text-2xl font-bold text-white mb-6">Menú</h2>
          <div className="space-y-4 w-full max-w-xs mx-auto">
            {options.map((opt) => (
              <button
                key={opt.value}
                className="w-full flex items-center space-x-4 bg-transparent hover:bg-orange-700 rounded-lg px-2 py-3 transition"
                onClick={() => {
                  onSelect(opt.value)
                  setOpen(false)
                }}
              >
                <span className="text-4xl">{opt.icon}</span>
                <span className="text-lg text-white font-medium">{opt.label}</span>
              </button>
            ))}
          </div>
          {/* Botón cerrar en móviles */}
          <button
            className="absolute top-4 right-4 text-white"
            onClick={() => setOpen(false)}
          >
            <X className="w-8 h-8" />
          </button>
        </div>
      )}
    </div>
  )
}

export function RestaurantApp({ tableNumber }) {
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)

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

  const hamburguesas = menuItems.filter((item) => item.category === "hamburguesas")
  const cervezas = menuItems.filter((item) => item.category === "cervezas")

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4">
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
              {/* Menú hamburguesa acordeón */}
              <BurgerAccordionMenu onSelect={(section) => {
                // Aquí puedes filtrar el menú o hacer scroll a la sección
              }} />
            </div>
          </div>
        </div>
      </header>       
      {/* Menu */}
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-8">
        <MenuSection title="🍔 Hamburguesas" items={hamburguesas} onAddToCart={addToCart} />
        <MenuSection title="🍺 Cervezas" items={cervezas} onAddToCart={addToCart} />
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
      />
    </div>
  );
}
