import { supabase } from '@/lib/supabase';

/**
 * @typedef {Object} Product
 * @property {string} id
 * @property {string} name
 * @property {string} brand
 * @property {string[]} compatible_models
 * @property {string} category
 * @property {string} quality
 * @property {string|null} sku
 * @property {number} price
 * @property {number} stock
 * @property {string|null} image_url
 * @property {string|null} description
 * @property {boolean} is_active
 */

/**
 * Obtiene todos los repuestos activos ordenados por los más recientes
 * @returns {Promise<Product[]>}
 */
export async function getActiveProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error al obtener productos:', error.message);
    throw new Error('No se pudo cargar el catálogo de repuestos.');
  }

  return data || [];
}