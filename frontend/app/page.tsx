"use client";
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";

export default function CatalogoCliente() {
  const [productos, setProductos] = useState([]);
  
  // Estados para el proceso de compra
  const [productoSeleccionado, setProductoSeleccionado] = useState<any>(null);
  const [cantidadCompra, setCantidadCompra] = useState(1);

  const cargarProductos = () => {
    fetch("http://127.0.0.1:8000/productos/")
      .then((res) => res.json())
      .then((data) => setProductos(data));
  };

  useEffect(() => { cargarProductos(); }, []);

  // Función para procesar la compra
  const confirmarCompra = async () => {
    if (!productoSeleccionado) return;

    try {
      const res = await fetch("http://127.0.0.1:8000/ventas/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          producto_id: productoSeleccionado.id,
          cantidad: parseInt(cantidadCompra.toString())
        }),
      });

      if (res.ok) {
        alert(`✅ ¡Compra exitosa! Disfruta tu ${productoSeleccionado.nombre}`);
        setProductoSeleccionado(null); // Cerrar modal
        cargarProductos(); // Recargar stock actualizado
      } else {
        const errorData = await res.json();
        alert(`❌ Error: ${errorData.detail}`);
      }
    } catch (error) {
      alert("Error de conexión");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="container mx-auto p-4 md:p-8">
        <header className="text-center mb-10">
          <h1 className="text-3xl md:text-5xl font-extrabold text-slate-800">
            Nuestro Catálogo
          </h1>
          <p className="text-gray-500 mt-2 text-lg">Envios a todo el país 🇧🇴</p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {productos.map((producto: any) => (
            <div key={producto.id} className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group">
              <div className="relative h-64 bg-gray-100 overflow-hidden">
                {producto.imagen_url ? (
                  <img src={producto.imagen_url} alt={producto.nombre} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">Sin Foto</div>
                )}
                <div className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-bold shadow ${producto.stock > 0 ? 'bg-white/90 text-gray-700' : 'bg-red-500 text-white'}`}>
                  {producto.stock > 0 ? `Stock: ${producto.stock}` : 'AGOTADO'}
                </div>
              </div>

              <div className="p-5">
                <h2 className="text-xl font-bold text-slate-900 mb-1">{producto.nombre}</h2>
                <p className="text-gray-500 text-sm line-clamp-2 mb-4">{producto.descripcion}</p>
                
                <div className="flex justify-between items-center border-t pt-4">
                  <span className="text-2xl font-bold text-indigo-600">${producto.precio}</span>
                  <button 
                    disabled={producto.stock === 0}
                    onClick={() => { setProductoSeleccionado(producto); setCantidadCompra(1); }}
                    className={`px-4 py-2 rounded-lg text-sm transition ${producto.stock > 0 ? 'bg-slate-900 text-white hover:bg-slate-700' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                  >
                    {producto.stock > 0 ? 'Comprar' : 'Sin Stock'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* --- MODAL DE CONFIRMACIÓN DE COMPRA --- */}
      {productoSeleccionado && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-2xl shadow-2xl max-w-sm w-full animate-bounce-in">
            <h3 className="text-xl font-bold mb-4">Comprar {productoSeleccionado.nombre}</h3>
            <p className="text-gray-600 mb-4">Precio unitario: ${productoSeleccionado.precio}</p>
            
            <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad:</label>
            <input 
              type="number" min="1" max={productoSeleccionado.stock}
              className="w-full border p-2 rounded mb-4 text-black text-center text-xl"
              value={cantidadCompra} onChange={(e) => setCantidadCompra(parseInt(e.target.value))}
            />
            
            <p className="text-right font-bold text-lg mb-6 text-indigo-600">
              Total: ${(productoSeleccionado.precio * (cantidadCompra || 0)).toFixed(2)}
            </p>

            <div className="flex gap-3">
              <button 
                onClick={() => setProductoSeleccionado(null)}
                className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
              >
                Cancelar
              </button>
              <button 
                onClick={confirmarCompra}
                className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-bold"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}