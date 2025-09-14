import { useState, useEffect } from "react"
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import { QRScanner } from "./components/QRScanner"
import { RestaurantApp } from "./components/RestaurantApp"
import { Login } from "./components/Login"
import { AdminDashboard } from "./components/AdminDashboard"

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
      </Routes>
    </Router>
  )
}

export default App
