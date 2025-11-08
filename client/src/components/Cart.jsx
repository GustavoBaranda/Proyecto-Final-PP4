import { X, Minus, Plus, ShoppingBag, MessageSquare, User, ArrowRight, PhoneCall } from "lucide-react"
import { useState, useEffect } from "react"

// const PRODUCCION = "https://proyecto-final-pp-4-back.vercel.app";  
 const PRODUCCION = "http://localhost:3000"; 
const DESARROLLO_DEFAULT = "http://localhost:3000"; 
const apiBase = process.env.NODE_ENV === "production" ? PRODUCCION : DESARROLLO_DEFAULT;
//const apiBase = "https://proyecto-final-pp-4-back.vercel.app/api/payments/create-order/";  

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Cart({ isOpen, onClose, items, onRemoveItem, onUpdateQuantity, tableNumber, totalPrice }) {
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("")
  const [email, setEmail] = useState("")
  const [note, setNote] = useState("")
  const [userName, setUserName] = useState("")
  const [step, setStep] = useState("cart") 
  const [showFinalModal, setShowFinalModal] = useState(false);
  const [finalMessage, setFinalMessage] = useState("");
  const [mpRedirectUrl, setMpRedirectUrl] = useState(null);

  const handleOrder = () => {
    if (items.length === 0) {
      alert("Tu carrito está vacío")
      return
    }
    setShowPayment(true)
    setStep("payment")
  }

  function enviarPedidoFinal(accion) {
    const now = new Date();
    const payload = {
      mesa: tableNumber,
      usuario: userName,
      fecha: now.toISOString().slice(0, 10),
      hora: now.toISOString().slice(11, 19),
      fechaHora: now.toISOString(),
      items: items,
      total: totalPrice,
      metodoPago: paymentMethod,
      email: email,
      nota: note,
      estadoPago:
        paymentMethod === "MercadoPago"
          ? "CONFIRMADO"
          : (paymentMethod === "Efectivo" || paymentMethod === "Tarjeta")
          ? "CONFIRMADO"
          : undefined,
      accionFinal: accion
    };
    console.log("Pedido enviado:", JSON.stringify(payload, null, 2));

    // Si es efectivo o tarjeta, guardar en la base de datos
    if (paymentMethod === "Efectivo" || paymentMethod === "Tarjeta") {
      fetch(`${apiBase}/api/payments/create-order-db`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
        .then(res => res.json())
        .then(data => {
          console.log("Pedido guardado en DB:", data);
        })
        .catch(err => {
          console.error("Error al guardar pedido en DB:", err);
        });
    }

    // Mensaje según acción
    if (accion === "Llamar al mozo") {
      setFinalMessage("Un mozo se acercará a tu mesa para cobrarte.");
    } else if (accion === "Acercarse al mostrador") {
      setFinalMessage("Por favor, acércate al mostrador para realizar el pago.");
    } else if (accion === "MercadoPago") {
      setFinalMessage("Redirigiendo a MercadoPago...");
    } else {
      setFinalMessage(""); // Fallback por si hay otras acciones
    }
    setShowFinalModal(true);

    // Guardar último pedido en localStorage si es MercadoPago
    if (paymentMethod === "MercadoPago") {
      localStorage.setItem("ultimoPedido", JSON.stringify(payload));
    }
  }

  const handleMercadoPago = async () => {
    try {
      const res = await fetch(`${apiBase}/api/payments/create-order/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(item => ({
            title: item.nombre,
            quantity: item.quantity,
            unit_price: item.precio
          })),
          payer: { email }
        })
      });

      // Error del backend
      if (!res.ok) {
        const text = await res.text();
        console.error("Error del backend:", res.status, text);
        alert("Error del servidor: " + (text || res.status));
        return;
      }

      const contentType = (res.headers.get("content-type") || "").toLowerCase();
      const text = await res.text();
      console.log("MP response text length:", text?.length ?? 0);

      // Si no hay cuerpo: intentar usar redirect o Location header
      if (!text) {
        // en vez de abrir nueva ventana, guardamos la URL para que AnimatedLoader redirija en la misma pestaña
        if (res.redirected && res.url) {
          console.warn("Respuesta vacía pero hubo redirect. Guardando res.url para redirigir en la misma pestaña");
          setMpRedirectUrl(res.url);
          return;
        }
        const location = res.headers.get("location");
        if (location) {
          console.warn("Respuesta vacía pero existe Location header. Guardando Location para redirigir en la misma pestaña");
          setMpRedirectUrl(location);
          return;
        }
        if (res.status === 204) {
          console.error("Endpoint devolvió 204 No Content");
          alert("El servidor de pagos respondió sin contenido (204). Revisa el backend.");
        } else {
          console.error("Respuesta vacía del endpoint de pago");
          alert("No se recibió respuesta del servidor de pagos. Revisa la consola y el backend.");
        }
        return;
      }

      // Si viene HTML y la petición fue redirigida, usamos la URL recibida (no abrir nueva ventana)
      if (contentType.includes("text/html") && res.redirected && res.url) {
        setMpRedirectUrl(res.url);
        return;
      }

      // Intentar parsear JSON si corresponde
      let data;
      if (contentType.includes("application/json")) {
        try {
          data = JSON.parse(text);
        } catch (parseErr) {
          console.error("No se pudo parsear JSON de la respuesta:", parseErr, "texto:", text);
          alert("Respuesta inesperada del servidor de pagos. Revisa la consola.");
          return;
        }
      } else {
        // No JSON: intentar parsear igual por si viene como texto JSON
        try {
          data = JSON.parse(text);
        } catch {
          console.warn("Contenido no JSON recibido:", contentType, text);
          alert("Respuesta inesperada del servidor de pagos. Revisa la consola.");
          return;
        }
      }

      const init = data.init_point || data.body?.init_point || data.sandbox_init_point || data.redirect_url;
      if (init) {
        // guardamos la URL para que AnimatedLoader la use y redirija en la misma pestaña al llegar a 95%
        setMpRedirectUrl(init);
      } else {
        console.error("Respuesta inesperada MercadoPago:", data);
        alert("No se pudo generar el pago. Revisa la consola.");
      }
    } catch (error) {
      console.error("Error de conexión:", error);
      alert("Error de conexión con Mercado Pago. Revisa la consola para más detalles.");
    }
  };

  // Reinicia el paso al abrir/cerrar el modal, excepto si está en "final"
  useEffect(() => {
    if (!isOpen && step !== "final") {
      setStep("cart")
      setShowPayment(false)
      setPaymentMethod("")
      setEmail("")
      setNote("")
      setUserName("")
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl sm:rounded-2xl w-full max-w-md max-h-[90vh] flex flex-col">
        {/* Header uniforme */}
        <div className={`flex items-center justify-between rounded-t-xl p-6 border-b-2 border-orange-500 bg-orange-100`}>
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
                      src={item.imagenUrl || "/placeholder.svg"}
                      alt={item.nombre}
                      className="w-16 h-16 object-cover rounded-xl"
                    />
                    {/* Info principal */}
                    <div className="flex-1 flex flex-col justify-between h-full">
                      <h3 className="font-medium text-orange-700">{item.nombre}</h3>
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
                      <p className="text-lg font-bold text-orange-700 text-center">${item.precio.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {step === "payment" && (
          <>
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-orange-100 rounded-b-2xl scroll-orange">
              <div>
                <h3 className="font-bold mb-2 text-orange-700">Mesa: {tableNumber}</h3>
                {/* Lista de productos al final */}
                <div className="w-full mt-6 border border-orange-300 rounded-xl bg-white p-4">
                  <h4 className="text-lg font-bold text-orange-700 mb-2 text-center">Productos pedidos</h4>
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
                          <td className="py-2 text-orange-700">{item.nombre}</td>
                          <td className="py-2 text-center text-orange-700">{item.quantity}</td>
                          <td className="py-2 text-end text-orange-700">${item.precio.toFixed(2)}</td>
                          <td className="py-2 font-semibold text-end text-orange-700">${(item.precio * item.quantity).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="font-bold text-lg mb-4 text-orange-700 text-end">Total: ${totalPrice.toFixed(2)}</div>
                </div>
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
                      onKeyUp={e => setEmail(e.target.value)}
                    />
                    {email && !emailRegex.test(email) && (
                      <div className="text-red-600 text-sm mb-2">
                        Ingresa un correo electrónico válido.
                      </div>
                    )}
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
              <div>
                <label className="block font-medium mb-2 text-orange-700">Nombre del usuario:</label>
                <input
                  type="text"
                  className="w-full border border-orange-500 rounded px-3 py-2 mb-2 focus:outline-none focus:ring-2 focus:ring-orange-500 transition text-orange-700 bg-orange-50 placeholder-orange-700"
                  placeholder="Tu nombre"
                  value={userName}
                  onChange={e => setUserName(e.target.value)}
                  required
                />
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
                disabled={!paymentMethod || !email || !userName || !emailRegex.test(email)}
                onClick={() => setStep("final")}
                className={`flex-1 bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-orange-400 ${(!paymentMethod || !email || !userName || !emailRegex.test(email)) ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                Confirmar Pedido
              </button>
            </div>
          </>
        )}

        {step === "final" && (
          <div className="flex-1 overflow-y-auto p-8 bg-orange-100 rounded-b-2xl scroll-orange flex flex-col items-center">
            <div className="text-center mb-2">
              <h3 className="text-2xl font-bold text-orange-700 mb-4">¡Pedido en proceso!</h3>
              <p className="text-gray-700 mb-2 font-semibold">
                <span className="font-bold text-orange-700">Forma de pago:</span> {paymentMethod}
              </p>
              <p className="font-semibold text-orange-700">
                <span className="font-bold">Mesa:</span> {tableNumber}
              </p>
              <p className="font-semibold text-orange-700">
                <span className="font-bold">Cliente:</span> {userName}
              </p>
            </div>
            {/* Lista de productos al final */}
            <div className="w-full mt-6 border border-orange-300 rounded-xl bg-white p-4">
              <h4 className="text-lg font-bold text-orange-700 mb-2 text-center">Productos pedidos</h4>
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
                      <td className="py-2 text-orange-700">{item.nombre}</td>
                      <td className="py-2 text-center text-orange-700">{item.quantity}</td>
                      <td className="py-2 text-end text-orange-700">${item.precio.toFixed(2)}</td>
                      <td className="py-2 font-semibold text-end text-orange-700">${(item.precio * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="font-bold text-lg mb-4 text-orange-700 text-end">Total: ${totalPrice.toFixed(2)}</div>
            </div>
            {/* MercadoPago sigue igual */}
            {paymentMethod === "MercadoPago" && (
              <div className="flex flex-col items-center mt-4">
                <img
                  src="/mercadopago-logo.png"
                  alt="MercadoPago"
                  className="h-48 mb-3"
                  style={{ objectFit: "contain" }}
                />
                <button
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-xl transition-colors"
                  onClick={async () => {
                    enviarPedidoFinal("MercadoPago");
                    handleMercadoPago();
                  }}
                >
                  Ir a MercadoPago
                </button>
              </div>
            )}
          </div>
        )}
        {step === "final" && (
          <div className="border-t border-orange-500 p-4 space-y-4 bg-orange-100 rounded-b-2xl">
            {/* Si es MercadoPago, solo muestra el botón Volver */}
            {paymentMethod === "MercadoPago" && !showFinalModal && (
              <button
                onClick={() => setStep("payment")}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-xl transition-colors"
              >
                Volver
              </button>
            )}
            {/* Si es Efectivo o Tarjeta, muestra los tres botones */}
            {(paymentMethod === "Efectivo" || paymentMethod === "Tarjeta") && !showFinalModal && (
              <div className="flex flex-col gap-4 w-full">
                <button
                  className="flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-3 rounded-xl transition-colors text-lg"
                  onClick={() => {
                    enviarPedidoFinal("Llamar al mozo");
                  }}
                >
                  <PhoneCall className="w-5 h-5" />
                  Llamar al mozo
                </button>
                <button
                  className="flex items-center justify-center gap-2 border-2 border-orange-500 text-orange-700 bg-white hover:bg-orange-50 font-semibold py-3 rounded-xl transition-colors text-lg"
                  onClick={() => {
                    enviarPedidoFinal("Acercarse al mostrador");
                  }}
                >
                  <ArrowRight className="w-5 h-5" />
                  Acercarse al mostrador
                </button>
                <button
                  onClick={() => setStep("payment")}
                  className="w-full bg-orange-200 hover:bg-orange-300 text-orange-700 font-semibold py-3 rounded-xl transition-colors"
                >
                  Volver
                </button>
              </div>
            )}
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

      {/* Modal de agradecimiento / info final */}
      {showFinalModal && (
        <>
          {paymentMethod === "MercadoPago" ? (
            <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl p-8 max-w-sm w-full flex flex-col items-center mx-2{}">
                <h2 className="text-2xl font-bold text-orange-700 mb-2">Finalizando compra</h2>
                <img
                  src="/mercadopago-logo.png"
                  alt="MercadoPago"
                  className="h-48 mb-3"
                  style={{ objectFit: "contain" }}
                />

                <AnimatedLoader
                  baseText="Redirigiendo a MercadoPago"
                  className="py-2 text-white bg-blue-600 inline-block px-4 rounded-xl font-medium"
                  redirectUrl={mpRedirectUrl}
                />
              </div>
            </div>
          ) : (
            <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl p-8 max-w-sm w-full flex flex-col items-center">
                <h2 className="text-2xl font-bold text-orange-700 mb-4">¡Gracias por tu pedido!</h2>
                <p className="text-orange-700 text-center mb-6">{finalMessage}</p>
                <button
                  onClick={() => {
                    setShowFinalModal(false);
                    setShowPayment(false);
                    setPaymentMethod("");
                    setEmail("");
                    setNote("");
                    setUserName("");
                    setStep("cart");
                    if (typeof onRemoveItem === "function") {
                      // Limpia todos los items del carrito
                      items.forEach(item => onRemoveItem(item.id));
                    }
                    onClose();
                  }}
                  className="bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors w-full"
                >
                  Cerrar
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

// Componente con barra de progreso y texto animado
function AnimatedLoader({ baseText = "Redirigiendo a MercadoPago", className = "", redirectUrl = null }) {
   const [dots, setDots] = useState(0);
   const [progress, setProgress] = useState(6);

   useEffect(() => {
     const dotsT = setInterval(() => setDots(d => (d + 1) % 3), 450);

     // Simula avance de carga hasta ~95% y se estabiliza (parece "procesando")
     const progT = setInterval(() => {
       setProgress(p => {
         if (p >= 95) return p; // se detiene cerca del final
         const inc = 4 + Math.random() * 6; // incremento variable
         return Math.min(95, Math.round((p + inc) * 10) / 10);
       });
     }, 400);

     return () => {
       clearInterval(dotsT);
       clearInterval(progT);
     };
   }, []);

  // cuando el progreso alcanza >=95 y tenemos redirectUrl, redirigimos en la misma pestaña
  useEffect(() => {
    if (progress >= 95 && redirectUrl) {
      // pequeña espera para que el usuario vea 95% (opcional)
      setTimeout(() => {
        window.location.href = redirectUrl;
      }, 250);
    }
  }, [progress, redirectUrl]);
 
   return (
     <div className="w-full flex flex-col items-center gap-3">
       {/* Texto con el mismo ancho que la barra */}
       <div className="w-full mb-2">
         <div className={`w-full text-center ${className} block`} style={{ display: "block" }}>
           {baseText + ".".repeat(dots + 1)}
         </div>
       </div>
 
       <div className="w-full bg-orange-200 rounded-full h-3 overflow-hidden">
         <div
           className="bg-orange-600 h-3 rounded-full transition-[width] duration-300"
           style={{ width: `${progress}%` }}
         />
       </div>
 
       <div className="w-full text-right text-sm text-orange-700 font-medium mt-1 select-none">
         {Math.floor(progress)}%
       </div>
     </div>
   );
 }
