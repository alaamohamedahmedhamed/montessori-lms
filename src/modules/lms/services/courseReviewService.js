import { isSupabaseConfigured, supabase } from '../../../lib/supabaseClient';

export const COURSE_STATUS_META = {
  draft: { labelAr: 'مسودة', labelEn: 'Draft', badgeClass: 'badge-muted' },
  pending_review: { labelAr: 'قيد المراجعة', labelEn: 'Pending Review', badgeClass: 'badge-brand' },
  needs_changes: { labelAr: 'يحتاج تعديلات', labelEn: 'Needs Changes', badgeClass: 'badge-brand' },
  approved: { labelAr: 'تمت الموافقة', labelEn: 'Approved', badgeClass: 'badge-ok' },
  published: { labelAr: 'منشور', labelEn: 'Published', badgeClass: 'badge-ok' },
  rejected: { labelAr: 'مرفوض', labelEn: 'Rejected', badgeClass: 'badge-locked' },
  suspended: { labelAr: 'موقوف', labelEn: 'Suspended', badgeClass: 'badge-locked' }
};

export async function transitionCourseStatus({
  courseId,
  nextStatus,
  notes = '',
  finalPrice = null
}) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase غير مفعّل.' };
  }

  const payload = {
    p_course_id: courseId,
    p_next_status: nextStatus,
    p_notes: notes || '',
    p_final_price:
      finalPrice !== null && finalPrice !== '' && !Number.isNaN(Number(finalPrice))
        ? Number(finalPrice)
        : null
  };

  const { data, error } = await supabase.rpc('transition_course_status', payload);
  if (error) {
    return { ok: false, error: error.message };
  }
  if (data && data.ok === false) {
    return { ok: false, error: data.error || 'تعذر تحديث حالة الكورس.' };
  }
  return { ok: true, status: data?.status || nextStatus };
}

export async function fetchCourseReviewHistory(courseId) {
  if (!isSupabaseConfigured || !supabase || !courseId) return [];
  const { data, error } = await supabase
    .from('course_review_history')
    .select('*')
    .eq('course_id', courseId)
    .order('created_at', { ascending: false });

  if (error || !Array.isArray(data)) return [];
  return data;
}