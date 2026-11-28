import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';

export const MODULE_LABELS = {
  all: 'الكل',
  courses: 'الكورسات',
  lessons: 'الدروس',
  students: 'الطلاب والتسجيلات',
  comments: 'التعليقات',
  reviews: 'التقييمات',
  reports: 'التقارير والإيرادات',
  rbac: 'الأدوار والصلاحيات'
};

async function getActorId() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data?.user?.id || null;
}

export async function logAuditAction(action, targetType, targetId, details = {}) {
  if (!isSupabaseConfigured || !supabase) return;
  const actorId = await getActorId();
  if (!actorId) return;

  await supabase.from('audit_logs').insert({
    actor_id: actorId,
    action,
    target_type: targetType,
    target_id: targetId ? String(targetId) : null,
    details
  });
}

export async function fetchRbacBundle() {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error: 'اتصال Supabase غير مفعل في .env.local.'
    };
  }

  const [rolesRes, permsRes, rolePermsRes, profilesRes, userPermsRes, logsRes] = await Promise.all([
    supabase.from('roles').select('*').order('is_system', { ascending: false }).order('created_at'),
    supabase.from('permissions').select('*').order('module').order('key'),
    supabase.from('role_permissions').select('*'),
    supabase.from('profiles').select('user_id, name, role, role_label, bio, updated_at').order('name'),
    supabase.from('user_permissions').select('*'),
    supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(40)
  ]);

  const firstError =
    rolesRes.error ||
    permsRes.error ||
    rolePermsRes.error ||
    profilesRes.error ||
    userPermsRes.error;

  if (firstError) {
    return {
      ok: false,
      error: `تعذر تحميل بيانات الصلاحيات: ${firstError.message}`
    };
  }

  return {
    ok: true,
    roles: rolesRes.data || [],
    permissions: permsRes.data || [],
    rolePermissions: rolePermsRes.data || [],
    users: profilesRes.data || [],
    userPermissions: userPermsRes.data || [],
    auditLogs: logsRes.data || []
  };
}

export async function createCustomRole({ key, name_ar, name_en, description_ar }) {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Supabase غير مفعل.' };

  const cleanKey = String(key || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_');

  if (!cleanKey || cleanKey.length < 2) {
    return { ok: false, error: 'يرجى إدخال معرف إنجليزي صالح للدور (حرفين على الأقل).' };
  }

  const { data, error } = await supabase
    .from('roles')
    .insert({
      key: cleanKey,
      name_ar: String(name_ar || cleanKey).trim(),
      name_en: String(name_en || cleanKey).trim(),
      description_ar: String(description_ar || '').trim(),
      is_system: false
    })
    .select('*')
    .single();

  if (error) {
    return { ok: false, error: `تعذر إنشاء الدور (قد يكون المعرف مكرراً أو الصلاحية غير متاحة): ${error.message}` };
  }

  await logAuditAction('role.created', 'role', cleanKey, { name_ar, name_en });
  return { ok: true, role: data };
}

export async function deleteCustomRole(roleKey) {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Supabase غير مفعل.' };

  const { error } = await supabase
    .from('roles')
    .delete()
    .eq('key', roleKey)
    .eq('is_system', false);

  if (error) {
    return { ok: false, error: `تعذر حذف الدور: ${error.message}` };
  }

  await logAuditAction('role.deleted', 'role', roleKey, {});
  return { ok: true };
}

export async function toggleRolePermission(roleKey, permissionKey, shouldGrant) {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Supabase غير مفعل.' };

  if (shouldGrant) {
    const { error } = await supabase
      .from('role_permissions')
      .insert({ role_key: roleKey, permission_key: permissionKey });
    if (error) return { ok: false, error: `رفض الخادم تعديل الصلاحية: ${error.message}` };
  } else {
    const { error } = await supabase
      .from('role_permissions')
      .delete()
      .eq('role_key', roleKey)
      .eq('permission_key', permissionKey);
    if (error) return { ok: false, error: `رفض الخادم إزالة الصلاحية: ${error.message}` };
  }

  await logAuditAction(
    shouldGrant ? 'role_permission.granted' : 'role_permission.revoked',
    'role',
    roleKey,
    { permission_key: permissionKey }
  );
  return { ok: true };
}

export async function updateUserRoleRemote(targetUserId, roleKey, roleLabel) {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Supabase غير مفعل.' };

  const { error } = await supabase
    .from('profiles')
    .update({
      role: roleKey,
      role_label: roleLabel,
      updated_at: new Date().toISOString()
    })
    .eq('user_id', targetUserId);

  if (error) {
    return { ok: false, error: `رفض الخادم تغيير دور المستخدم: ${error.message}` };
  }

  await logAuditAction('user.role_updated', 'user', targetUserId, { role: roleKey });
  return { ok: true };
}

export async function setUserPermissionOverride(targetUserId, permissionKey, effect) {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Supabase غير مفعل.' };

  const actorId = await getActorId();

  // إزالة أي قاعدة قديمة أولاً (سواء كنا سنعيدها للموروث أو نستبدلها بـ allow/deny)
  const { error: delError } = await supabase
    .from('user_permissions')
    .delete()
    .eq('user_id', targetUserId)
    .eq('permission_key', permissionKey)
    .is('scope_course_id', null);

  if (delError) {
    return { ok: false, error: `رفض الخادم تعديل صلاحية المستخدم: ${delError.message}` };
  }

  if (effect === 'allow' || effect === 'deny') {
    const { error: insError } = await supabase.from('user_permissions').insert({
      user_id: targetUserId,
      permission_key: permissionKey,
      effect,
      scope_course_id: null,
      updated_by: actorId,
      updated_at: new Date().toISOString()
    });

    if (insError) {
      return { ok: false, error: `رفض الخادم حفظ الاستثناء: ${insError.message}` };
    }
  }

  await logAuditAction('user_permission.updated', 'user', targetUserId, {
    permission_key: permissionKey,
    effect
  });
  return { ok: true };
}

export async function testServerPermission(permissionKey) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, allowed: false, error: 'Supabase غير مفعل.' };
  }

  const { data, error } = await supabase.rpc('has_permission', {
    p_key: permissionKey,
    p_course_id: null
  });

  if (error) {
    return { ok: false, allowed: false, error: error.message };
  }
  return { ok: true, allowed: Boolean(data) };
}