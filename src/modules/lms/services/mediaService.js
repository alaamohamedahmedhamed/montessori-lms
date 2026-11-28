import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import { logAuditAction } from './rbacService';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'audio/mpeg',
  'audio/wav',
  'audio/mp4',
  'video/mp4',
  'video/webm'
]);

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

export function validateUploadFile(file) {
  if (!file) return { ok: false, error: 'لم يتم اختيار ملف.' };
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { ok: false, error: 'حجم الملف يتجاوز الحد الأقصى المسموح به (25 ميجابايت).' };
  }
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      ok: false,
      error: `نوع الملف (${file.type || 'غير معروف'}) غير مسموح به لأسباب أمنية.`
    };
  }
  return { ok: true };
}

export async function uploadMediaFile({
  file,
  folder = 'courses',
  isPrivate = false,
  courseId = null,
  lessonId = null
}) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'اتصال Supabase غير مفعل.' };
  }

  const check = validateUploadFile(file);
  if (!check.ok) return check;

  const bucket = isPrivate ? 'private-course-files' : 'public-media';
  const safeExt = (file.name.split('.').pop() || 'bin').replace(/[^a-z0-9]/gi, '').toLowerCase();
  const safeBase = file.name
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9\u0600-\u06FF_-]/g, '_')
    .slice(0, 40);
  const filePath = `${folder}/${Date.now()}-${safeBase}.${safeExt}`;

  const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, file, {
    contentType: file.type,
    upsert: false
  });

  if (uploadError) {
    return {
      ok: false,
      error: `تعذر رفع الملف إلى Storage (تأكد من إنشاء Bucket باسم ${bucket} وضبط سياسات Storage): ${uploadError.message}`
    };
  }

  const { data: authData } = await supabase.auth.getUser();
  const { data: record, error: dbError } = await supabase
    .from('media_files')
    .insert({
      bucket,
      folder,
      file_path: filePath,
      file_name: file.name,
      mime_type: file.type,
      size_bytes: file.size,
      course_id: courseId || null,
      lesson_id: lessonId || null,
      is_private: isPrivate,
      uploaded_by: authData?.user?.id || null
    })
    .select('*')
    .single();

  if (dbError) {
    return { ok: false, error: `تم الرفع لكن تعذر تسجيل الملف في قاعدة البيانات: ${dbError.message}` };
  }

  await logAuditAction('media.uploaded', 'media', record.id, { file_name: file.name, bucket });
  return { ok: true, file: record };
}

export async function fetchMediaLibrary({ folder = 'all', search = '' } = {}) {
  if (!isSupabaseConfigured || !supabase) return { ok: false, files: [] };

  let query = supabase.from('media_files').select('*').order('created_at', { ascending: false });
  if (folder !== 'all') {
    query = query.eq('folder', folder);
  }
  if (search.trim()) {
    query = query.ilike('file_name', `%${search.trim()}%`);
  }

  const { data, error } = await query;
  if (error) return { ok: false, error: error.message, files: [] };
  return { ok: true, files: data || [] };
}

export async function getMediaAccessUrl(mediaRecord) {
  if (!supabase || !mediaRecord) return '';

  if (!mediaRecord.is_private && mediaRecord.bucket === 'public-media') {
    const { data } = supabase.storage.from(mediaRecord.bucket).getPublicUrl(mediaRecord.file_path);
    return data?.publicUrl || '';
  }

  const { data, error } = await supabase.storage
    .from(mediaRecord.bucket)
    .createSignedUrl(mediaRecord.file_path, 3600);
  if (error) return '';
  return data?.signedUrl || '';
}

export async function deleteMediaFile(mediaRecord) {
  if (!supabase || !mediaRecord) return { ok: false, error: 'بيانات الملف ناقصة.' };

  const { error: storageErr } = await supabase.storage
    .from(mediaRecord.bucket)
    .remove([mediaRecord.file_path]);

  if (storageErr) {
    return { ok: false, error: `تعذر حذف الملف من Storage: ${storageErr.message}` };
  }

  const { error: dbErr } = await supabase.from('media_files').delete().eq('id', mediaRecord.id);
  if (dbErr) {
    return { ok: false, error: `تعذر حذف سجل الملف: ${dbErr.message}` };
  }

  await logAuditAction('media.deleted', 'media', mediaRecord.id, {
    file_name: mediaRecord.file_name
  });
  return { ok: true };
}