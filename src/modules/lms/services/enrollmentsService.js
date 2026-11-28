import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import { logAuditAction } from './rbacService';

export const ENROLLMENT_STATUS_LABELS = {
  active: 'نشط',
  pending: 'قيد الانتظار',
  completed: 'مكتمل',
  expired: 'منتهي',
  cancelled: 'ملغى'
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function fetchCourseDetailBySlugOrId(slugOrId) {
  if (!isSupabaseConfigured || !supabase || !slugOrId) {
    return { ok: false, error: 'اتصال Supabase غير مفعل.' };
  }

  let query = supabase.from('courses').select('*');
  if (UUID_REGEX.test(slugOrId)) {
    query = query.or(`id.eq.${slugOrId},slug.eq.${slugOrId}`);
  } else {
    query = query.eq('slug', slugOrId);
  }

  const { data: course, error: courseErr } = await query.maybeSingle();
  if (courseErr || !course) {
    return { ok: false, error: 'الكورس غير موجود أو غير منشور حالياً.' };
  }

  const { data: authData } = await supabase.auth.getUser();
  const userId = authData?.user?.id || null;

  const [secRes, lesRes, enrRes, progRes] = await Promise.all([
    supabase
      .from('course_sections')
      .select('*')
      .eq('course_id', course.id)
      .order('sort_order', { ascending: true }),
    supabase
      .from('course_lessons')
      .select('*')
      .eq('course_id', course.id)
      .order('sort_order', { ascending: true }),
    userId
      ? supabase
          .from('enrollments')
          .select('*')
          .eq('course_id', course.id)
          .eq('user_id', userId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    userId
      ? supabase
          .from('lesson_progress')
          .select('*')
          .eq('course_id', course.id)
          .eq('user_id', userId)
      : Promise.resolve({ data: [] })
  ]);

  const progressMap = {};
  (progRes.data || []).forEach((row) => {
    progressMap[row.lesson_id] = row;
  });

  return {
    ok: true,
    course,
    sections: secRes.data || [],
    lessons: lesRes.data || [],
    enrollment: enrRes.data || null,
    progressMap
  };
}

export async function enrollInFreeCourse(courseId) {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Supabase غير مفعل.' };

  const { data: authData } = await supabase.auth.getUser();
  const userId = authData?.user?.id;
  if (!userId) return { ok: false, error: 'يرجى تسجيل الدخول أولاً.' };

  const { data, error } = await supabase
    .from('enrollments')
    .upsert(
      {
        user_id: userId,
        course_id: courseId,
        status: 'active',
        payment_status: 'free'
      },
      { onConflict: 'user_id,course_id' }
    )
    .select('*')
    .single();

  if (error) {
    return {
      ok: false,
      error: 'لا يمكن التسجيل المجاني في هذا الكورس (قد يتطلب شراءً أو تفعيل الإدارة).'
    };
  }

  return { ok: true, enrollment: data };
}

export async function upsertLessonProgress({
  courseId,
  lessonId,
  completed,
  lastPositionSeconds,
  studentNote
}) {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Supabase غير مفعل.' };

  const { data: authData } = await supabase.auth.getUser();
  const userId = authData?.user?.id;
  if (!userId) return { ok: false, error: 'يرجى تسجيل الدخول لحفظ تقدمك.' };

  const payload = {
    user_id: userId,
    course_id: courseId,
    lesson_id: lessonId,
    updated_at: new Date().toISOString()
  };

  if (completed !== undefined) payload.completed = Boolean(completed);
  if (lastPositionSeconds !== undefined) payload.last_position_seconds = Number(lastPositionSeconds) || 0;
  if (studentNote !== undefined) payload.student_note = String(studentNote);

  const { data, error } = await supabase
    .from('lesson_progress')
    .upsert(payload, { onConflict: 'user_id,lesson_id' })
    .select('*')
    .single();

  if (error) {
    return { ok: false, error: `تعذر حفظ التقدم: ${error.message}` };
  }

  return { ok: true, progress: data };
}

// دوال إدارة الاشتراكات في لوحة التحكم
export async function fetchAllEnrollmentsForAdmin() {
  if (!isSupabaseConfigured || !supabase) return { ok: false, enrollments: [] };

  const [enrRes, coursesRes, profilesRes] = await Promise.all([
    supabase.from('enrollments').select('*').order('enrolled_at', { ascending: false }),
    supabase.from('courses').select('id, title, slug'),
    supabase.from('profiles').select('user_id, name, role')
  ]);

  if (enrRes.error) {
    return { ok: false, error: enrRes.error.message, enrollments: [] };
  }

  return {
    ok: true,
    enrollments: enrRes.data || [],
    courses: coursesRes.data || [],
    users: profilesRes.data || []
  };
}

export async function adminEnrollStudent({
  userId,
  courseId,
  status = 'active',
  paymentStatus = 'paid',
  accessEndsAt = null
}) {
  const { data, error } = await supabase
    .from('enrollments')
    .upsert(
      {
        user_id: userId,
        course_id: courseId,
        status,
        payment_status: paymentStatus,
        access_ends_at: accessEndsAt || null
      },
      { onConflict: 'user_id,course_id' }
    )
    .select('*')
    .single();

  if (error) return { ok: false, error: `رفض الخادم تسجيل الطالب: ${error.message}` };
  await logAuditAction('enrollment.upserted', 'enrollment', data.id, { userId, courseId, status });
  return { ok: true, enrollment: data };
}

export async function adminUpdateEnrollmentStatus(enrollmentId, status) {
  const { error } = await supabase.from('enrollments').update({ status }).eq('id', enrollmentId);
  if (error) return { ok: false, error: error.message };
  await logAuditAction('enrollment.status_changed', 'enrollment', enrollmentId, { status });
  return { ok: true };
}

export async function adminDeleteEnrollment(enrollmentId) {
  const { error } = await supabase.from('enrollments').delete().eq('id', enrollmentId);
  if (error) return { ok: false, error: error.message };
  await logAuditAction('enrollment.deleted', 'enrollment', enrollmentId, {});
  return { ok: true };
}