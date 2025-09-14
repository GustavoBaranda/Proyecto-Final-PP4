import { useState, useRef, useEffect } from "react"
import { Camera, X } from "lucide-react"
import { BrowserMultiFormatReader } from '@zxing/library'

export function QRScanner({ onScan }) {
  const [isScanning, setIsScanning] = useState(false)
  const [error, setError] = useState("")
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  const codeReader = useRef(null)

  const startScanning = async () => {
    try {
      setError("")
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } }
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.setAttribute("playsinline", true)
        videoRef.current.setAttribute("muted", true) // <-- agrega esto
        videoRef.current.muted = true
        setTimeout(() => {
          videoRef.current.play().catch(e => console.log("Error al reproducir video:", e))
        }, 100) // <-- retrasa el play para asegurar el stream
        streamRef.current = stream
        setIsScanning(true)

        codeReader.current = new BrowserMultiFormatReader()
        codeReader.current.decodeFromVideoElement(videoRef.current, (result, err) => {
          if (result) {
            onScan(result.getText())
            stopScanning()
          }
        })
      }
    } catch (err) {
      setError("No se pudo acceder a la cámara. Por favor permite el acceso y verifica que no esté siendo usada por otra app.")
      console.error("Error al acceder a la cámara:", err)
    }
  }

  const stopScanning = () => {
    if (codeReader.current) {
      codeReader.current.reset()
      codeReader.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    setIsScanning(false)
  }

  // Eliminado ingreso manual

  useEffect(() => {
    return () => {
      stopScanning()
    }
  }, [])

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full mx-auto">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Camera className="w-8 h-8 text-orange-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Escanea el QR</h2>
        <p className="text-gray-600">Escanea el código QR de tu mesa para comenzar tu pedido</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {!isScanning ? (
        <div className="space-y-4">
          <button
            onClick={startScanning}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            <Camera className="w-5 h-5" />
            <span>Abrir Cámara</span>
          </button>

          {/* Eliminado botón de ingreso manual */}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative bg-black rounded-lg overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-64 object-cover"
              style={{ background: "#000" }}
            />
            <div className="absolute inset-0 border-2 border-orange-500 rounded-lg">
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-orange-500 rounded-lg"></div>
            </div>
          </div>

          <button
            onClick={stopScanning}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            <X className="w-5 h-5" />
            <span>Cancelar</span>
          </button>

          <p className="text-sm text-gray-500 text-center">Apunta la cámara hacia el código QR de tu mesa</p>
        </div>
      )}
    </div>
  )
}
