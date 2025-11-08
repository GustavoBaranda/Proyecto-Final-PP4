import { useEffect, useState, useRef } from "react"
import { Plus, Edit, Trash2, Mail, User as UserIcon, ShieldCheck } from "lucide-react"
import API_BASE from "../config/api"

const emptyForm = { email: "", name: "", password: "", role: "USER" }

export function UserManagement() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [toast, setToast] = useState(null)
  const abortRef = useRef(null)

  const showToast = (message, type = "success", ms = 2500) => {
    setToast({ message, type })
    setTimeout(() => setToast(null), ms)
  }

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token")
    return token ? { Authorization: `Bearer ${token}` } : {}
  }

  const fetchUsers = async (signal) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE}/api/users`, {
        signal,
        headers: getAuthHeaders(),
      })
      const data = await res.json()
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) throw new Error("Sesión inválida.")
        throw new Error(data.errors?.join("\n") ?? "Error al cargar usuarios")
      }
      const list = Array.isArray(data) ? data : data.users ?? data.data ?? []
      setUsers(list)
    } catch (err) {
      if (err.name === "AbortError") return
      console.error("GET /api/users falló:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    abortRef.current = controller
    fetchUsers(controller.signal)
    return () => controller.abort()
  }, [])

  const openCreateModal = () => {
    setEditingUser(null)
    setFormData(emptyForm)
    setShowModal(true)
  }

  const openEditModal = (user) => {
    setEditingUser(user)
    setFormData({
      email: user.email ?? "",
      name: user.name ?? "",
      password: "",
      role: user.role ?? "USER",
    })
    setShowModal(true)
  }

  const resetForm = () => {
    setFormData(emptyForm)
    setEditingUser(null)
    setShowModal(false)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setShowModal(false)
    setLoading(true)
    setError(null)
    try {
      const url = editingUser
        ? `${API_BASE}/api/users/${editingUser.id}`
        : `${API_BASE}/api/users`
      const method = editingUser ? "PUT" : "POST"
      const payload = {
        email: formData.email,
        name: formData.name,
        role: formData.role,
      }
      if (!editingUser || formData.password.trim()) payload.password = formData.password
      if (!payload.password) throw new Error("La contraseña es obligatoria al crear.")

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.errors?.join("\n") ?? "Error al guardar usuario")
      await fetchUsers()
      showToast(editingUser ? "Usuario actualizado" : "Usuario creado", "success")
      resetForm()
    } catch (err) {
      console.error("POST/PUT /api/users falló:", err)
      setError(err.message)
      showToast(err.message, "error")
    } finally {
      setLoading(false)
    }
  }

  const promptDelete = (user) => {
    setDeleteTarget(user)
    setShowDeleteModal(true)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return setShowDeleteModal(false)
    setShowDeleteModal(false)
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE}/api/users/${deleteTarget.id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.errors?.join("\n") ?? "Error al eliminar usuario")
      await fetchUsers()
      showToast(`Usuario ${deleteTarget.email} eliminado`, "success")
    } catch (err) {
      console.error("DELETE /api/users falló:", err)
      setError(err.message)
      showToast(err.message, "error")
    } finally {
      setLoading(false)
      setDeleteTarget(null)
    }
  }

  const cancelDelete = () => {
    setShowDeleteModal(false)
    setDeleteTarget(null)
  }

  return (
    <div className="">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Gestión de Usuarios</h2>
        <button
          onClick={openCreateModal}
          className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-xl flex items-center space-x-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Nuevo Usuario</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mt-6">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <ShieldCheck className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="font-medium">{user.id}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <Mail className="w-4 h-4 text-gray-400 mr-2" />
                      <span>{user.email}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <UserIcon className="w-4 h-4 text-gray-400 mr-2" />
                      <span>{user.name ?? "—"}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      user.role === "ADMIN"
                        ? "bg-orange-100 text-orange-700"
                        : "bg-gray-100 text-gray-700"
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2 text-sm">
                      <button
                        onClick={() => openEditModal(user)}
                        className="text-blue-600 hover:text-blue-900 transition-colors inline-flex items-center"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => promptDelete(user)}
                        className="text-red-600 hover:text-red-900 transition-colors inline-flex items-center"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-gray-500">Sin usuarios registrados.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingUser ? "Editar Usuario" : "Nuevo Usuario"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contraseña {editingUser && <span className="text-gray-400">(solo si querés cambiarla)</span>}
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required={!editingUser}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="USER">Usuario</option>
                  <option value="ADMIN">Administrador</option>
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
                  {editingUser ? "Actualizar" : "Crear"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && deleteTarget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Eliminar Usuario</h3>
            <p className="text-sm text-gray-600 mb-4">
              ¿Seguro que querés eliminar <strong>{deleteTarget.email}</strong>? Esta acción es irreversible.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={cancelDelete} className="px-4 py-2 bg-gray-200 rounded-lg">Cancelar</button>
              <button onClick={confirmDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg">Eliminar</button>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30" role="status" aria-live="polite">
          <div className="flex items-center space-x-4">
            <span className="h-8 w-8 bg-orange-600 rounded-full animate-pulse" style={{ animationDelay: "0ms" }} />
            <span className="h-8 w-8 bg-orange-600 rounded-full animate-pulse" style={{ animationDelay: "150ms" }} />
            <span className="h-8 w-8 bg-orange-600 rounded-full animate-pulse" style={{ animationDelay: "300ms" }} />
          </div>
        </div>
      )}

      {toast && (
        <div className={`fixed right-4 top-4 z-60 px-4 py-3 rounded-lg text-white shadow-lg ${toast.type === "success" ? "bg-green-600" : "bg-red-600"}`}>
          {toast.message}
        </div>
      )}

      {error && (
        <div className="mt-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-100">
          {error}
        </div>
      )}
    </div>
  )
}