import { useState, useEffect } from "react"
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from "react-router-dom"
import { QRScanner } from "./components/QRScanner"
import { RestaurantApp } from "./components/RestaurantApp"
import { Login } from "./components/Login"
import { AdminDashboard } from "./components/AdminDashboard"
import API_BASE from "./config/api"

function App() {
  const [tableNumber, setTableNumber] = useState(null)
  const [showScanner, setShowScanner] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const authStatus = localStorage.getItem("adminAuthenticated")
    if (authStatus === "true") {
      setIsAuthenticated(true)
    }

    // Verificar si hay número de mesa en la URL
    const urlParams = new URLSearchParams(window.location.search)
    const mesa = urlParams.get("mesa")

    if (mesa) {
      setTableNumber(mesa)
    } else if (window.location.pathname === "/") {
      setShowScanner(true)
    }
  }, [])

  const handleQRScan = (result) => {
    try {
      // Extraer número de mesa del QR
      const url = new URL(result)
      const mesa = url.searchParams.get("mesa")

      if (mesa) {
        setTableNumber(mesa)
        setShowScanner(false)
      } else {
        alert("QR inválido. Por favor escanea el QR de tu mesa.")
      }
    } catch (error) {
      // Si no es una URL válida, intentar extraer número directamente
      const match = result.match(/mesa[:\s]*(\d+)/i)
      if (match) {
        setTableNumber(match[1])
        setShowScanner(false)
      } else {
        alert("QR inválido. Por favor escanea el QR de tu mesa.")
      }
    }
  }

  const handleLogin = (success) => {
    if (success) {
      setIsAuthenticated(true)
      localStorage.setItem("adminAuthenticated", "true")
    }
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    localStorage.removeItem("adminAuthenticated")
  }

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            showScanner || !tableNumber ? (
              <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
                <QRScanner onScan={handleQRScan} />
              </div>
            ) : (
              <RestaurantApp tableNumber={tableNumber} />
            )
          }
        />
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/admin" replace /> : <Login onLogin={handleLogin} />}
        />
        <Route
          path="/admin"
          element={isAuthenticated ? <AdminDashboard onLogout={handleLogout} /> : <Navigate to="/login" replace />}
        />
        <Route path="/success" element={<SuccessPage />} />
        <Route path="/failure" element={<FailurePage />} />
        <Route path="/pending" element={<PendingPage />} />
      </Routes>
    </Router>
  )
}

