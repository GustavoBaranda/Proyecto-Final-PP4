import { useEffect, useRef, useState } from "react";
import { Camera, X } from "lucide-react";
import { Html5Qrcode } from "html5-qrcode";

export function QRScanner() {
  const [showCamera, setShowCamera] = useState(false);
  const [error, setError] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const qrRef = useRef();
  const scannerRef = useRef(null);

  useEffect(() => {
    if (showCamera) {
      // Espera a que el div esté en el DOM
      const interval = setInterval(() => {
        const qrDiv = document.getElementById("qr-reader");
        if (qrDiv && !scannerRef.current) {
          scannerRef.current = new Html5Qrcode("qr-reader");
          scannerRef.current
            .start(
              { facingMode: "environment" },
              { fps: 10, qrbox: 250 },
              (decodedText) => {
                const match = decodedText.match(/[?&]mesa=(\d+)/);
                if (match) {
                  setIsRunning(false);
                  scannerRef.current
                    .stop()
                    .then(() => {
                      window.location.href = `/?mesa=${match[1]}`;
                    })
                    .catch(() => {});
                } else {
                  setError("QR inválido");
                  setIsRunning(false);
                  scannerRef.current.stop().catch(() => {});
                }
              },
              (err) => setError("No se pudo leer el QR")
            )
            .then(() => setIsRunning(true))
            .catch((err) => {
              setError("No se pudo acceder a la cámara");
            });
          clearInterval(interval);
        }
      }, 100);
      return () => clearInterval(interval);
    }
    // Limpieza al cerrar la cámara
    return () => {
      if (scannerRef.current && isRunning) {
        scannerRef.current.stop().catch(() => {});
        setIsRunning(false);
        scannerRef.current = null;
      }
    };
  }, [showCamera]);

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full mx-auto">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Camera className="w-8 h-8 text-orange-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Escanea el QR</h2>
        <p className="text-gray-600">Escanea el código QR de tu mesa para comenzar tu pedido</p>
      </div>
      <div className="space-y-4">
        {showCamera && (
          <div
            id="qr-reader"
            ref={qrRef}
            style={{ width: "100%", minHeight: "300px", borderRadius: "12px", overflow: "hidden" }}
          ></div>
        )}
        <button
          className="w-full bg-orange-600 hover:bg-orange-700 text-white font-medium py-3 px-4 rounded-xl transition-colors flex items-center justify-center space-x-2"
          onClick={() => {
            setShowCamera((prev) => !prev);
            setError(null);
          }}
        >
          {showCamera ? <X className="w-5 h-5" /> : <Camera className="w-5 h-5" />}
          <span>{showCamera ? "Cerrar Cámara" : "Abrir Cámara"}</span>
        </button>
        <p className="text-sm text-gray-500 text-center">
          Apunta la cámara hacia el código QR de tu mesa
        </p>
        {error && <p className="text-sm text-red-500 text-center">{error}</p>}
      </div>
    </div>
  );
}
