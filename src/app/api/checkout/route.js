import { NextResponse } from 'next/server';
import { MercadoPagoConfig, Preference } from 'mercadopago';
import { supabase } from '@/lib/supabase';

const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN || '',
});

export async function POST(request) {
  try {
    const { orderId, orderNumber, items, customerEmail } = await request.json();

    if (!process.env.MP_ACCESS_TOKEN) {
      return NextResponse.json(
        { error: 'Mercado Pago no está configurado en el servidor.' },
        { status: 500 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const preference = new Preference(client);

    const mpItems = items.map((item) => ({
      id: item.id,
      title: `${item.name} (${item.brand} - ${item.quality})`,
      quantity: Number(item.quantity),
      unit_price: Number(item.price),
      currency_id: 'ARS',
    }));

    const response = await preference.create({
      body: {
        items: mpItems,
        payer: customerEmail ? { email: customerEmail } : undefined,
        external_reference: orderId,
        back_urls: {
          success: `${baseUrl}/?pago=exitoso&pedido=${orderNumber}`,
          failure: `${baseUrl}/?pago=fallido&pedido=${orderNumber}`,
          pending: `${baseUrl}/?pago=pendiente&pedido=${orderNumber}`,
        },
       
      },
    });

    await supabase
      .from('orders')
      .update({ mp_preference_id: response.id })
      .eq('id', orderId);

    return NextResponse.json({ init_point: response.init_point });
  } catch (error) {
    console.error('Error Mercado Pago:', error);
    return NextResponse.json(
      { error: 'No se pudo generar el link de pago de Mercado Pago.' },
      { status: 500 }
    );
  }
}