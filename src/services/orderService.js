import { supabase } from '@/lib/supabase';

/**
 * Envía el pedido a PostgreSQL para reservar stock y generar orden
 */
export async function submitOrder({ customerName, customerPhone, customerEmail, paymentMethod, items }) {
  const formattedItems = items.map((item) => ({
    product_id: item.id,
    quantity: item.quantity,
  }));

  const { data, error } = await supabase.rpc('create_local_order', {
    p_customer_name: customerName.trim(),
    p_customer_phone: customerPhone.trim(),
    p_customer_email: customerEmail?.trim() || null,
    p_payment_method: paymentMethod,
    p_items: formattedItems,
  });

  if (error) {
    throw new Error(error.message || 'No se pudo procesar el pedido.');
  }

  return data; // Devuelve { order_id, order_number, total_amount }
}