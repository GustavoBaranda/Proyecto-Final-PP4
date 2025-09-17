import { X, Minus, Plus, ShoppingBag, MessageSquare } from "lucide-react"
import { useState } from "react"

export function Cart({ isOpen, onClose, items, onRemoveItem, onUpdateQuantity, tableNumber, totalPrice }) {
  const [showPayment, setShowPayment] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState("")
  const [email, setEmail] = useState("")
  const [note, setNote] = useState("")
  const [step, setStep] = useState("cart") // "cart", "payment", "final"

  const handleOrder = () => {
    if (items.length === 0) {
      alert("Tu carrito está vacío")
      return
    }
    setShowPayment(true)
    setStep("payment")
  }

  const handlePayment = () => {
    const pedido = {
      mesa: tableNumber,
      items: items,
      total: totalPrice,
      metodoPago: paymentMethod,
      email: email,
      nota: note,
      estadoPago:
        paymentMethod === "MercadoPago"
          ? "pagado"
          : (paymentMethod === "Efectivo" || paymentMethod === "Tarjeta")
          ? "pendiente"
          : undefined
    }
    console.log("Pedido enviado:", JSON.stringify(pedido, null, 2))
    setStep("final")
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl sm:rounded-2xl w-full max-w-md max-h-[90vh] flex flex-col">
        {/* Header uniforme */}
        <div className={`flex items-center justify-between rounded-t-xl p-6 border-b border-orange-500 bg-orange-100`}>
          <h2 className="text-xl font-bold text-orange-700 transition-colors">
            {step === "cart" && "Tu Pedido"}
            {step === "payment" && "Resumen y Pago"}
            {step === "final" && "Pedido en Proceso"}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-orange-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-orange-700" />
          </button>
        </div>

        {/* Contenido según el paso */}
        {step === "cart" && (
          <div className="flex-1 overflow-y-auto p-2 bg-orange-100 rounded-b-2xl">
            {items.length === 0 && (
              <div className="flex flex-1 flex-col items-center justify-center bg-orange-100 py-6 h-full">
                <ShoppingBag className="w-20 h-20 text-orange-300 mb-6" />
                <h3 className="text-2xl font-bold text-orange-700 mb-2 text-center">¡Tu carrito está vacío!</h3>
                <p className="text-orange-600 mb-6 text-center">Agrega productos para comenzar tu pedido.</p>
                <div className="w-full border-b border-orange-500 mb-6"></div>
                <button
                  onClick={onClose}
                  className="bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
                >
                  Volver al menú
                </button>
              </div>
            )}
            {items.length > 0 && (
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="flex bg-orange-50 p-4 items-center space-x-4 border border-orange-200 rounded-xl">
                    {/* Imagen */}
                    <img
                      src={item.image || "/placeholder.svg"}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-xl"
                    />
                    {/* Info principal */}
                    <div className="flex-1 flex flex-col justify-between h-full">
                      <h3 className="font-medium text-orange-700">{item.name}</h3>
                      <button
                        onClick={() => onRemoveItem(item.id)}
                        className="text-orange-600 text-sm hover:underline w-fit pt-1"
                      >
                        Eliminar
                      </button>
                    </div>
                    {/* Cantidad y precio */}
                    <div className="flex flex-col items-center justify-between h-full">
                      {/* Selector de cantidad */}
                      <div className="flex items-center space-x-2 mb-2">
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          className="p-1 hover:bg-orange-200 rounded-full transition-colors"
                        >
                          <Minus className="w-4 h-4 text-orange-700" />
                        </button>
                        <span className="w-8 text-center font-medium text-orange-700">{item.quantity} u.</span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          className="p-1 hover:bg-orange-200 rounded-full transition-colors"
                        >
                          <Plus className="w-4 h-4 text-orange-700" />
                        </button>
                      </div>
                      {/* Precio centrado */}
                      <p className="text-lg font-bold text-orange-700 text-center">${item.price.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {step === "payment" && (
          <>
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-orange-100 rounded-b-2xl">
              <div>
                <h3 className="font-bold mb-2 text-orange-700">Mesa: {tableNumber}</h3>
                <table className="w-full text-left mb-4">
                  <thead>
                    <tr className="border-b border-orange-500">
                      <th className="py-2 font-medium text-orange-700">Producto</th>
                      <th className="py-2 font-medium text-orange-700 text-center">Cant.</th>
                      <th className="py-2 font-medium text-orange-700 text-end">Precio</th>
                      <th className="py-2 font-medium text-orange-700 text-end">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id} className="border-b border-orange-200 last:border-b-0">
                        <td className="py-2 text-orange-700">{item.name}</td>
                        <td className="py-2 text-center text-orange-700">{item.quantity}</td>
                        <td className="py-2 text-end text-orange-700">${item.price.toFixed(2)}</td>
                        <td className="py-2 font-semibold text-end text-orange-700">${(item.price * item.quantity).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="font-bold text-lg mb-4 text-orange-700">Total: ${totalPrice.toFixed(2)}</div>
              </div>
              <div>
                <label className="block font-medium mb-2 text-orange-700">Método de pago:</label>
                <select
                  className="w-full border border-orange-500 rounded px-3 py-2 mb-2 focus:outline-none focus:ring-2 focus:ring-orange-500 transition text-orange-700 bg-orange-50"
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value)}
                >
                  <option value="">Selecciona...</option>
                  <option value="Efectivo">Efectivo</option>
                  <option value="Tarjeta">Tarjeta</option>
                  <option value="MercadoPago">MercadoPago</option>
                </select>
                {paymentMethod && (
                  <div className="mt-2">
                    <label className="block font-medium mb-2 text-orange-700" htmlFor="email">
                      Correo para envío de comprobante:
                    </label>
                    <input
                      id="email"
                      type="email"
                      className="w-full border border-orange-500 rounded px-3 py-2 mb-2 focus:outline-none focus:ring-2 focus:ring-orange-500 transition text-orange-700 bg-orange-50 placeholder-orange-700"
                      placeholder="tu@email.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                    />
                    <label className="font-medium mb-2 flex items-center gap-2 text-orange-700" htmlFor="note">
                      <MessageSquare className="w-5 h-5 text-orange-500" />
                      Notas / Observaciones / Sugerencias:
                    </label>
                    <textarea
                      id="note"
                      className="w-full border border-orange-500 rounded px-3 py-2 mb-2 focus:outline-none focus:ring-2 focus:ring-orange-500 transition text-orange-700 bg-orange-50 resize-none placeholder-orange-700"
                      placeholder="Ej: Sin cebolla, agregar cubiertos, sugerencias para el restaurante, etc."
                      value={note}
                      onChange={e => setNote(e.target.value)}
                      rows={3}
                    />
                    <div className="text-xs text-orange-700 mt-1">
                      Puedes escribir cualquier comentario, sugerencia o requerimiento especial para tu pedido.
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="w-full border-b border-orange-500"></div>
            <div className="p-6 flex gap-3 bg-orange-100 rounded-b-2xl">
              <button
                onClick={() => { setShowPayment(false); setStep("cart"); }}
                className="flex-1 bg-orange-200 hover:bg-orange-300 text-orange-700 font-semibold py-3 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-orange-400"
              >
                Volver
              </button>
              <button
                disabled={!paymentMethod || !email}
                onClick={handlePayment}
                className={`flex-1 bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-orange-400 ${(!paymentMethod || !email) ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                Confirmar Pedido
              </button>
            </div>
          </>
        )}

        {step === "final" && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 bg-orange-100">
            <div className="text-center mb-2">
              <h3 className="text-2xl font-bold text-orange-700 mb-4">¡Pedido en proceso!</h3>
              <p className="text-gray-700 mb-2">
                {paymentMethod === "Efectivo" || paymentMethod === "Tarjeta"
                  ? "Un miembro del personal se acercará a tu mesa para finalizar la orden."
                  : "Por favor, haz clic en el botón para redirigirte a MercadoPago y completar el pago."}
              </p>
              <p className="text-gray-700 mb-2 font-semibold">Forma de pago: {paymentMethod}</p>
              <p className="font-semibold text-orange-700">Mesa: {tableNumber}</p>
              {paymentMethod === "MercadoPago" && (
                <div className="flex flex-col items-center mt-4">
                  <img
                    src="/mercadopago-logo.png"
                    alt="MercadoPago"
                    className="h-32 mb-3"
                    style={{ objectFit: "contain" }}
                  />
                  <button
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-xl transition-colors"
                    onClick={() => window.open("https://www.mercadopago.com.ar/", "_blank")}
                  >
                    Ir a MercadoPago
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
        {step === "final" && (
          <div className="border-t border-orange-500 p-4 space-y-4 bg-orange-100 rounded-b-2xl">
            <button
              onClick={onClose}
              className="bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors w-full mt-4"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* Footer */}
        {step === "cart" && items.length > 0 && (
          <div className="border-t border-orange-500 p-6 space-y-4 bg-orange-100 rounded-b-2xl">
            <div className="flex justify-between items-center text-lg font-bold">
              <span className="text-orange-700">Total:</span>
              <span className="text-orange-600">${totalPrice.toFixed(2)}</span>
            </div>
            <button
              onClick={handleOrder}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-medium py-3 px-4 rounded-xl transition-colors"
            >
              Realizar Pedido - Mesa {tableNumber}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
