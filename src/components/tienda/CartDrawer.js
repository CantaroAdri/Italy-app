'use client';

import { useState, useEffect } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, CheckCircle2, Loader2 } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { submitOrder } from '@/services/orderService';
import { formatPrice } from '@/utils/formatters';
import { useRouter } from 'next/navigation';

export default function CartDrawer() {
  const router = useRouter();
  const { items, isOpen, closeCart, updateQuantity, removeItem, clearCart } = useCartStore();

  // Evita error de hidratación entre servidor y localStorage
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('efectivo_local');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!mounted || !isOpen) return null;

  const totalAmount = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const result = await submitOrder({
        customerName,
        customerPhone,
        customerEmail,
        paymentMethod,
        items,
      });

      // Si eligió Mercado Pago, llamaremos a nuestra API (Paso 5)
      if (paymentMethod === 'mercadopago') {
        const res = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: result.order_id,
            orderNumber: result.order_number,
            items,
            customerEmail,
          }),
        });
        const mpData = await res.json();
        if (mpData.init_point) {
          clearCart();
          window.location.href = mpData.init_point; // Redirige a Mercado Pago
          return;
        } else {
          throw new Error(mpData.error || 'Error al iniciar Mercado Pago');
        }
      }

      // Para Transferencia o Efectivo al retirar
      clearCart();
      setOrderSuccess(result);
      router.refresh(); // Actualiza el stock visible en el catálogo
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto">
        {/* Cabecera */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-blue-600" />
            <h2 className="font-bold text-lg text-slate-900">Tu Pedido (Retiro en Local)</h2>
          </div>
          <button
            onClick={() => {
              setOrderSuccess(null);
              closeCart();
            }}
            className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pantalla de Pedido Confirmado */}
        {orderSuccess ? (
          <div className="p-6 text-center my-auto">
            <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
            <h3 className="text-2xl font-extrabold text-slate-900">
              ¡Pedido #{orderSuccess.order_number} Reservado!
            </h3>
            <p className="text-slate-600 mt-2 text-sm">
              Ya descontamos el stock para vos. Total a abonar:{' '}
              <strong className="text-slate-900">{formatPrice(orderSuccess.total_amount)}</strong>
            </p>

            {paymentMethod === 'transferencia' && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl text-left text-sm text-slate-800">
                <p className="font-bold text-blue-900 mb-1">Datos para Transferencia:</p>
                <p>Alias: <strong>italy-cell</strong></p>
                <p>Titular: <strong>Cantaro Arturo Adrian</strong></p>
                <p className="text-xs text-slate-600 mt-2">
                  Presentá el comprobante al retirar tu repuesto por el local.
                </p>
              </div>
            )}

            <button
              onClick={() => {
                setOrderSuccess(null);
                closeCart();
              }}
              className="mt-6 w-full py-3 bg-slate-900 text-white font-semibold rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              Volver al catálogo
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center my-auto text-slate-500">
            <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p className="font-medium">Todavía no agregaste repuestos</p>
            <p className="text-xs mt-1">Buscá el modelo de celular y sumá los repuestos que necesites.</p>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="flex-1 flex flex-col justify-between">
            <div className="p-4 space-y-4">
              {/* Lista de items */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm text-slate-900">{item.name}</h4>
                      <p className="text-xs text-slate-500">
                        {item.brand} • {item.quality}
                      </p>
                      <p className="font-bold text-blue-600 text-sm mt-1">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>

                    <div className="flex flex-col items-end justify-between">
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-md px-1.5 py-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-0.5 hover:text-blue-600 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-0.5 hover:text-blue-600 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Datos del Cliente */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <h3 className="font-bold text-sm text-slate-900">Datos para el retiro</h3>

                <input
                  type="text"
                  required
                  placeholder="Tu Nombre y Apellido *"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg text-slate-900"
                />

                <input
                  type="tel"
                  required
                  placeholder="WhatsApp (ej: 11 2345-6789) *"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg text-slate-900"
                />

                <input
                  type="email"
                  placeholder="Email (opcional)"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg text-slate-900"
                />

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Medio de Pago
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
                  >
                    <option value="efectivo_local">Efectivo al retirar en el local</option>
                    <option value="transferencia">Transferencia Bancaria</option>
                    <option value="mercadopago">Mercado Pago (Tarjeta / Dinero en cuenta)</option>
                  </select>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">
                  {errorMsg}
                </div>
              )}
            </div>

            {/* Footer del Carrito */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 sticky bottom-0">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm text-slate-600">Total a pagar:</span>
                <span className="text-xl font-extrabold text-slate-900">
                  {formatPrice(totalAmount)}
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Procesando reserva...
                  </>
                ) : (
                  'Confirmar Pedido'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}