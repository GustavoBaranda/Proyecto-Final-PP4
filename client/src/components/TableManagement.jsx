import { useState, useRef } from "react"
import QRCode from "react-qr-code"
import { Plus, Edit, Trash2, QrCode, Users, MapPin, CheckCircle, XCircle, Download } from "lucide-react"

export function TableManagement() {
  const [tables, setTables] = useState([
    { id: 1, number: 1, capacity: 4, status: "available", location: "Terraza", qrGenerated: true },
    { id: 2, number: 2, capacity: 2, status: "occupied", location: "Interior", qrGenerated: true },
    { id: 3, number: 3, capacity: 6, status: "reserved", location: "Interior", qrGenerated: true },
    { id: 4, number: 4, capacity: 4, status: "available", location: "Terraza", qrGenerated: true },
    { id: 5, number: 5, capacity: 8, status: "occupied", location: "Salón Principal", qrGenerated: true },
  ])

  const [showModal, setShowModal] = useState(false)
  const [editingTable, setEditingTable] = useState(null)
  const [formData, setFormData] = useState({
    number: "",
    capacity: "",
    location: "",
    status: "available",
  })
  const [showQRModal, setShowQRModal] = useState(false)
  const [qrTable, setQrTable] = useState(null)
  const qrRef = useRef(null)

  const statusColors = {
    available: "bg-green-100 text-green-800",
    occupied: "bg-red-100 text-red-800",
    reserved: "bg-yellow-100 text-yellow-800",
    maintenance: "bg-gray-100 text-gray-800",
  }

  const statusLabels = {
    available: "Disponible",
    occupied: "Ocupada",
    reserved: "Reservada",
    maintenance: "Mantenimiento",
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (editingTable) {
      setTables(
        tables.map((table) =>
          table.id === editingTable.id
            ? {
                ...table,
                ...formData,
                number: Number.parseInt(formData.number),
                capacity: Number.parseInt(formData.capacity),
                qrGenerated: true,
              }
            : table,
        ),
      )
    } else {
      const newTable = {
        id: Math.max(...tables.map((t) => t.id)) + 1,
        number: Number.parseInt(formData.number),
        capacity: Number.parseInt(formData.capacity),
        location: formData.location,
        status: formData.status,
        qrGenerated: true,
      }
      setTables([...tables, newTable])
    }

    resetForm()
  }

  const handleEdit = (table) => {
    setEditingTable(table)
    setFormData({
      number: table.number.toString(),
      capacity: table.capacity.toString(),
      location: table.location,
      status: table.status,
    })
    setShowModal(true)
  }

  const handleDelete = (tableId) => {
    if (confirm("¿Estás seguro de que quieres eliminar esta mesa?")) {
      setTables(tables.filter((table) => table.id !== tableId))
    }
  }

  const generateQR = (tableId) => {
    setTables(tables.map((table) => (table.id === tableId ? { ...table, qrGenerated: true } : table)))
    alert("Código QR generado exitosamente")
  }

  const resetForm = () => {
    setFormData({ number: "", capacity: "", location: "", status: "available" })
    setEditingTable(null)
    setShowModal(false)
  }

  const handleDownloadQR = () => {
    const svg = qrRef.current.querySelector('svg');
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
      ctx.fillText(`QR Mesa ${qrTable.number}`, canvasWidth / 2, padding);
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
      a.download = `qr-mesa-${qrTable.number}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="space-y-6">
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
              {tables.map((table) => (
                <tr key={table.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                        <span className="text-orange-600 font-semibold">{table.number}</span>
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
                      {table.location}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusColors[table.status]}`}>
                      {statusLabels[table.status]}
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
                      onClick={() => handleDelete(table.id)}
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
              ))}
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
                  type="number"
                  value={formData.number}
                  onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Capacidad</label>
                <input
                  type="number"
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
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="available">Disponible</option>
                  <option value="occupied">Ocupada</option>
                  <option value="reserved">Reservada</option>
                  <option value="maintenance">Mantenimiento</option>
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
            <h3 className="text-lg font-semibold text-gray-900 mb-2">QR Mesa {qrTable.number}</h3>
            <div ref={qrRef}>
              <QRCode value={`${window.location.origin}/?mesa=${qrTable.number}`} size={250} />
            </div>
            {/* <span className="mt-2 text-sm text-gray-600">{`${window.location.origin}/?mesa=${qrTable.number}`}</span>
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
    </div>
  )
}
