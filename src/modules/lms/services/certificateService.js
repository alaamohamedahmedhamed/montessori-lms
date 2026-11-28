import { isSupabaseConfigured, supabase } from '../../../lib/supabaseClient';

export async function requestCourseCertificate(courseId) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase غير مفعّل.' };
  }
  const { data, error } = await supabase.rpc('issue_completion_certificate', {
    p_course_id: courseId
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  if (data && data.ok === false) {
    return { ok: false, error: data.error || 'تعذر إصدار الشهادة.' };
  }
  return {
    ok: true,
    certificateCode: data?.certificate_code,
    alreadyIssued: Boolean(data?.already_issued)
  };
}

export async function fetchCertificateByCode(code) {
  const cleanCode = String(code || '').trim();
  if (!cleanCode || !isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase
    .from('certificates')
    .select('*')
    .eq('certificate_code', cleanCode)
    .maybeSingle();
  if (error) return null;
  return data || null;
}

export async function saveLessonPlaybackPosition({ userId, lessonId, courseId, seconds }) {
  const cleanSeconds = Math.max(0, Math.floor(Number(seconds) || 0));
  try {
    localStorage.setItem(`lms_pos_${lessonId}`, String(cleanSeconds));
  } catch {
    // تجاهل أخطاء التخزين المحلي
  }

  if (!isSupabaseConfigured || !supabase || !userId || !lessonId) return;
  await supabase
    .from('lesson_progress')
    .upsert(
      {
        user_id: userId,
        lesson_id: lessonId,
        last_position_seconds: cleanSeconds,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'user_id,lesson_id' }
    );

  if (courseId) {
    await supabase
      .from('enrollments')
      .update({ last_lesson_id: lessonId })
      .eq('user_id', userId)
      .eq('course_id', courseId);
  }
}