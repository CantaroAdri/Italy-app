'use client';

import { useState, useEffect } from 'react';
import { ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';

export default function CartButton() {
  const { items, openCart } = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const totalItems = mounted
    ? items.reduce((acc, item) => acc + item.quantity, 0)
    : 0;

  return (
    <button
      onClick={openCart}
      className="relative bg-slate-800 hover:bg-slate-700 text-white px-3.5 py-2 rounded-lg flex items-center gap-2 text-sm font-semibold transition-colors cursor-pointer"
    >
      <ShoppingCart className="w-4 h-4 text-blue-400" />
      <span>Mi Pedido</span>
      {totalItems > 0 && (
        <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
          {totalItems}
        </span>
      )}
    </button>
  );
}