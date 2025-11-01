import { Plus } from "lucide-react"

export function MenuSection({ title, items, onAddToCart }) {
  return (
    <section>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">{title}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow flex flex-col min-h-[420px]"
          >
            <div className="aspect-video bg-gray-100 overflow-hidden">
              <img src={item.imagenUrl || "/placeholder.svg"} alt={item.nombre} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 flex flex-col p-6">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-gray-900">{item.nombre}</h3>
                <span className="text-lg font-bold text-orange-600">${item.precio.toFixed(2)}</span>
              </div>
              <p className="text-gray-600 text-sm mb-4 leading-relaxed">{item.descripcion}</p>
              <div className="mt-auto">
                <button
                  onClick={() => onAddToCart(item)}
                  className="w-full h-12 bg-orange-600 hover:bg-orange-700 text-white font-medium px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  <span className="text-base">Agregar al carrito</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
