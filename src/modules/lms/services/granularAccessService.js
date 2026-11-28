import { supabase } from '../../../lib/supabaseClient';

const SENSITIVE_KEY_RE = /password|token|secret|apikey|api_key|authorization|cookie|session/i;

export function sanitizeAuditPayload(obj) {
  if (obj === null || obj === undefined) return null;
  if (typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeAuditPayload);
  const clean = {};
  for (const [k, v] of Object.entries(obj)) {
    if (SENSITIVE_KEY_RE.test(k)) continue;
    clean[k] = typeof v === 'object' && v !== null ? sanitizeAuditPayload(v) : v;
  }
  return clean;
}

export async function logPlatformAudit({
  section = 'general',
  action = 'update',
  resourceType = 'record',
  resourceId = '',
  beforeData = null,
  afterData = null,
}) {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user || null;
    const payload = {
      actor_id: user?.id || null,
      actor_email: user?.email || 'system',
      actor_role: user?.user_metadata?.role || 'admin',
      section,
      action,
      resource_type: resourceType,
      resource_id: String(resourceId || ''),
      before_data: sanitizeAuditPayload(beforeData),
      after_data: sanitizeAuditPayload(afterData),
    };
    await supabase.from('audit_logs').insert([payload]);
  } catch (err) {
    console.warn('[AuditLog] insert skipped:', err?.message || err);
  }
}

export async function getCourseAccessOverride(userId, courseId) {
  if (!userId || !courseId) return null;
  const { data, error } = await supabase
    .from('enrollment_access_overrides')
    .select('*')
    .eq('user_id', userId)
    .eq('course_id', String(courseId))
    .maybeSingle();
  if (error) return null;
  return data || null;
}

export async function listCourseAccessOverrides(courseId = null) {
  let query = supabase
    .from('enrollment_access_overrides')
    .select('*')
    .order('updated_at', { ascending: false });
  if (courseId) query = query.eq('course_id', String(courseId));
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function saveCourseAccessOverride({
  userId,
  courseId,
  accessMode = 'full',
  allowedSectionIds = [],
  allowedLessonIds = [],
  reason = '',
}) {
  const { data: authData } = await supabase.auth.getUser();
  const actor = authData?.user || null;
  const beforeData = await getCourseAccessOverride(userId, courseId);

  const row = {
    user_id: userId,
    course_id: String(courseId),
    access_mode: accessMode,
    allowed_section_ids: Array.isArray(allowedSectionIds) ? allowedSectionIds.map(String) : [],
    allowed_lesson_ids: Array.isArray(allowedLessonIds) ? allowedLessonIds.map(String) : [],
    reason: String(reason || '').trim(),
    updated_by: actor?.id || null,
    updated_by_email: actor?.email || null,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('enrollment_access_overrides')
    .upsert(row, { onConflict: 'user_id,course_id' })
    .select()
    .single();

  if (error) throw error;

  await logPlatformAudit({
    section: 'enrollments',
    action: `access_${accessMode}`,
    resourceType: 'enrollment_access_override',
    resourceId: `${userId}:${courseId}`,
    beforeData,
    afterData: data,
  });

  return data;
}

export function evaluateLessonAccess({
  override,
  isEnrolled = false,
  isFreePreview = false,
  isAdmin = false,
  sectionId = null,
  lessonId = null,
}) {
  if (isAdmin) return { allowed: true, reason: 'admin' };
  if (isFreePreview) return { allowed: true, reason: 'free_preview' };

  if (override) {
    if (override.access_mode === 'suspended' || override.access_mode === 'revoked') {
      return { allowed: false, reason: override.access_mode };
    }
    if (override.access_mode === 'full') {
      return { allowed: true, reason: 'override_full' };
    }
    if (override.access_mode === 'partial') {
      const secList = (override.allowed_section_ids || []).map(String);
      const lesList = (override.allowed_lesson_ids || []).map(String);
      const secOk = Boolean(sectionId && secList.includes(String(sectionId)));
      const lesOk = Boolean(lessonId && lesList.includes(String(lessonId)));
      return {
        allowed: secOk || lesOk,
        reason: secOk ? 'partial_module' : lesOk ? 'partial_lesson' : 'partial_locked',
      };
    }
  }

  return { allowed: Boolean(isEnrolled), reason: isEnrolled ? 'enrolled' : 'not_enrolled' };
}

export async function verifyLessonAccessOnServer(userId, courseId, sectionId, lessonId) {
  try {
    const { data, error } = await supabase.rpc('can_access_lesson', {
      p_user_id: userId,
      p_course_id: String(courseId),
      p_section_id: sectionId ? String(sectionId) : null,
      p_lesson_id: lessonId ? String(lessonId) : null,
    });
    if (error) return null;
    return Boolean(data);
  } catch {
    return null;
  }
}
