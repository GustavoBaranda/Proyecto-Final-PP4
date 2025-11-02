import { useState, useRef, useEffect } from "react"
import QRCode from "react-qr-code"
import { Plus, Edit, Trash2, QrCode, Users, MapPin, CheckCircle, XCircle, Download } from "lucide-react"
import API_BASE from "../config/api"

export function TableManagement() {
/*   const [tables, setTables] = useState([
    { id: 1, numero: 1, capacity: 4, estado: "available", locacion: "Terraza", qrGenerated: true },
    { id: 2, numero: 2, capacity: 2, estado: "occupied", locacion: "Interior", qrGenerated: true },
    { id: 3, numero: 3, capacity: 6, estado: "reserved", locacion: "Interior", qrGenerated: true },
    { id: 4, numero: 4, capacity: 4, estado: "available", locacion: "Terraza", qrGenerated: true },
    { id: 5, numero: 5, capacity: 8, estado: "occupied", locacion: "Salón Principal", qrGenerated: true },
  ]) */

  const [tables, setTables] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [editingTable, setEditingTable] = useState(null)
  const [formData, setFormData] = useState({
    numero: "",
    capacity: "",
    locacion: "",
    estado: "HABILITADO",
  })
  const [showQRModal, setShowQRModal] = useState(false)
  const [qrTable, setQrTable] = useState(null)
  const qrRef = useRef(null)

  // modales y feedback
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null) // objeto mesa a eliminar
  const [toast, setToast] = useState(null) // { type: 'success'|'error', message }

  const estadoColors = {
    HABILITADO: "bg-green-100 text-green-800",
    OCUPADO: "bg-red-100 text-red-800",
    RESERVADO: "bg-yellow-100 text-yellow-800",
    DEFAULT: "bg-gray-100 text-gray-800",
  }

  const normalizeEstado = (raw) => {
    const v = String(raw ?? "").trim()
    const upper = v.toUpperCase()
    if (["HABILITADO", "AVAILABLE", "DISPONIBLE", "HABILITADA"].includes(upper)) return "HABILITADO"
    if (["OCUPADO", "OCCUPIED", "OCUPADA"].includes(upper)) return "OCUPADO"
    if (["RESERVADO", "RESERVADA", "RESERVED"].includes(upper)) return "RESERVADO"
    return "HABILITADO"
  }

  // función para cargar mesas — exportable dentro del componente para poder reutilizarla
  const fetchTables = async (signal = undefined) => {
    setLoading(true)
    setError(null)
    const start = Date.now()
    try {
      const url = `${API_BASE}/api/mesas`
      const token = localStorage.getItem("token")
      const headers = token ? { Authorization: `Bearer ${token}` } : {}
      const res = await fetch(url, { signal, headers })

      const text = await res.text()
      let data
      try { data = JSON.parse(text) } catch { data = text }

      if (!res.ok) {
        const bodyMsg = typeof data === "object" ? (data.message || JSON.stringify(data)) : data
        throw new Error(`Error al cargar mesas: ${res.status} ${res.statusText} - ${bodyMsg}`)
      }

      const items = Array.isArray(data) ? data : data?.data ?? []
      setTables(items)
    } catch (err) {
      if (err.name === "AbortError") return
      console.error("Fetch /api/mesas fallo:", err)
      setError(err.message || "Error desconocido")
    } finally {
      const elapsed = Date.now() - start
      const minDuration = 1000
      if (elapsed < minDuration) await new Promise((r) => setTimeout(r, minDuration - elapsed))
      setLoading(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    fetchTables(controller.signal)
    return () => controller.abort()
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()

    // cerrar modal primero para mostrar spinner después (como en MenuManagement)
    setShowModal(false)
    requestAnimationFrame(() => {
      (async () => {
        setLoading(true)
        setError(null)
        const start = Date.now()
        try {
          const payload = {
            numero: Number.parseInt(formData.numero),
            capacity: Number.parseInt(formData.capacity),
            locacion: formData.locacion,
            estado: formData.estado,
          }
          const token = localStorage.getItem("token")
          const headers = { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }

          if (editingTable) {
            // actualizar (PUT)
            const url = `${API_BASE}/api/mesas/${editingTable.id}`
            const res = await fetch(url, { method: "PUT", headers, body: JSON.stringify(payload) })
            const text = await res.text()
            let data
            try { data = JSON.parse(text) } catch { data = text }
            if (res.status === 401) {
              localStorage.removeItem("token")
              throw new Error("No autorizado")
            }
            if (!res.ok) {
              const bodyMsg = typeof data === "object" ? (data.message || JSON.stringify(data)) : data
              throw new Error(`Error al actualizar: ${res.status} ${res.statusText} - ${bodyMsg}`)
            }
            // refrescar lista desde el backend para evitar inconsistencias en la forma de la respuesta
            await fetchTables()
            resetForm()
          } else {
            // crear (POST)
            const url = `${API_BASE}/api/mesas`
            const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(payload) })
            const text = await res.text()
            let data
            try { data = JSON.parse(text) } catch { data = text }
            if (res.status === 401) {
              localStorage.removeItem("token")
              throw new Error("No autorizado")
            }
            if (!res.ok) {
              const bodyMsg = typeof data === "object" ? (data.message || JSON.stringify(data)) : data
              throw new Error(`Error al crear: ${res.status} ${res.statusText} - ${bodyMsg}`)
            }
            // refrescar la lista desde el backend (asegura que capacity y otros campos estén presentes)
            await fetchTables()
            resetForm()
          }
        } catch (err) {
          console.error("POST/PUT /api/mesas fallo:", err)
          setError(err.message || "Error desconocido al guardar")
          alert(err.message || "Error al guardar la mesa")
        } finally {
          const elapsed = Date.now() - start
          const minDuration = 1000
          if (elapsed < minDuration) await new Promise((r) => setTimeout(r, minDuration - elapsed))
          setLoading(false)
        }
      })()
    })
  }

  const handleEdit = (table) => {
    setEditingTable(table)
    setFormData({
      numero: table.numero?.toString() ?? "",
      capacity: table.capacity?.toString() ?? "",
      locacion: table.locacion ?? "",
      estado: normalizeEstado(table.estado),
    })
    setShowModal(true)
  }

  // abrir modal de confirmación
  const promptDelete = (table) => {
    setDeleteTarget(table)
    setShowDeleteModal(true)
  }

  // confirmar eliminación
  const confirmDelete = async () => {
    if (!deleteTarget) return setShowDeleteModal(false)
    setShowDeleteModal(false)
    setLoading(true)
    setError(null)
    const start = Date.now()
    try {
      const url = `${API_BASE}/api/mesas/${deleteTarget.id}`
      const token = localStorage.getItem("token")
      if (!token) throw new Error("No autorizado: inicia sesión primero.")
      const res = await fetch(url, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } })
      const text = await res.text()
      let data
      try { data = JSON.parse(text) } catch { data = text }
      if (!res.ok) {
        const bodyMsg = typeof data === "object" ? (data.message || JSON.stringify(data)) : data
        throw new Error(`Error al eliminar: ${res.status} ${res.statusText} - ${bodyMsg}`)
      }
      // refrescar desde backend para mantener forma consistente
      await fetchTables()
      showToast(`Mesa ${deleteTarget.numero} eliminada`, "success")
    } catch (err) {
      console.error("DELETE /api/mesas fallo:", err)
      setError(err.message || "Error desconocido al eliminar")
      showToast(err.message || "Error al eliminar la mesa", "error")
    } finally {
      const elapsed = Date.now() - start
      const minDuration = 800
      if (elapsed < minDuration) await new Promise((r) => setTimeout(r, minDuration - elapsed))
      setLoading(false)
      setDeleteTarget(null)
    }
  }

  const cancelDelete = () => {
    setShowDeleteModal(false)
    setDeleteTarget(null)
  }

  const resetForm = () => {
    setFormData({ numero: "", capacity: "", locacion: "", estado: "HABILITADO" })
    setEditingTable(null)
    setShowModal(false)
  }

  const handleDownloadQR = () => {
    const svg = qrRef.current?.querySelector('svg');
    if (!svg) return alert('No se encontró el QR para descargar');
    const svgData = svg.outerHTML;
    const img = new Image();
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      // Medidas para el canvas
      const qrSize = 250;
      const padding = 24;
      const spaceTop = 12;
      const spaceBottom = 12;
      const textTopHeight = 28;
      const textBottomHeight = 28;
      const canvasWidth = qrSize + padding * 2;
      const canvasHeight = padding + textTopHeight + spaceTop + qrSize + spaceBottom + textBottomHeight + padding;
      const borderRadius = 24;
      const canvas = document.createElement('canvas');
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      const ctx = canvas.getContext('2d');
      // Fondo blanco con border-radius
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(borderRadius, 0);
      ctx.lineTo(canvasWidth - borderRadius, 0);
      ctx.quadraticCurveTo(canvasWidth, 0, canvasWidth, borderRadius);
      ctx.lineTo(canvasWidth, canvasHeight - borderRadius);
      ctx.quadraticCurveTo(canvasWidth, canvasHeight, canvasWidth - borderRadius, canvasHeight);
      ctx.lineTo(borderRadius, canvasHeight);
      ctx.quadraticCurveTo(0, canvasHeight, 0, canvasHeight - borderRadius);
      ctx.lineTo(0, borderRadius);
      ctx.quadraticCurveTo(0, 0, borderRadius, 0);
      ctx.closePath();
      ctx.fillStyle = '#fafafa';
      ctx.fill();
      ctx.restore();
      // Texto superior (negro, centrado)
      ctx.font = 'bold 22px Arial';
      ctx.fillStyle = '#1a202c';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(`QR Mesa ${qrTable.numero}`, canvasWidth / 2, padding);
      // QR centrado con separación arriba
      ctx.drawImage(img, padding, padding + textTopHeight + spaceTop, qrSize, qrSize);
      // Texto inferior (naranja, centrado) con separación abajo
      ctx.font = 'bold 18px Arial';
      ctx.fillStyle = '#d97706';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const textY = padding + textTopHeight + spaceTop + qrSize + spaceBottom;
      ctx.fillText('¡Escaneá el QR ahora', canvasWidth / 2, textY);
      ctx.fillText('y hacé tu pedido!', canvasWidth / 2, textY + 22);
      // Descargar
      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `qr-mesa-${qrTable.numero}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  // helper para mostrar toast breve
  const showToast = (message, type = "success", ms = 2500) => {
    setToast({ message, type })
    setTimeout(() => setToast(null), ms)
  }

  return (
    <div className="">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Gestión de Mesas</h2>
        <button
          onClick={() => setShowModal(true)}
          className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-xl flex items-center space-x-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Nueva Mesa</span>
        </button>
      </div>

      {/* Tabla de mesas */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mesa</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Capacidad</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ubicación</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {tables.map((table, idx) => {
                const estadoKey = normalizeEstado(table.estado);
                const safeKey = table?.id != null ? `${table.id}-${table.numero}` : `table-${idx}`;
                return (
                  <tr key={safeKey} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                        <span className="text-orange-600 font-semibold">{table.numero}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <Users className="w-4 h-4 mr-2 text-gray-400" />
                      {table.capacity} personas
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                      {table.locacion}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${estadoColors[estadoKey] ?? estadoColors.DEFAULT}`}>
                      {table.estado}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => handleEdit(table)}
                      className="text-blue-600 hover:text-blue-900 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => promptDelete(table)}
                      className="text-red-600 hover:text-red-900 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setQrTable(table)
                        setShowQRModal(true)
                      }}
                      className="text-green-600 hover:text-green-900 transition-colors"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal para crear/editar mesa */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{editingTable ? "Editar Mesa" : "Nueva Mesa"}</h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Número de Mesa</label>
                <input
                  type="numero"
                  value={formData.numero}
                  onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Capacidad</label>
                <input
                  type="numero"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación</label>
                <input
                  type="text"
                  value={formData.locacion}
                  onChange={(e) => setFormData({ ...formData, locacion: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                <select
                  value={formData.estado}
                  onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="HABILITADO">Habilitado</option>
                  <option value="OCUPADO">Ocupado</option>
                  <option value="RESERVADO">Reservado</option>
                </select>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                >
                  {editingTable ? "Actualizar" : "Crear"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal para mostrar QR */}
      {showQRModal && qrTable && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-xs w-full p-6 flex flex-col items-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">QR Mesa {qrTable.numero}</h3>
            <div ref={qrRef}>
              <QRCode value={`${window.location.origin}/?mesa=${encodeURIComponent(qrTable.numero)}`} size={250} />
            </div>
            {/* <span className="mt-2 text-sm text-gray-600">{`${window.locacion.origin}/?mesa=${qrTable.numero}`}</span>
            <span className="mt-2 text-xs text-orange-600">Escanea para pedir tu orden</span> */}
            <span className="mt-3 text-sm text-gray-500">Descargue el QR y pégelo en la mesa</span>
            <div className="flex gap-2 mt-4">
              <button
                className="flex-1 w-[120px] flex justify-center items-center gap-1 px-3 py-2 bg-orange-600 text-white rounded-xl hover:bg-orange-700 text-sm"
                onClick={handleDownloadQR}
              >
                <Download className="w-4 h-4" /> Descargar
              </button>
              <button
                className="flex-1 w-[120px] flex justify-center items-center gap-1 px-3 py-2 bg-gray-300 text-gray-800 rounded-xl hover:bg-gray-400 text-sm"
                onClick={() => setShowQRModal(false)}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Overlay global de carga */}
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30" role="status" aria-live="polite" aria-label="Cargando">
          
             <div className="flex items-center space-x-4">
            <span className="h-8 w-8 bg-orange-600 rounded-full animate-pulse" style={{ animationDelay: "0ms" }} />
            <span className="h-8 w-8 bg-orange-600 rounded-full animate-pulse" style={{ animationDelay: "150ms" }} />
            <span className="h-8 w-8 bg-orange-600 rounded-full animate-pulse" style={{ animationDelay: "300ms" }} />
          </div>
        </div>
      )}

      {/* Modal de confirmación eliminar */}
      {showDeleteModal && deleteTarget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Eliminar Mesa</h3>
            <p className="text-sm text-gray-600 mb-4">¿Seguro que querés eliminar la mesa <strong>#{deleteTarget.numero}</strong> ? Esta acción no se puede deshacer.</p>
            <div className="flex justify-end gap-3">
              <button onClick={cancelDelete} className="px-4 py-2 bg-gray-200 rounded-lg">Cancelar</button>
              <button onClick={confirmDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg">Eliminar</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast simple */}
      {toast && (
        <div className={`fixed right-4 top-4 z-60 p-3 rounded-lg text-white ${toast.type === "success" ? "bg-green-600" : "bg-red-600"}`}>
          {toast.message}
        </div>
      )}
    </div>
  )
}
