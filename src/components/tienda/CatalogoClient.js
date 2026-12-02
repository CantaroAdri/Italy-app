'use client';

import { useState, useMemo } from 'react';
import { Search, Filter, PackageSearch } from 'lucide-react';
import ProductCard from './ProductCard';
import { useCartStore } from '@/store/useCartStore';
/**
 * @param {{ initialProducts: import('@/services/productService').Product[] }} props
 */
export default function CatalogoClient({ initialProducts }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('Todas');
  const [selectedCategory, setSelectedCategory] = useState('Todas');

  // Extraemos dinámicamente las marcas y categorías disponibles en el catálogo
  const brands = useMemo(() => {
    const unique = new Set(initialProducts.map((p) => p.brand));
    return ['Todas', ...Array.from(unique)];
  }, [initialProducts]);

  const categories = useMemo(() => {
    const unique = new Set(initialProducts.map((p) => p.category));
    return ['Todas', ...Array.from(unique)];
  }, [initialProducts]);

  // Filtrado eficiente memorizado
  const filteredProducts = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();

    return initialProducts.filter((product) => {
      const matchesBrand =
        selectedBrand === 'Todas' || product.brand === selectedBrand;
      const matchesCategory =
        selectedCategory === 'Todas' || product.category === selectedCategory;

      if (!term) return matchesBrand && matchesCategory;

      const inName = product.name.toLowerCase().includes(term);
      const inSku = product.sku?.toLowerCase().includes(term);
      const inModels = product.compatible_models?.some((m) =>
        m.toLowerCase().includes(term)
      );

      return matchesBrand && matchesCategory && (inName || inSku || inModels);
    });
  }, [initialProducts, searchTerm, selectedBrand, selectedCategory]);

  const addItem = useCartStore((state) => state.addItem);

  return (
    <div>
      {/* Barra de Búsqueda y Filtros */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Buscador por modelo o repuesto */}
          <div className="md:col-span-6 relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por modelo (ej: A52, Moto G60, iPhone 11) o código..."
              className="w-full pl-11 pr-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Filtro por Marca */}
          <div className="md:col-span-3">
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand === 'Todas' ? 'Marca: Todas' : brand}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro por Categoría */}
          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'Todas' ? 'Categoría: Todas' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Contador de resultados */}
      <div className="flex items-center justify-between mb-4 text-sm text-slate-600">
        <p className="flex items-center gap-1.5">
          <Filter className="w-4 h-4" />
          Mostrando <strong>{filteredProducts.length}</strong> repuestos disponibles para retiro en local
        </p>
        {(searchTerm || selectedBrand !== 'Todas' || selectedCategory !== 'Todas') && (
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setSelectedBrand('Todas');
              setSelectedCategory('Todas');
            }}
            className="text-blue-600 hover:underline font-medium cursor-pointer"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Grilla de Productos */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={addItem}
              
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
          <PackageSearch className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-800">
            No encontramos repuestos con ese filtro
          </h3>
          <p className="text-slate-500 text-sm mt-1">
            Prueba buscando solo el número de modelo (ej. &quot;A52&quot; o &quot;13 Pro&quot;).
          </p>
        </div>
      )}
    </div>
  );
}