function SuccessPage() {
  const { search } = useLocation();
  const query = new URLSearchParams(search);

  const getLastValid = (key) => {
    const vals = query.getAll(key);
    for (let i = vals.length - 1; i >= 0; i--) {
      const v = vals[i];
      if (v !== null && v !== "" && v !== "undefined" && v !== "null") return v;
    }
    const single = query.get(key);
    return (single === "undefined" || single === "null") ? null : single;
  };

  const rawStatus = getLastValid("status") || getLastValid("collection_status") || "Desconocido";
  const status = String(rawStatus).toLowerCase();

  // Mapa de estados a etiquetas en español
  const statusMap = {
    approved: "Aprobado",
    paid: "Pagado",
    success: "Aprobado",
    succeeded: "Aprobado",
    aprobado: "Aprobado",
    pagado: "Pagado",
    pending: "Pendiente",
    "in_process": "En proceso",
    "in_processed": "En proceso",
    "pending_payment": "Pendiente",
    rejected: "Rechazado",
    declined: "Rechazado",
    failed: "Fallido",
    cancelled: "Cancelado",
    refunded: "Reembolsado",
    charged_back: "Revertido",
    desconocido: "Desconocido"
  };

  const displayStatus = statusMap[status] || String(rawStatus);

  const approvedValues = ["approved", "paid", "success", "succeeded", "aprobado", "pagado"];
  const isApproved = approvedValues.includes(status);

  const paymentId = getLastValid("payment_id") || getLastValid("collection_id") || null;
  const collectionId = getLastValid("collection_id") || null;
  const collectionStatus = getLastValid("collection_status") || null;
  const externalReference = getLastValid("external_reference") || null;
  const paymentType = getLastValid("payment_type") || null;
  const merchantOrderId = getLastValid("merchant_order_id") || null;

  // Mapa de tipos de pago a etiquetas en español
  const paymentTypeMap = {
    card: "Tarjeta",
    credit_card: "Tarjeta de crédito",
    debit_card: "Tarjeta de débito",
    credit: "Tarjeta de crédito",
    debit: "Tarjeta de débito",
    pix: "Pago instantáneo (PIX)",
    bank_transfer: "Transferencia bancaria",
    transfer: "Transferencia bancaria",
    atm: "Cajero automático",
    cash: "Efectivo",
    ticket: "Boleto / Cupón",
    mercadopago: "MercadoPago",
    paypal: "PayPal",
    qr: "Pago por QR",
    mobile_wallet: "Cartera móvil",
    voucher: "Vale / Cupón",
  };

  const normalizeKey = (v) => String(v ?? "").toLowerCase().trim().replace(/\s+/g, "_");
  const displayPaymentType = paymentType ? (paymentTypeMap[normalizeKey(paymentType)] || String(paymentType)) : null;

  const mesaParam = query.get("mesa") || (() => {
    if (!externalReference) return null;
    const m = String(externalReference).match(/mesa[:=]?(\d+)/i);
    return m ? m[1] : null;
  })();

  useEffect(() => {
    if (isApproved) {
      const pedidoStr = localStorage.getItem("ultimoPedido");
      if (pedidoStr) {
        let pedido;
        try {
          pedido = JSON.parse(pedidoStr);
        } catch (err) {
          console.error("No se pudo parsear ultimoPedido:", err);
          pedido = null;
        }

        if (pedido) {
          const pad = (value) => String(value).padStart(2, "0");
          const baseDate = pedido.fecha && pedido.hora
            ? new Date(`${pedido.fecha}T${pedido.hora}`)
            : new Date();

          const fecha = `${baseDate.getFullYear()}-${pad(baseDate.getMonth() + 1)}-${pad(baseDate.getDate())}`;
          const hora = `${pad(baseDate.getHours())}:${pad(baseDate.getMinutes())}:${pad(baseDate.getSeconds())}`;

          pedido.fecha = fecha;
          pedido.hora = hora;
          // pedido.fechaHora = `${fecha}T${hora}`;
          localStorage.setItem("ultimoPedido", JSON.stringify(pedido));

          fetch(`${API_BASE}/api/payments/create-order-db`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(pedido),
          })
            .then((res) => res.json())
            .then(() => {
              localStorage.removeItem("ultimoPedido");
            })
            .catch((err) => {
              console.error("Error registrando pedido en DB:", err);
            });
        }
      }
    }
  }, [isApproved]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${isApproved ? "bg-green-100" : "bg-red-100"}`}>
            {isApproved ? (
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{isApproved ? "Pago Exitoso" : "Resultado del Pago"}</h1>
          <p className={`${isApproved ? "text-green-600" : "text-red-600"} font-semibold`}>
            {isApproved ? "Pago aprobado. ¡Gracias!" : "Pago no aprobado. Revisa el estado o contacta soporte."}
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden mb-6">
          <div className={`px-6 py-4 ${isApproved ? "bg-gradient-to-r from-green-500 to-green-700" : "bg-gradient-to-r from-red-500 to-red-700"}`}>
            <h2 className="text-lg font-semibold text-white">Detalles del Pago</h2>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Estado:</span>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${isApproved ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                <span className={`w-2 h-2 ${isApproved ? "bg-green-500" : "bg-red-500"} rounded-full mr-2`}></span>
                {String(displayStatus)}
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">ID de Pago:</span>
              <span className="text-sm font-mono text-gray-900 bg-gray-50 px-2 py-1 rounded">{paymentId ?? "No disponible"}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">ID de Cobro:</span>
              <span className="text-sm font-mono text-gray-900 bg-gray-50 px-2 py-1 rounded">{collectionId ?? "No disponible"}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Tipo de pago:</span>
              <span className="text-sm text-gray-900">{displayPaymentType ?? "No disponible"}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">ID de Orden / Comercio:</span>
              <span className="text-sm font-mono text-gray-900 bg-gray-50 px-2 py-1 rounded">{merchantOrderId ?? "No disponible"}</span>
            </div>

          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to={mesaParam ? `/?mesa=${encodeURIComponent(mesaParam)}` : "/"}
            className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl text-center"
          >
            <span className="flex items-center justify-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Volver al menú
            </span>
          </Link>
       </div>

        <div className="text-center mt-8">
          <p className="text-xs text-gray-500">Transacción procesada de forma segura</p>
        </div>
      </div>
    </div>
  );
}

function FailurePage() {
  const { search } = useLocation();
  const query = new URLSearchParams(search);

  const getLastValid = (key) => {
    const vals = query.getAll(key);
    for (let i = vals.length - 1; i >= 0; i--) {
      const v = vals[i];
      if (v !== null && v !== "" && v !== "undefined" && v !== "null") return v;
    }
    const single = query.get(key);
    return (single === "undefined" || single === "null") ? null : single;
  };

  const rawStatus = getLastValid("status") || getLastValid("collection_status") || "rejected";
  const status = String(rawStatus).toLowerCase();

  const statusMap = {
    approved: "Aprobado",
    paid: "Pagado",
    success: "Aprobado",
    succeeded: "Aprobado",
    aprobado: "Aprobado",
    pagado: "Pagado",
    pending: "Pendiente",
    "in_process": "En proceso",
    "in_processed": "En proceso",
    "pending_payment": "Pendiente",
    rejected: "Rechazado",
    declined: "Rechazado",
    failed: "Fallido",
    cancelled: "Cancelado",
    refunded: "Reembolsado",
    charged_back: "Revertido",
    desconocido: "Desconocido"
  };

  const displayStatus = statusMap[status] || String(rawStatus);

  const approvedValues = ["approved", "paid", "success", "succeeded", "aprobado", "pagado"];
  const isApproved = approvedValues.includes(status);

  const paymentId = getLastValid("payment_id") || getLastValid("collection_id") || null;
  const collectionId = getLastValid("collection_id") || null;
  const externalReference = getLastValid("external_reference") || null;
  const paymentType = getLastValid("payment_type") || null;
  const merchantOrderId = getLastValid("merchant_order_id") || null;

  const paymentTypeMap = {
    card: "Tarjeta",
    credit_card: "Tarjeta de crédito",
    debit_card: "Tarjeta de débito",
    credit: "Tarjeta de crédito",
    debit: "Tarjeta de débito",
    pix: "Pago instantáneo (PIX)",
    bank_transfer: "Transferencia bancaria",
    transfer: "Transferencia bancaria",
    atm: "Cajero automático",
    cash: "Efectivo",
    ticket: "Boleto / Cupón",
    mercadopago: "MercadoPago",
    paypal: "PayPal",
    qr: "Pago por QR",
    mobile_wallet: "Cartera móvil",
    voucher: "Vale / Cupón",
  };

  const normalizeKey = (v) => String(v ?? "").toLowerCase().trim().replace(/\s+/g, "_");
  const displayPaymentType = paymentType ? (paymentTypeMap[normalizeKey(paymentType)] || String(paymentType)) : null;

  const mesaParam = query.get("mesa") || (() => {
    if (!externalReference) return null;
    const m = String(externalReference).match(/mesa[:=]?(\d+)/i);
    return m ? m[1] : null;
  })();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${isApproved ? "bg-green-100" : "bg-red-100"}`}>
            {!isApproved ? (
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{!isApproved ? "Pago Rechazado" : "Resultado del Pago"}</h1>
          <p className={`${!isApproved ? "text-red-600" : "text-green-600"} font-semibold`}>
            {!isApproved ? "El pago fue rechazado o no pudo procesarse. Contacta soporte si crees que hubo un error." : "Pago aprobado. ¡Gracias!"}
          </p>
        </div>

        {/* Card (misma estructura que SuccessPage) */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden mb-6">
          <div className={`px-6 py-4 ${isApproved ? "bg-gradient-to-r from-green-500 to-green-700" : "bg-gradient-to-r from-red-500 to-red-700"}`}>
            <h2 className="text-lg font-semibold text-white">Detalles del Pago</h2>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Estado:</span>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${isApproved ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                <span className={`w-2 h-2 ${isApproved ? "bg-green-500" : "bg-red-500"} rounded-full mr-2`}></span>
                {String(displayStatus)}
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">ID de Pago:</span>
              <span className="text-sm font-mono text-gray-900 bg-gray-50 px-2 py-1 rounded">{paymentId ?? "No disponible"}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">ID de Cobro:</span>
              <span className="text-sm font-mono text-gray-900 bg-gray-50 px-2 py-1 rounded">{collectionId ?? "No disponible"}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Tipo de pago:</span>
              <span className="text-sm text-gray-900">{displayPaymentType ?? "No disponible"}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">ID de Orden / Comercio:</span>
              <span className="text-sm font-mono text-gray-900 bg-gray-50 px-2 py-1 rounded">{merchantOrderId ?? "No disponible"}</span>
            </div>

          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to={mesaParam ? `/?mesa=${encodeURIComponent(mesaParam)}` : "/"}
            className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl text-center"
          >
            <span className="flex items-center justify-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Volver al menú
            </span>
          </Link>
       </div>

        <div className="text-center mt-8">
          <p className="text-xs text-gray-500">Transacción procesada de forma segura</p>
        </div>
      </div>
    </div>
  );
}

function FailurePage() {
  const { search } = useLocation();
  const query = new URLSearchParams(search);

  const getLastValid = (key) => {
    const vals = query.getAll(key);
    for (let i = vals.length - 1; i >= 0; i--) {
      const v = vals[i];
      if (v !== null && v !== "" && v !== "undefined" && v !== "null") return v;
    }
    const single = query.get(key);
    return (single === "undefined" || single === "null") ? null : single;
  };

  const rawStatus = getLastValid("status") || getLastValid("collection_status") || "rejected";
  const status = String(rawStatus).toLowerCase();

  const statusMap = {
    approved: "Aprobado",
    paid: "Pagado",
    success: "Aprobado",
    succeeded: "Aprobado",
    aprobado: "Aprobado",
    pagado: "Pagado",
    pending: "Pendiente",
    "in_process": "En proceso",
    "in_processed": "En proceso",
    "pending_payment": "Pendiente",
    rejected: "Rechazado",
    declined: "Rechazado",
    failed: "Fallido",
    cancelled: "Cancelado",
    refunded: "Reembolsado",
    charged_back: "Revertido",
    desconocido: "Desconocido"
  };

  const displayStatus = statusMap[status] || String(rawStatus);

  const approvedValues = ["approved", "paid", "success", "succeeded", "aprobado", "pagado"];
  const isApproved = approvedValues.includes(status);

  const paymentId = getLastValid("payment_id") || getLastValid("collection_id") || null;
  const collectionId = getLastValid("collection_id") || null;
  const externalReference = getLastValid("external_reference") || null;
  const paymentType = getLastValid("payment_type") || null;
  const merchantOrderId = getLastValid("merchant_order_id") || null;

  const paymentTypeMap = {
    card: "Tarjeta",
    credit_card: "Tarjeta de crédito",
    debit_card: "Tarjeta de débito",
    credit: "Tarjeta de crédito",
    debit: "Tarjeta de débito",
    pix: "Pago instantáneo (PIX)",
    bank_transfer: "Transferencia bancaria",
    transfer: "Transferencia bancaria",
    atm: "Cajero automático",
    cash: "Efectivo",
    ticket: "Boleto / Cupón",
    mercadopago: "MercadoPago",
    paypal: "PayPal",
    qr: "Pago por QR",
    mobile_wallet: "Cartera móvil",
    voucher: "Vale / Cupón",
  };

  const normalizeKey = (v) => String(v ?? "").toLowerCase().trim().replace(/\s+/g, "_");
  const displayPaymentType = paymentType ? (paymentTypeMap[normalizeKey(paymentType)] || String(paymentType)) : null;

  const mesaParam = query.get("mesa") || (() => {
    if (!externalReference) return null;
    const m = String(externalReference).match(/mesa[:=]?(\d+)/i);
    return m ? m[1] : null;
  })();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${isApproved ? "bg-green-100" : "bg-red-100"}`}>
            {!isApproved ? (
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{!isApproved ? "Pago Rechazado" : "Resultado del Pago"}</h1>
          <p className={`${!isApproved ? "text-red-600" : "text-green-600"} font-semibold`}>
            {!isApproved ? "El pago fue rechazado o no pudo procesarse. Contacta soporte si crees que hubo un error." : "Pago aprobado. ¡Gracias!"}
          </p>
        </div>

        {/* Card (misma estructura que SuccessPage) */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden mb-6">
          <div className={`px-6 py-4 ${isApproved ? "bg-gradient-to-r from-green-500 to-green-700" : "bg-gradient-to-r from-red-500 to-red-700"}`}>
            <h2 className="text-lg font-semibold text-white">Detalles del Pago</h2>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Estado:</span>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${isApproved ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                <span className={`w-2 h-2 ${isApproved ? "bg-green-500" : "bg-red-500"} rounded-full mr-2`}></span>
                {String(displayStatus)}
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">ID de Pago:</span>
              <span className="text-sm font-mono text-gray-900 bg-gray-50 px-2 py-1 rounded">{paymentId ?? "No disponible"}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">ID de Cobro:</span>
              <span className="text-sm font-mono text-gray-900 bg-gray-50 px-2 py-1 rounded">{collectionId ?? "No disponible"}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Tipo de pago:</span>
              <span className="text-sm text-gray-900">{displayPaymentType ?? "No disponible"}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">ID de Orden / Comercio:</span>
              <span className="text-sm font-mono text-gray-900 bg-gray-50 px-2 py-1 rounded">{merchantOrderId ?? "No disponible"}</span>
            </div>

          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to={mesaParam ? `/?mesa=${encodeURIComponent(mesaParam)}` : "/"}
            className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl text-center"
          >
            <span className="flex items-center justify-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Volver al menú
            </span>
          </Link>
       </div>

        <div className="text-center mt-8">
          <p className="text-xs text-gray-500">Transacción procesada de forma segura</p>
        </div>
      </div>
    </div>
  );
}

function PendingPage() {
  const { search } = useLocation();
  const query = new URLSearchParams(search);

  const getLastValid = (key) => {
    const vals = query.getAll(key);
    for (let i = vals.length - 1; i >= 0; i--) {
      const v = vals[i];
      if (v !== null && v !== "" && v !== "undefined" && v !== "null") return v;
    }
    const single = query.get(key);
    return (single === "undefined" || single === "null") ? null : single;
  };

  const rawStatus = getLastValid("status") || getLastValid("collection_status") || "pending";
  const status = String(rawStatus).toLowerCase();

  const statusMap = {
    approved: "Aprobado",
    paid: "Pagado",
    success: "Aprobado",
    succeeded: "Aprobado",
    aprobado: "Aprobado",
    pagado: "Pagado",
    pending: "Pendiente",
    "in_process": "En proceso",
    "in_processed": "En proceso",
    "pending_payment": "Pendiente",
    rejected: "Rechazado",
    declined: "Rechazado",
    failed: "Fallido",
    cancelled: "Cancelado",
    refunded: "Reembolsado",
    charged_back: "Revertido",
    desconocido: "Desconocido"
  };

  const displayStatus = statusMap[status] || String(rawStatus);

  const approvedValues = ["approved", "paid", "success", "succeeded", "aprobado", "pagado"];
  const isApproved = approvedValues.includes(status);

  const paymentId = getLastValid("payment_id") || getLastValid("collection_id") || null;
  const collectionId = getLastValid("collection_id") || null;
  const externalReference = getLastValid("external_reference") || null;
  const paymentType = getLastValid("payment_type") || null;
  const merchantOrderId = getLastValid("merchant_order_id") || null;

  const paymentTypeMap = {
    card: "Tarjeta",
    credit_card: "Tarjeta de crédito",
    debit_card: "Tarjeta de débito",
    credit: "Tarjeta de crédito",
    debit: "Tarjeta de débito",
    pix: "Pago instantáneo (PIX)",
    bank_transfer: "Transferencia bancaria",
    transfer: "Transferencia bancaria",
    atm: "Cajero automático",
    cash: "Efectivo",
    ticket: "Boleto / Cupón",
    mercadopago: "MercadoPago",
    paypal: "PayPal",
    qr: "Pago por QR",
    mobile_wallet: "Cartera móvil",
    voucher: "Vale / Cupón",
  };

  const normalizeKey = (v) => String(v ?? "").toLowerCase().trim().replace(/\s+/g, "_");
  const displayPaymentType = paymentType ? (paymentTypeMap[normalizeKey(paymentType)] || String(paymentType)) : null;

  const mesaParam = query.get("mesa") || (() => {
    if (!externalReference) return null;
    const m = String(externalReference).match(/mesa[:=]?(\d+)/i);
    return m ? m[1] : null;
  })();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${isApproved ? "bg-green-100" : "bg-yellow-100"}`}>
            <svg className={`w-8 h-8 ${isApproved ? "text-green-600" : "text-yellow-600"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={isApproved ? "M5 13l4 4L19 7" : "M12 8v4l3 3"} />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{status === "pending" || status.includes("in_process") ? "Pago Pendiente" : "Resultado del Pago"}</h1>
          <p className={`${isApproved ? "text-green-600" : "text-yellow-600"} font-semibold`}>
            {isApproved ? "Pago aprobado. ¡Gracias!" : "El pago está pendiente. Puedes volver más tarde o consultar con soporte."}
          </p>
        </div>

        {/* Card (misma estructura que SuccessPage) */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden mb-6">
          <div className={`px-6 py-4 ${isApproved ? "bg-gradient-to-r from-green-500 to-green-700" : "bg-gradient-to-r from-yellow-500 to-yellow-700"}`}>
            <h2 className="text-lg font-semibold text-white">Detalles del Pago</h2>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Estado:</span>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${isApproved ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                <span className={`w-2 h-2 ${isApproved ? "bg-green-500" : "bg-yellow-500"} rounded-full mr-2`}></span>
                {String(displayStatus)}
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">ID de Pago:</span>
              <span className="text-sm font-mono text-gray-900 bg-gray-50 px-2 py-1 rounded">{paymentId ?? "No disponible"}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">ID de Cobro:</span>
              <span className="text-sm font-mono text-gray-900 bg-gray-50 px-2 py-1 rounded">{collectionId ?? "No disponible"}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Tipo de pago:</span>
              <span className="text-sm text-gray-900">{displayPaymentType ?? "No disponible"}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">ID de Orden / Comercio:</span>
              <span className="text-sm font-mono text-gray-900 bg-gray-50 px-2 py-1 rounded">{merchantOrderId ?? "No disponible"}</span>
            </div>

          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to={mesaParam ? `/?mesa=${encodeURIComponent(mesaParam)}` : "/"}
            className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl text-center"
          >
            Volver al menú
          </Link>
       </div>

        <div className="text-center mt-8">
          <p className="text-xs text-gray-500">El estado puede actualizarse automáticamente. Si pasa mucho tiempo, contacta soporte.</p>
        </div>
      </div>
    </div>
  );
}

export default App;