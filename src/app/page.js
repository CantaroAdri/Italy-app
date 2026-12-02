import { Suspense } from 'react';
import { getActiveProducts } from '@/services/productService';
import CatalogoClient from '@/components/tienda/CatalogoClient';
import CartButton from '@/components/tienda/CartButton';
import CartDrawer from '@/components/tienda/CartDrawer';
import { Store, MapPin, Loader2 } from 'lucide-react';

async function CatalogoLoader() {
  const products = await getActiveProducts();
  return <CatalogoClient initialProducts={products} />;
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-none">Italy Cell</h1>
              <span className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3" /> retiros en Linconl 6901, Marilo, Moreno
              </span>
            </div>
          </div>

          <CartButton />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Catálogo de Repuestos
          </h2>
          <p className="text-slate-600 mt-1">
            Consulta stock en tiempo real, reserva tu repuesto y retíralo hoy mismo por nuestro local.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-2" />
              <p className="text-sm font-medium">Cargando catálogo de repuestos...</p>
            </div>
          }
        >
          <CatalogoLoader />
        </Suspense>
      </main>

      <CartDrawer />
    </div>
  );
}