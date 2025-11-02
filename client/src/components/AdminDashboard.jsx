import { useState } from "react"
import { LogOut, ShoppingCart, BarChart3, Settings, Table, ClipboardList, Utensils } from "lucide-react"
import { TableManagement } from "./TableManagement"
import { OrderManagement } from "./OrderManagement"
import { MenuManagement } from "./MenuManagement" // <-- Importa el componente

export function AdminDashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState("overview")

  const stats = [
    {
      title: "Mesas Activas",
      value: "12",
      icon: Table,
      color: "bg-blue-500",
    },
    {
      title: "Pedidos Pendientes",
      value: "8",
      icon: ClipboardList,
      color: "bg-orange-500",
    },
    {
      title: "Pedidos Completados",
      value: "45",
      icon: ShoppingCart,
      color: "bg-green-500",
    },
    {
      title: "Ingresos del Día",
      value: "$2,450",
      icon: BarChart3,
      color: "bg-purple-500",
    },
  ]

  const menuItems = [
    { id: "overview", label: "Resumen", icon: BarChart3 },
    { id: "tables", label: "Gestión de Mesas", icon: Table },
    { id: "orders", label: "Gestión de Pedidos", icon: ClipboardList },
    { id: "menu", label: "Gestión de Menú", icon: Utensils }, // <-- Nuevo ítem
    { id: "settings", label: "Configuración", icon: Settings },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div key={index} className="bg-white rounded-xl shadow-md border border-gray-100 p-6 min-h-[120px] flex flex-col justify-center transition-shadow hover:shadow-lg">
                  <div className="flex items-center justify-between h-full">
                    <div className="flex flex-col justify-center">
                      <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                        <div className={`${stat.color} p-3 rounded-xl shadow-sm transition-transform duration-200 hover:scale-110 flex items-center justify-center`}>
                          <stat.icon className="w-6 h-6 text-white" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 mt-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Actividad Reciente</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-700 font-medium">Mesa 5 - Pedido completado</span>
                  </div>
                  <span className="text-xs text-gray-400">Hace 2 min</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    <span className="text-sm text-gray-700 font-medium">Mesa 3 - Nuevo pedido</span>
                  </div>
                  <span className="text-xs text-gray-400">Hace 5 min</span>
                </div>
                <div className="flex items-center justify-between py-3 hover:bg-gray-50 transition-colors rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-sm text-gray-700 font-medium">Mesa 8 - Cliente sentado</span>
                  </div>
                  <span className="text-xs text-gray-400">Hace 10 min</span>
                </div>
              </div>
            </div>
          </div>
        )
      case "tables":
        return <TableManagement />
      case "orders":
        return <OrderManagement />
      case "menu":
        return <MenuManagement /> // <-- Nuevo caso
      case "settings":
        return (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuración</h3>
            <p className="text-gray-600">Panel de configuración en desarrollo...</p>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">Panel Administrativo</h1>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors rounded-lg px-3 py-2"
            >
              <LogOut className="w-5 h-5" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-64">
            <nav className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <ul className="space-y-2">
                {menuItems.map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                        activeTab === item.id ? "bg-orange-100 text-orange-700" : "text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      <item.icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1">{renderContent()}</div>
        </div>
      </div>
    </div>
  )
}
