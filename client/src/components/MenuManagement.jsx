import { useState, useEffect, useRef } from "react";
import { Plus, Edit, Trash2 } from "lucide-react";
import API_BASE from "../config/api";

const estadoColors = {
  Disponible: "bg-green-100 text-green-800",
  Agotado: "bg-red-100 text-red-800",
  Proximamente: "bg-yellow-100 text-yellow-800",
};

export function MenuManagement() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    precio: "",
    categoria: "",
    estado: "Disponible",
    imagenUrl: "",
  });

  // modal de la aplicación para mensajes (reemplaza los alert)
  const [appModal, setAppModal] = useState({
    open: false,
    title: "",
    message: "",
    type: "info", // info | error | success
  });

  // toast simple para éxitos (igual que en TableManagement)
  const [toast, setToast] = useState(null) // { message, type }
  const showToast = (message, type = "success", ms = 2500) => {
    setToast({ message, type })
    setTimeout(() => setToast(null), ms)
  }
  
  // timers para auto-close y spinner después del modal
  const modalTimerRef = useRef(null);
  const spinnerTimerRef = useRef(null);
  // flag para indicar que se debe mostrar spinner DESPUÉS de que el usuario cierre el appModal
  const spinnerAfterRef = useRef(false);

  // limpiar timers al desmontar
  useEffect(() => {
    return () => {
      if (modalTimerRef.current) clearTimeout(modalTimerRef.current);
      if (spinnerTimerRef.current) clearTimeout(spinnerTimerRef.current);
    };
  }, []);

  // modal de confirmación para eliminar
  const [deleteConfirm, setDeleteConfirm] = useState({
    open: false,
    id: null,
    nombre: "",
  });

  const showAppModal = (message, title = "Aviso", type = "info") => {
    // limpiar timers previos
    if (modalTimerRef.current) { clearTimeout(modalTimerRef.current); modalTimerRef.current = null; }
    if (spinnerTimerRef.current) { clearTimeout(spinnerTimerRef.current); spinnerTimerRef.current = null; }

    // indicar si, al cerrar el modal, debe aparecer el spinner (éxito / error)
    spinnerAfterRef.current = (type === "success" || type === "error");

    setAppModal({ open: true, title, message, type });
    // NO cerramos automáticamente: el usuario debe pulsar "Cerrar".
  };

  const closeAppModal = () => {
    if (modalTimerRef.current) { clearTimeout(modalTimerRef.current); modalTimerRef.current = null; }
    if (spinnerTimerRef.current) { clearTimeout(spinnerTimerRef.current); spinnerTimerRef.current = null; }
    setAppModal((s) => ({ ...s, open: false }));

    // si la última llamada pidió spinner después del cierre, mostrar spinner 2s
    if (spinnerAfterRef.current) {
      setLoading(true);
      spinnerTimerRef.current = setTimeout(() => {
        setLoading(false);
        spinnerAfterRef.current = false;
        spinnerTimerRef.current = null;
      }, 2000);
    }
  };
  
  const openDeleteConfirm = (id, nombre = "") => setDeleteConfirm({ open: true, id, nombre });
  const closeDeleteConfirm = () => setDeleteConfirm({ open: false, id: null, nombre: "" });

  const performDelete = async (id) => {
    closeDeleteConfirm();
    setLoading(true);
    setError(null);
    const start = Date.now();
    try {
      const url = `${API_BASE}/api/products/${id}`;
      const token = localStorage.getItem("token");
      if (!token) {
        showAppModal("No autorizado: inicia sesión primero.", "No autorizado", "error");
        return;
      }
      const res = await fetch(url, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      const text = await res.text();
      let data;
      try { data = JSON.parse(text); } catch { data = text; }
      if (!res.ok) {
        const bodyMsg = typeof data === "object" ? (data.message || JSON.stringify(data)) : data;
        throw new Error(`Error al eliminar: ${res.status} ${res.statusText} - ${bodyMsg}`);
      }
      setMenuItems((prev) => sortById(prev.filter((item) => String(item.id) !== String(id))));
      // usar toast para indicar éxito
      showToast("Producto eliminado correctamente.", "success");
    } catch (err) {
      console.error("DELETE /api/products fallo:", err);
      setError(err.message || "Error desconocido al eliminar");
      showAppModal(err.message || "Error al eliminar el producto", "Error", "error");
    } finally {
      const elapsed = Date.now() - start;
      const minDuration = 2000;
      if (elapsed < minDuration) await new Promise((r) => setTimeout(r, minDuration - elapsed));
      if (!spinnerAfterRef.current) {
        setLoading(false);
      }
    }
  };

  // helper: ordenar por id (asc)
  const sortById = (items) => {
    return [...items].sort((a, b) => {
      const ai = Number(a?.id ?? 0);
      const bi = Number(b?.id ?? 0);
      if (Number.isNaN(ai) || Number.isNaN(bi)) {
        return String(a?.id ?? "").localeCompare(String(b?.id ?? ""));
      }
      return ai - bi;
    });
  };
  
  // hoistar loadProducts para poder llamarla también desde handleSubmit
  const loadProducts = async (signal) => {
    setLoading(true);
    setError(null);
    const start = Date.now();
    try {
      const url = `${API_BASE}/api/products`;
      const token = localStorage.getItem("token");
      console.log("token localStorage:", token);
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(url, { signal, headers });

      // leer el body aunque sea error para ver el mensaje del backend
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }

      if (!res.ok) {
        const bodyMsg =
          typeof data === "object" ? (data.message || JSON.stringify(data)) : data;
        throw new Error(`Error al cargar productos: ${res.status} ${res.statusText} - ${bodyMsg}`);
      }

      const items = Array.isArray(data) ? data : data?.data ?? [];
      setMenuItems(sortById(items));
    } catch (err) {
      if (err.name === "AbortError") {
        return;
      }
      console.error("Fetch /api/products fallo:", err);
      setError(err.message || "Error desconocido");
    } finally {
      const elapsed = Date.now() - start;
      const minDuration = 2000; 
      if (elapsed < minDuration) {
        await new Promise((r) => setTimeout(r, minDuration - elapsed));
      }
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    loadProducts(controller.signal);
    return () => controller.abort();
  }, []);

  const resetForm = () => {
    setFormData({
      nombre: "",
      descripcion: "",
      precio: "",
      categoria: "",
      estado: "Disponible",
      imagenUrl: "",
    });
    setEditingItem(null);
    setShowModal(false);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      nombre: item?.nombre ?? "",
      descripcion: item?.descripcion ?? "",
      precio: item?.precio != null ? String(item.precio) : "",
      categoria: item?.categoria ?? "",
      estado: item?.estado ?? "Disponible",
      imagenUrl: item?.imagenUrl ?? "",
    });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    // abrir modal de confirmación
    openDeleteConfirm(id);
   };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    // ocultar el modal primero para que el spinner aparezca después
    setShowModal(false);

    // dejar que React renderice la ocultación y luego comenzar la petición/mostrar spinner
    requestAnimationFrame(() => {
      (async () => {
        setLoading(true);
        setError(null);
        const start = Date.now();
        try {
          const payload = { ...formData, precio: parseFloat(formData.precio) };
          const token = localStorage.getItem("token");
          if (!token) {
            setLoading(false);
            showAppModal("No autorizado: inicia sesión primero.", "No autorizado", "error");
             return;
           }
           if (editingItem) {
              // PUT para actualizar
              const url = `${API_BASE}/api/products/${editingItem.id}`;
              console.log("token antes de enviar:", token)
              const commonHeaders = { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
              const res = await fetch(url, {
                method: "PUT",
                headers: commonHeaders,
                body: JSON.stringify(payload),
              })
              const text = await res.text();
              let data;
              try { data = JSON.parse(text); } catch { data = text; }
              if (res.status === 401) {
                showAppModal("La sesión puede haber expirado. Vuelve a iniciar sesión.", "No autorizado", "error");
                localStorage.removeItem("token");
                throw new Error("Unauthorized");
              }
              if (!res.ok) {
                const bodyMsg = typeof data === "object" ? (data.message || JSON.stringify(data)) : data;
                throw new Error(`Error al actualizar: ${res.status} ${res.statusText} - ${bodyMsg}`);
              }
              const updated = (data && typeof data === "object" && (data.data || data)) || { ...editingItem, ...payload };
              if (updated && updated.id == null) updated.id = editingItem.id;
              console.log("PUT /api/products respuesta (updated):", updated);
              setMenuItems((prev) => sortById(prev.map((it) => (String(it.id) === String(editingItem.id) ? updated : it))));
              await loadProducts();
              showToast("Producto actualizado correctamente.", "success");
            } else {
              // POST para crear
              const url = `${API_BASE}/api/products`;
              const res = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify(payload),
              });
              const text = await res.text();
              let data;
              try { data = JSON.parse(text); } catch { data = text; }
              if (res.status === 401) {
                showAppModal("La sesión puede haber expirado. Vuelve a iniciar sesión.", "No autorizado", "error");
                localStorage.removeItem("token");
                throw new Error("Unauthorized");
              }
              if (!res.ok) {
                const bodyMsg = typeof data === "object" ? (data.message || JSON.stringify(data)) : data;
                throw new Error(`Error al crear: ${res.status} ${res.statusText} - ${bodyMsg}`);
              }
              const created = (data && typeof data === "object" && (data.data || data)) || { id: Date.now(), ...payload };
              setMenuItems((prev) => sortById([...prev, created]));
              await loadProducts();
              showToast("Producto creado correctamente.", "success");
            }
            resetForm();
          } catch (err) {
            console.error("POST/PUT /api/products fallo:", err);
            setError(err.message || "Error desconocido al guardar");
            showAppModal(err.message || "Error al guardar el producto", "Error", "error");
          } finally {
            const elapsed = Date.now() - start;
            const minDuration = 2000; // <-- spinner mínimo 2 segundos
            if (elapsed < minDuration) {
              await new Promise((r) => setTimeout(r, minDuration - elapsed));
            }
            setLoading(false);
          }
      })();
    });
  };


  
  return (
    <div className="max-w-6xl mx-auto relative">
      {/* Modal app para mensajes */}
      {appModal.open && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-lg w-full p-6">
            <h4 className="text-lg font-semibold mb-2">{appModal.title}</h4>
            <p className="text-sm text-gray-700 mb-4">{appModal.message}</p>
            <div className="flex justify-end">
              <button
                onClick={closeAppModal}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div
          className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4"
          role="status"
          aria-live="polite"
          aria-label="Cargando"
        >
        <div className="flex items-center space-x-4">
            <span className="h-8 w-8 bg-orange-600 rounded-full animate-pulse" style={{ animationDelay: "0ms" }} />
            <span className="h-8 w-8 bg-orange-600 rounded-full animate-pulse" style={{ animationDelay: "150ms" }} />
            <span className="h-8 w-8 bg-orange-600 rounded-full animate-pulse" style={{ animationDelay: "300ms" }} />
          </div>
        </div>
      )}

      {/* Toast simple (éxitos / mensajes breves) */}
      {toast && (
        <div className={`fixed right-4 top-4 z-60 p-3 rounded-lg text-white ${toast.type === "success" ? "bg-green-600" : "bg-red-600"}`}>
          {toast.message}
        </div>
      )}
      
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Gestión de Menú</h2>
        <button
          onClick={() => setShowModal(true)}
          disabled={loading}
          className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-xl flex items-center space-x-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-5 h-5" />
          <span>Nuevo Menú</span>
        </button>
      </div>

      {/* Tabla de productos */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  #
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nombre
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Descripción
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Precio
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoría
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Imagen
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {Array.isArray(menuItems) &&
                menuItems.map((item, idx) => {
                  const nombre = item?.nombre ?? "";
                  const descripcion = item?.descripcion ?? "";
                  const categoria = item?.categoria ?? "";
                  const estado = item?.estado ?? "Disponible";
                  const imagenUrl = item?.imagenUrl ?? "";
                  const id = item?.id ?? idx;
                  const precioRaw = item?.precio;
                  const precioNumber = typeof precioRaw === "number" ? precioRaw : parseFloat(precioRaw);
                  const precioDisplay = Number.isFinite(precioNumber) ? `$${precioNumber.toFixed(2)}` : "-";

                  return (
                    <tr key={`${id}-${idx}`} className="hover:bg-gray-50">
                       <td className="px-4 py-4 whitespace-nowrap text-center">
                         <div className="flex items-center justify-center">
                           <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                             <span className="text-orange-600 font-semibold">{idx + 1}</span>
                           </div>
                         </div>
                       </td>
                       <td className="px-4 py-4 whitespace-nowrap text-start">
                         {nombre.length > 20 ? nombre.slice(0, 20) + "..." : nombre}
                       </td>
                       <td className="px-4 py-4 whitespace-nowrap text-start">
                         {descripcion.length > 20 ? descripcion.slice(0, 20) + "..." : descripcion}
                       </td>
                       <td className="px-4 py-4 whitespace-nowrap text-end">{precioDisplay}</td>
                       <td className="px-4 py-4 whitespace-nowrap text-start">{categoria}</td>
                       <td className="px-4 py-4 whitespace-nowrap text-center">
                         <span
                           className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${estadoColors[estado] ?? ""}`}
                         >
                           {estado}
                         </span>
                       </td>
                       <td className="px-4 py-4 whitespace-nowrap text-center">
                         {imagenUrl ? (
                           <img src={imagenUrl} alt={nombre} className="w-12 h-12 object-cover rounded" />
                         ) : (
                           <span className="text-gray-400 text-xs">Sin imagen</span>
                         )}
                       </td>
                       <td className="px-4 py-4 whitespace-nowrap text-center text-sm font-medium space-x-2">
                         <button
                          onClick={() => handleEdit(item)}
                          disabled={loading}
                          className="text-blue-600 hover:text-blue-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(id)}
                          disabled={loading}
                          className="text-red-600 hover:text-red-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                       </td>
                     </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal para crear/editar producto */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingItem ? "Editar Producto" : "Nuevo Producto"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  value={formData.nombre}
                  onChange={(e) =>
                    setFormData({ ...formData, nombre: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción
                </label>
                <input
                  type="text"
                  value={formData.descripcion}
                  onChange={(e) =>
                    setFormData({ ...formData, descripcion: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Precio
                </label>
                <input
                  type="number"
                  value={formData.precio}
                  onChange={(e) =>
                    setFormData({ ...formData, precio: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                  min={0}
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Categoría
                </label>
                <input
                  type="text"
                  value={formData.categoria}
                  onChange={(e) =>
                    setFormData({ ...formData, categoria: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estado
                </label>
                <select
                  value={formData.estado}
                  onChange={(e) =>
                    setFormData({ ...formData, estado: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="Disponible">Disponible</option>
                  <option value="Agotado">Agotado</option>
                  <option value="Proximamente">Próximamente</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Imagen (URL)
                </label>
                <input
                  type="text"
                  value={formData.imagenUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, imagenUrl: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="https://ejemplo.com/imagenUrln.jpg"
                />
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
                  {editingItem ? "Actualizar" : "Crear"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmación para eliminar */}
      {deleteConfirm.open && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
            <h4 className="text-lg font-semibold mb-2">Confirmar eliminación</h4>
            <p className="text-sm text-gray-700 mb-4">¿Estás seguro de que quieres eliminar este producto?</p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={closeDeleteConfirm}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={() => performDelete(deleteConfirm.id)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}