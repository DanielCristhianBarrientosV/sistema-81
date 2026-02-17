"use client";
import { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";

export default function PanelAdmin() {
  const [productos, setProductos] = useState([]);
  
  // Formulario
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [cargando, setCargando] = useState(false);

  const cargarProductos = () => {
    fetch("http://127.0.0.1:8000/productos/")
      .then((res) => res.json())
      .then((data) => setProductos(data));
  };

  useEffect(() => { cargarProductos(); }, []);

  const manejarEnvio = async (e: any) => {
    e.preventDefault();
    if (!archivo) { alert("¡Falta la foto!"); return; }
    
    setCargando(true);

    try {
      // 1. Subir Foto
      const formData = new FormData();
      formData.append("file", archivo);
      const resImg = await fetch("http://127.0.0.1:8000/upload/", { method: "POST", body: formData });
      const dataImg = await resImg.json();

      // 2. Crear Producto
      const nuevo = {
        nombre, descripcion, precio: parseFloat(precio), stock: parseInt(stock), imagen_url: dataImg.url
      };

      await fetch("http://127.0.0.1:8000/productos/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevo),
      });

      alert("✅ Producto Guardado");
      setNombre(""); setDescripcion(""); setPrecio(""); setStock(""); setArchivo(null);
      cargarProductos();
    } catch (error) {
      alert("❌ Error al guardar");
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <main className="container mx-auto p-4 flex flex-col md:flex-row gap-8 mt-6">
        
        {/* --- FORMULARIO DE CARGA (Móvil: Arriba, Laptop: Izquierda) --- */}
        <section className="bg-white p-6 rounded-xl shadow-lg w-full md:w-1/3 h-fit border border-indigo-100">
          <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            ⚙️ Agregar Producto
          </h2>
          
          <form onSubmit={manejarEnvio} className="space-y-4">
            <input 
              placeholder="Nombre del producto"
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-black"
              value={nombre} onChange={(e) => setNombre(e.target.value)} required
            />
            <textarea 
              placeholder="Descripción"
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-black"
              value={descripcion} onChange={(e) => setDescripcion(e.target.value)} required
            />
            <div className="flex gap-2">
              <input type="number" placeholder="Precio ($)" className="w-1/2 border p-3 rounded-lg text-black"
                value={precio} onChange={(e) => setPrecio(e.target.value)} required />
              <input type="number" placeholder="Stock" className="w-1/2 border p-3 rounded-lg text-black"
                value={stock} onChange={(e) => setStock(e.target.value)} required />
            </div>

            {/* INPUT DE CÁMARA MEJORADO */}
            <div className="border-2 border-dashed border-gray-300 p-4 rounded-lg text-center cursor-pointer hover:bg-gray-50 transition">
              <label className="cursor-pointer block">
                <span className="text-indigo-600 font-semibold block mb-1">
                  📸 Subir Foto o Tomar Foto
                </span>
                <span className="text-xs text-gray-500">Click para abrir cámara o galería</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  capture="environment" // ESTO ABRE LA CÁMARA TRASERA EN CELULARES
                  className="hidden"
                  onChange={(e) => setArchivo(e.target.files ? e.target.files[0] : null)}
                />
              </label>
              {archivo && <p className="text-sm text-green-600 mt-2">✅ {archivo.name}</p>}
            </div>

            <button 
              disabled={cargando}
              type="submit"
              className={`w-full py-3 rounded-lg font-bold text-white transition ${cargando ? 'bg-gray-400' : 'bg-indigo-600 hover:bg-indigo-700'}`}
            >
              {cargando ? "Guardando..." : "Guardar en Inventario"}
            </button>
          </form>
        </section>

        {/* --- TABLA DE GESTIÓN (Móvil: Abajo, Laptop: Derecha) --- */}
        <section className="flex-1 overflow-x-auto">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">📦 Inventario Actual</h2>
          <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-slate-600 uppercase text-xs">
                <tr>
                  <th className="p-4">Producto</th>
                  <th className="p-4">Precio</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {productos.map((prod: any) => (
                  <tr key={prod.id} className="hover:bg-slate-50 text-black">
                    <td className="p-4 font-medium flex items-center gap-3">
                      {prod.imagen_url && (
                        <img src={prod.imagen_url} className="w-10 h-10 rounded object-cover border" />
                      )}
                      {prod.nombre}
                    </td>
                    <td className="p-4 text-green-600 font-bold">${prod.precio}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${prod.stock < 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {prod.stock} un.
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button 
  onClick={async () => {
    // 1. Pedir nuevos datos (Simple por ahora)
    const nuevoPrecio = prompt("Nuevo Precio:", prod.precio);
    const nuevoStock = prompt("Nuevo Stock:", prod.stock);

    // Si el usuario cancela, no hacemos nada
    if (nuevoPrecio === null || nuevoStock === null) return;

    // 2. Enviar cambios al Backend
    await fetch(`http://127.0.0.1:8000/productos/${prod.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        precio: parseFloat(nuevoPrecio),
        stock: parseInt(nuevoStock)
      })
    });

    // 3. Recargar la tabla
    alert("Producto Actualizado");
    cargarProductos();
  }}
  className="text-blue-600 hover:text-blue-800 text-sm font-semibold"
>
  Editar
</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </div>
  );
}