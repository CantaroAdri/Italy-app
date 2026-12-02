'use client';

import { ShoppingCart, Smartphone, CheckCircle2, XCircle } from 'lucide-react';
import { formatPrice } from '@/utils/formatters';

/**
 * @param {{ product: import('@/services/productService').Product, onAddToCart?: (product: any) => void }} props
 */
export default function ProductCard({ product, onAddToCart }) {
  const hasStock = product.stock > 0;

  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
      {/* Imagen del repuesto */}
      <div className="relative h-48 bg-slate-100 flex items-center justify-center overflow-hidden">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center text-slate-400">
            <Smartphone className="w-12 h-12 mb-1 stroke-1" />
            <span className="text-xs">Sin imagen</span>
          </div>
        )}

        {/* Etiqueta de Calidad */}
        <span className="absolute top-3 left-3 bg-slate-900/85 text-white text-xs font-semibold px-2.5 py-1 rounded-md backdrop-blur-sm">
          {product.quality || 'Estándar'}
        </span>

        {/* Marca */}
        <span className="absolute top-3 right-3 bg-blue-600 text-white text-xs font-medium px-2.5 py-1 rounded-md">
          {product.brand}
        </span>
      </div>

      {/* Información del repuesto */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
            {product.category}
          </span>
          <h3 className="font-bold text-slate-900 text-lg leading-snug mt-1">
            {product.name}
          </h3>

          {/* Modelos compatibles */}
          <div className="mt-3">
            <p className="text-xs text-slate-500 mb-1.5">Compatible con:</p>
            <div className="flex flex-wrap gap-1.5">
              {product.compatible_models?.map((model, idx) => (
                <span
                  key={idx}
                  className="bg-slate-100 text-slate-700 text-xs font-medium px-2 py-0.5 rounded border border-slate-200"
                >
                  {model}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Precio, Stock y Acción */}
        <div className="mt-5 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <span className="text-2xl font-extrabold text-slate-900">
              {formatPrice(product.price)}
            </span>

            {hasStock ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {product.stock} disp.
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 bg-rose-50 px-2 py-1 rounded-full">
                <XCircle className="w-3.5 h-3.5" />
                Sin stock
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!hasStock}
            onClick={() => onAddToCart && onAddToCart(product)}
            className="w-full py-2.5 px-4 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed bg-blue-600 hover:bg-blue-700 text-white"
          >
            <ShoppingCart className="w-4 h-4" />
            {hasStock ? 'Agregar al pedido' : 'Agotado'}
          </button>
        </div>
      </div>
    </article>
  );
}