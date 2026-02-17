import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="bg-slate-900 text-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        {/* Logo / Nombre */}
        <Link href="/" className="text-xl font-bold text-indigo-400">
          🏪 Mi Comercio
        </Link>

        {/* Enlaces */}
        <div className="flex gap-4">
          <Link 
            href="/" 
            className="hover:text-indigo-300 transition text-sm md:text-base"
          >
            Catálogo
          </Link>
          <Link 
            href="/admin" 
            className="bg-indigo-600 px-3 py-1 rounded hover:bg-indigo-500 transition text-sm md:text-base font-semibold"
          >
            Administrar
          </Link>
        </div>
      </div>
    </nav>
  );
}