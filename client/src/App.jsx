import './index.css';
import { useEffect, useState } from 'react';

const productos = [
  { id: 1, nombre: 'Hamburguesa Clásica', precio: 2500 },
  { id: 2, nombre: 'Hamburguesa Doble', precio: 3200 },
  { id: 3, nombre: 'Papas Fritas', precio: 1200 },
  { id: 4, nombre: 'Cerveza Rubia', precio: 1500 },
  { id: 5, nombre: 'Cerveza Negra', precio: 1700 },
  { id: 6, nombre: 'Gaseosa', precio: 1000 },
];

export default function App() {
  const [mesa, setMesa] = useState(null);
  const [carrito, setCarrito] = useState([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mesaParam = params.get('mesa');
    if (mesaParam) {
      setMesa(mesaParam);
    }
  }, []);

  const agregarAlCarrito = (producto) => {
    setCarrito((prev) => {
      const existe = prev.find((item) => item.id === producto.id);
      if (existe) {
        return prev.map((item) =>
          item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      } else {
        return [...prev, { ...producto, cantidad: 1 }];
      }
    });
  };

  const quitarDelCarrito = (id) => {
    setCarrito((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, cantidad: item.cantidad - 1 } : item
        )
        .filter((item) => item.cantidad > 0)
    );
  };

  const total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
      <h1 className="text-3xl font-bold text-blue-600 mb-6">Bienvenido a la hamburguesería y cervecería</h1>
      {mesa ? (
        <div className="bg-green-100 p-4 rounded shadow mb-6">
          <h2 className="text-xl font-semibold text-green-700">Mesa detectada:</h2>
          <p className="text-lg">{mesa}</p>
        </div>
      ) : (
        <div className="bg-yellow-100 p-4 rounded shadow mb-6">
          <h2 className="text-xl font-semibold text-yellow-700">No se detectó número de mesa</h2>
          <p className="text-lg">Accede desde el QR de tu mesa</p>
        </div>
      )}

      <div className="w-full max-w-xl bg-white rounded shadow p-4 mb-8">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">Menú</h2>
        <ul>
          {productos.map((prod) => (
            <li key={prod.id} className="flex justify-between items-center py-2 border-b">
              <span>{prod.nombre}</span>
              <span className="font-semibold">${prod.precio}</span>
              <button
                className="ml-4 px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                onClick={() => agregarAlCarrito(prod)}
              >
                Agregar
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="w-full max-w-xl bg-white rounded shadow p-4">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">Carrito</h2>
        {carrito.length === 0 ? (
          <p className="text-gray-500">El carrito está vacío.</p>
        ) : (
          <ul>
            {carrito.map((item) => (
              <li key={item.id} className="flex justify-between items-center py-2 border-b">
                <span>{item.nombre}</span>
                <span className="font-semibold">${item.precio} x {item.cantidad}</span>
                <button
                  className="ml-4 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                  onClick={() => quitarDelCarrito(item.id)}
                >
                  Quitar
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 text-right">
          <span className="text-xl font-bold">Total: ${total}</span>
        </div>
      </div>
    </div>
  );
}
