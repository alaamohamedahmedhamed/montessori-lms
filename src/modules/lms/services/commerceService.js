import { isSupabaseConfigured, supabase } from '../../../lib/supabaseClient';

export async function fetchCartItems(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return [];
  const { data, error } = await supabase
    .from('cart_items')
    .select('id, course_id, added_at, courses(id, slug, title, price, pricing_type, cover_image, instructor_name)')
    .eq('user_id', userId)
    .order('added_at', { ascending: false });
  if (error || !Array.isArray(data)) return [];
  return data;
}

export async function addCourseToCart(userId, courseId) {
  if (!isSupabaseConfigured || !supabase || !userId || !courseId) {
    return { ok: false, error: 'يجب تسجيل الدخول لإضافة الكورس للسلة.' };
  }
  const { error } = await supabase
    .from('cart_items')
    .upsert({ user_id: userId, course_id: courseId }, { onConflict: 'user_id,course_id' });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function removeCartItem(cartItemId) {
  if (!isSupabaseConfigured || !supabase || !cartItemId) return { ok: false };
  const { error } = await supabase.from('cart_items').delete().eq('id', cartItemId);
  return { ok: !error, error: error?.message };
}

export async function submitCheckoutOrder({ couponCode = '', paymentMethod = 'manual_transfer', paymentReference = '' }) {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Supabase غير مفعّل.' };
  const { data, error } = await supabase.rpc('create_checkout_order', {
    p_coupon_code: couponCode || null,
    p_payment_method: paymentMethod,
    p_payment_reference: paymentReference
  });
  if (error) return { ok: false, error: error.message };
  if (data && data.ok === false) return { ok: false, error: data.error };
  return { ok: true, orderId: data?.order_id, netAmount: data?.net_amount, status: data?.status };
}

export async function confirmOrderPaymentAdmin({ orderId, commissionRate = 20, note = '' }) {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Supabase غير مفعّل.' };
  const { data, error } = await supabase.rpc('confirm_order_payment', {
    p_order_id: orderId,
    p_commission_rate: Number(commissionRate) || 20,
    p_note: note
  });
  if (error) return { ok: false, error: error.message };
  if (data && data.ok === false) return { ok: false, error: data.error };
  return { ok: true, alreadyPaid: Boolean(data?.already_paid) };
}