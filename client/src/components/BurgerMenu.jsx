import { useState } from "react"
import { Menu, X } from "lucide-react"

const options = [
  { label: "Ver Todo el Menú", icon: "📋", value: "menu-completo", description: "Explora todas las opciones" },
  { label: "Hamburguesas", icon: "🍔", value: "hamburguesas", description: "Deliciosas y jugosas" },
  { label: "Acompañamientos", icon: "🍟", value: "acompañamientos", description: "Perfectos complementos" },
  { label: "Cervezas", icon: "🍺", value: "cervezas", description: "Frías y refrescantes" },
  { label: "Gaseosas", icon: "🥤", value: "gaseosas", description: "Burbujeantes y sabrosas" },
]

export function BurgerMenu({ onSelect }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Botón hamburguesa */}
      <button
        className="w-10 h-10 bg-orange-600 hover:bg-orange-700 text-white rounded-full flex items-center justify-center transition-colors"
        onClick={() => setOpen(true)}
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Overlay */}
      {open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 menu-overlay" onClick={() => setOpen(false)} />
      )}

      {/* Menú hamburguesa */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-sm z-50 transition-transform duration-400 ${
          open ? "translate-x-0" : "translate-x-full"
        } menu-gradient`}
        style={{
          background: "linear-gradient(135deg, #ff6b35 0%, #f7931e 50%, #ff8c42 100%)",
        }}
      >
        {/* Header */}
        <div className="px-6 py-8 flex justify-between items-center">
          <h1 className="text-white text-3xl font-bold">Menú</h1>
          <button
            className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-full transition-all duration-200 transform hover:rotate-90"
            onClick={() => setOpen(false)}
          >
            <X className="w-8 h-8" />
          </button>
        </div>
        {/* Opciones */}
        <div className="px-6 space-y-4">
          {options.map((opt) => (
            <button
              key={opt.value}
              className={`menu-item glass-effect rounded-2xl p-4 cursor-pointer group w-full flex items-center gap-4 transition-all duration-300 hover:translate-x-2 ${
                opt.value === "menu-completo" ? "border-2 border-white border-opacity-30" : ""
              }`}
              style={{
                background: "rgba(255,255,255,0.1)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
              onClick={() => {
                onSelect(opt.value === "menu-completo" ? null : opt.value)
                setOpen(false)
              }}
            >
              <span className="text-4xl group-hover:scale-110 transition-transform duration-200">{opt.icon}</span>
              <div>
                <h3 className="text-white text-xl font-semibold">{opt.label}</h3>
                <p className="text-white text-opacity-80 text-sm">{opt.description}</p>
              </div>
              <svg className="w-6 h-6 text-white ml-auto group-hover:translate-x-2 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}