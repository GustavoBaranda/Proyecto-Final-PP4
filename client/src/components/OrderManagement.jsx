import { useState, useEffect } from "react"
import { Clock, CheckCircle, XCircle, Eye, DollarSign, User, MapPin } from "lucide-react"
import API_BASE from "../config/api"

export function OrderManagement() {
  const [orders, setOrders] = useState([])
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [filterStatus, setFilterStatus] = useState("all")

  // Mapeo de estados del backend a los usados en el frontend
  const estadoMap = {
    PENDIENTE: "pending",
    EN_PREPARACION: "preparing",
    LISTO: "ready",
    ENTREGADO: "completed",
    PAGADO: "paid",
    CANCELADO: "cancelled",
  }

  const estadoBackendMap = {
    pending: "PENDIENTE",
    preparing: "EN_PREPARACION",
    ready: "LISTO",
    completed: "ENTREGADO",
    paid: "PAGADO",
    cancelled: "CANCELADO",
  }

  // Función para transformar el pedido del backend al formato del frontend
  function transformarPedido(pedido) {
    return {
      id: pedido.id,
      tableNumber: pedido.mesa?.numero ?? pedido.idMesa,
      customerName: pedido.nombre,
      items: pedido.detalles.map((det) => ({
        name: det.productos[0]?.producto?.nombre ?? "Producto",
        quantity: det.cantidad,
        precio: det.productos[0]?.producto?.precio ?? 0,
      })),
      total: pedido.detalles.reduce((acc, det) => acc + Number(det.subtotal), 0),
      status: estadoMap[pedido.estado] || "pending",
      timestamp: pedido.fechaHora,
      notes: "", // Puedes mapear notas si las tienes en el backend
    }
  }

  useEffect(() => {
    const cargarPedidos = () => {
      const url = `${API_BASE}/api/payments/create-order-db?t=${Date.now()}`;
      console.log('Refrescando pedidos:', new Date().toISOString());
      fetch(url, { cache: 'no-store' })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && Array.isArray(data.pedidos)) {
            const pedidosTransformados = data.pedidos.map(transformarPedido);
            setOrders(pedidosTransformados);
          }
        })
        .catch((err) => {
          console.error("Error al cargar pedidos:", err);
        });
    };

    cargarPedidos();
    const intervalId = setInterval(cargarPedidos, 30000);
    return () => clearInterval(intervalId);
  }, [])

  const statusColors = {
    pending: "bg-yellow-100 text-yellow-800",
    preparing: "bg-blue-100 text-blue-800",
    ready: "bg-green-100 text-green-800",
    completed: "bg-gray-100 text-gray-800",
    paid: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-red-100 text-red-800",
  }

  const statusLabels = {
    pending: "Pendiente",
    preparing: "Preparando",
    ready: "Listo",
    completed: "Entregado",
    paid: "Pagado",
    cancelled: "Cancelado",
  }

  const statusIcons = {
    pending: Clock,
    preparing: Clock,
    ready: CheckCircle,
    completed: CheckCircle,
    paid: CheckCircle,
    cancelled: XCircle,
  }

  // Cambia esta función:
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const estadoBackend = estadoBackendMap[newStatus] || "PENDIENTE";
      const res = await fetch(`${API_BASE}/api/payments/create-order-db/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: estadoBackend }),
      });

      const data = await res.json();
      if (!res.ok) {
        console.error("Respuesta del servidor:", data);
        alert(
          data.errors && data.errors.length
            ? data.errors.join("\n")
            : "No se pudo actualizar el estado del pedido."
        );
        throw new Error("Error al actualizar el estado");
      }

      setOrders(orders.map((order) =>
        order.id === orderId ? { ...order, status: newStatus } : order
      ));
    } catch (err) {
      console.error("Error al actualizar el estado del pedido:", err);
    }
  }

  const filteredOrders = filterStatus === "all" ? orders : orders.filter((order) => order.status === filterStatus)

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getNextStatus = (currentStatus) => {
    const statusFlow = {
      pending: "preparing",
      preparing: "ready",
      ready: "completed",
    }
    return statusFlow[currentStatus]
  }

  const getNextStatusLabel = (currentStatus) => {
    const nextStatus = getNextStatus(currentStatus)
    return nextStatus ? statusLabels[nextStatus] : null
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Gestión de Pedidos</h2>

        {/* Filtros */}
        <div className="flex space-x-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="all">Todos los pedidos</option>
            <option value="pending">Pendientes</option>
            <option value="preparing">Preparando</option>
            <option value="ready">Listos</option>
            <option value="completed">Completados</option>
          </select>
        </div>
      </div>

      {/* Lista de pedidos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
        {filteredOrders.map((order) => {
          const StatusIcon = statusIcons[order.status]
          return (
            <div key={order.id} className="bg-white rounded-xl shadow-md border border-gray-100 p-6 min-h-[370px] flex flex-col justify-between transition-shadow hover:shadow-lg">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Pedido #{order.id}</h3>
                  <div className="flex items-center text-sm text-gray-600 mt-1">
                    <MapPin className="w-4 h-4 mr-1" />
                    Mesa {order.tableNumber}
                  </div>
                </div>
                <span
                  className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${statusColors[order.status]}`}
                >
                  <StatusIcon className="w-3 h-3 mr-1" />
                  {statusLabels[order.status]}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <User className="w-4 h-4 mr-2" />
                  {order.customerName}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="w-4 h-4 mr-2" />
                  {formatTime(order.timestamp)}
                </div>
                <div className="flex items-center text-sm font-semibold text-gray-900">
                  <DollarSign className="w-4 h-4 mr-2" />${order.total.toFixed(2)}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 mb-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Artículos:</h4>
                <div className="space-y-1">
                  {order.items.slice(0, 2).map((item, index) => (
                    <div key={index} className="flex justify-between text-sm text-gray-600">
                      <span>
                        {item.quantity}x {item.name}
                      </span>
                      <span>${(item.precio * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  {order.items.length > 2 && (
                    <div className="text-sm text-gray-500">+{order.items.length - 2} artículos más</div>
                  )}
                </div>
              </div>

              {order.notes && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                  <p className="text-sm text-yellow-800">
                    <strong>Notas:</strong> {order.notes}
                  </p>
                </div>
              )}

              <div className="flex space-x-2 mt-auto">
                <button
                  onClick={() => setSelectedOrder(order)}
                  className="flex-1 flex items-center justify-center px-2 py-1.5 text-sm border border-gray-200 text-gray-700 rounded-xl hover:bg-orange-50 hover:border-orange-300 transition-all duration-200 shadow-sm"
                >
                  <Eye className="w-4 h-4 mr-1" />
                  Ver Detalles
                </button>

                {getNextStatus(order.status) && (
                  <button
                    onClick={() => updateOrderStatus(order.id, getNextStatus(order.status))}
                    className="flex-1 px-2 py-1.5 text-sm bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-all duration-200 shadow-sm font-semibold"
                  >
                    {getNextStatusLabel(order.status)}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Modal de detalles del pedido */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">Pedido #{selectedOrder.id}</h3>
                <p className="text-gray-600">
                  Mesa {selectedOrder.tableNumber} - {selectedOrder.customerName}
                </p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-3">Detalles del Pedido</h4>
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  {selectedOrder.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <div>
                        <span className="font-medium">{item.name}</span>
                        <span className="text-gray-600 ml-2">x{item.quantity}</span>
                      </div>
                      <span className="font-semibold">${(item.precio * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
                    <span className="text-lg font-semibold">Total:</span>
                    <span className="text-lg font-bold text-orange-600">${selectedOrder.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {selectedOrder.notes && (
                <div>
                  <h4 className="text-lg font-medium text-gray-900 mb-2">Notas Especiales</h4>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <p className="text-yellow-800">{selectedOrder.notes}</p>
                  </div>
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cerrar
                </button>
                {getNextStatus(selectedOrder.status) && (
                  <button
                    onClick={() => {
                      updateOrderStatus(selectedOrder.id, getNextStatus(selectedOrder.status))
                      setSelectedOrder(null)
                    }}
                    className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-colors"
                  >
                    Marcar como {getNextStatusLabel(selectedOrder.status)}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
