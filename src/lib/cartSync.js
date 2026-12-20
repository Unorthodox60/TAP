import { supabase, isSupabaseConfigured } from './supabase';
import { getProductById, getVariant } from '../data/products';

const sanitizeCart = (items) => {
  if (!Array.isArray(items)) return [];
  const merged = new Map();

  for (const item of items) {
    const product = getProductById(item?.id || item?.product_id);
    if (!product) continue;
    const variant = getVariant(product, item?.weight);
    if (!variant) continue;
    const qty = Math.max(1, Number(item?.quantity) || 1);
    const key = `${product.id}::${variant.weight}`;
    const existing = merged.get(key);
    if (existing) {
      existing.quantity += qty;
    } else {
      merged.set(key, { id: product.id, weight: variant.weight, quantity: qty });
    }
  }

  return Array.from(merged.values());
};

/**
 * Fetches user's persisted cart from Supabase, merges with any guest items,
 * saves the merged state back to Supabase, and returns the unified cart.
 */
export const syncCartOnLogin = async (userId, localCart = []) => {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return sanitizeCart(localCart);
  }

  const { data: remoteRows, error } = await supabase
    .from('cart_items')
    .select('product_id, weight, quantity')
    .eq('user_id', userId);

  if (error) {
    return sanitizeCart(localCart);
  }

  const merged = sanitizeCart([...(remoteRows || []), ...(localCart || [])]);

  if (localCart.length > 0 && merged.length > 0) {
    const upsertRows = merged.map((item) => ({
      user_id: userId,
      product_id: item.id,
      weight: item.weight,
      quantity: item.quantity,
    }));
    await supabase
      .from('cart_items')
      .upsert(upsertRows, { onConflict: 'user_id,product_id,weight' });
  }

  return merged;
};

export const upsertRemoteCartItem = async (userId, productId, weight, quantity) => {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  await supabase.from('cart_items').upsert(
    {
      user_id: userId,
      product_id: productId,
      weight,
      quantity: Math.max(1, quantity),
    },
    { onConflict: 'user_id,product_id,weight' }
  );
};

export const deleteRemoteCartItem = async (userId, productId, weight) => {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  await supabase
    .from('cart_items')
    .delete()
    .eq('user_id', userId)
    .eq('product_id', productId)
    .eq('weight', weight);
};

export const clearRemoteCart = async (userId) => {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  await supabase.from('cart_items').delete().eq('user_id', userId);
};

