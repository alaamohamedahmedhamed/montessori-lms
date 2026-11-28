import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import { logAuditAction } from './rbacService';

export const COURSE_LEVEL_LABELS = {
  beginner: 'مبتدئ',
  intermediate: 'متوسط',
  advanced: 'متقدم'
};

export const COURSE_STATUS_LABELS = {
  draft: 'مسودة',
  in_review: 'قيد المراجعة',
  published: 'منشور',
  scheduled: 'مجدول للنشر',
  archived: 'مؤرشف'
};

export const LESSON_TYPE_LABELS = {
  video: 'فيديو',
  text: 'نص تعليمي',
  pdf: 'ملف PDF',
  ppt: 'عرض PowerPoint',
  word: 'ملف Word',
  excel: 'ملف Excel',
  audio: 'ملف صوتي',
  image: 'صورة',
  link: 'رابط خارجي',
  quiz: 'اختبار (Quiz)',
  assignment: 'واجب (Assignment)',
  live: 'بث مباشر (Live)'
};

export function slugifyCourseTitle(title = '') {
  const base = String(title || '')
    .trim()
    .toLowerCase()
    .replace(/[^\u0600-\u06FFa-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return base || `course-${Date.now()}`;
}

export async function fetchCourseCategories() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('course_categories')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) {
    console.error('Error fetching categories:', error.message);
    return [];
  }
  return data || [];
}

export async function fetchPublishedCourses() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching published courses:', error.message);
    return [];
  }
  return data || [];
}

export async function fetchAllCoursesForAdmin() {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'اتصال Supabase غير مفعل.', courses: [], lessonsCountMap: {} };
  }

  const [coursesRes, lessonsRes, categoriesRes] = await Promise.all([
    supabase.from('courses').select('*').order('updated_at', { ascending: false }),
    supabase.from('course_lessons').select('id, course_id'),
    supabase.from('course_categories').select('*').order('sort_order')
  ]);

  if (coursesRes.error) {
    return {
      ok: false,
      error: `تعذر تحميل الكورسات: ${coursesRes.error.message}`,
      courses: [],
      lessonsCountMap: {},
      categories: []
    };
  }

  const lessonsCountMap = {};
  (lessonsRes.data || []).forEach((lesson) => {
    lessonsCountMap[lesson.course_id] = (lessonsCountMap[lesson.course_id] || 0) + 1;
  });

  return {
    ok: true,
    courses: coursesRes.data || [],
    lessonsCountMap,
    categories: categoriesRes.data || []
  };
}

export async function createCourseRemote(payload) {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Supabase غير مفعل.' };

  const { data: userData } = await supabase.auth.getUser();
  const row = {
    ...payload,
    slug: payload.slug?.trim() || slugifyCourseTitle(payload.title),
    created_by: userData?.user?.id || null,
    updated_at: new Date().toISOString()
  };

  const { data, error } = await supabase.from('courses').insert(row).select('*').single();
  if (error) {
    return { ok: false, error: `رفض الخادم إنشاء الكورس: ${error.message}` };
  }

  await logAuditAction('course.created', 'course', data.id, { title: data.title, status: data.status });
  return { ok: true, course: data };
}

export async function updateCourseRemote(courseId, updates) {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Supabase غير مفعل.' };

  const { data, error } = await supabase
    .from('courses')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', courseId)
    .select('*')
    .single();

  if (error) {
    return { ok: false, error: `رفض الخادم تعديل الكورس: ${error.message}` };
  }

  await logAuditAction('course.updated', 'course', courseId, {
    title: data.title,
    status: data.status
  });
  return { ok: true, course: data };
}

export async function duplicateCourseRemote(course) {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Supabase غير مفعل.' };

  const { id: _id, created_at: _c, updated_at: _u, ...rest } = course;
  const copyPayload = {
    ...rest,
    title: `${course.title} (نسخة)`,
    slug: `${course.slug}-copy-${Date.now().toString().slice(-4)}`,
    status: 'draft',
    archived_at: null
  };

  const res = await createCourseRemote(copyPayload);
  if (!res.ok) return res;

  // نسخ الوحدات والدروس المرتبطة بالكورس الأصلي
  const { sections, lessons } = await fetchCourseCurriculum(course.id);
  const sectionIdMap = new Map();

  for (const sec of sections) {
    const secRes = await createSectionRemote({
      course_id: res.course.id,
      title: sec.title,
      description: sec.description,
      sort_order: sec.sort_order
    });
    if (secRes.ok) {
      sectionIdMap.set(sec.id, secRes.section.id);
    }
  }

  for (const les of lessons) {
    const newSecId = sectionIdMap.get(les.section_id);
    if (!newSecId) continue;
    const { id: _lid, created_at: _lc, updated_at: _lu, ...lesRest } = les;
    await createLessonRemote({
      ...lesRest,
      course_id: res.course.id,
      section_id: newSecId
    });
  }

  await logAuditAction('course.duplicated', 'course', res.course.id, { from_course: course.id });
  return res;
}

export async function deleteCourseRemote(courseId, title = '') {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Supabase غير مفعل.' };

  const { error } = await supabase.from('courses').delete().eq('id', courseId);
  if (error) {
    return { ok: false, error: `رفض الخادم حذف الكورس: ${error.message}` };
  }

  await logAuditAction('course.deleted', 'course', courseId, { title });
  return { ok: true };
}

// ==========================================================================
// إدارة الوحدات (Sections) والدروس (Lessons)
// ==========================================================================
export async function fetchCourseCurriculum(courseId) {
  if (!isSupabaseConfigured || !supabase || !courseId) {
    return { ok: true, sections: [], lessons: [] };
  }

  const [secRes, lesRes] = await Promise.all([
    supabase
      .from('course_sections')
      .select('*')
      .eq('course_id', courseId)
      .order('sort_order', { ascending: true }),
    supabase
      .from('course_lessons')
      .select('*')
      .eq('course_id', courseId)
      .order('sort_order', { ascending: true })
  ]);

  if (secRes.error || lesRes.error) {
    return {
      ok: false,
      error: (secRes.error || lesRes.error).message,
      sections: [],
      lessons: []
    };
  }

  return {
    ok: true,
    sections: secRes.data || [],
    lessons: lesRes.data || []
  };
}

export async function createSectionRemote({ course_id, title, description = '', sort_order = 0 }) {
  const { data, error } = await supabase
    .from('course_sections')
    .insert({ course_id, title: title.trim(), description, sort_order })
    .select('*')
    .single();
  if (error) return { ok: false, error: `رفض الخادم إضافة الوحدة: ${error.message}` };
  return { ok: true, section: data };
}

export async function updateSectionRemote(sectionId, updates) {
  const { data, error } = await supabase
    .from('course_sections')
    .update(updates)
    .eq('id', sectionId)
    .select('*')
    .single();
  if (error) return { ok: false, error: `رفض الخادم تعديل الوحدة: ${error.message}` };
  return { ok: true, section: data };
}

export async function deleteSectionRemote(sectionId) {
  const { error } = await supabase.from('course_sections').delete().eq('id', sectionId);
  if (error) return { ok: false, error: `رفض الخادم حذف الوحدة: ${error.message}` };
  return { ok: true };
}

export async function reorderSectionsRemote(orderedSections) {
  for (let i = 0; i < orderedSections.length; i += 1) {
    await supabase
      .from('course_sections')
      .update({ sort_order: i })
      .eq('id', orderedSections[i].id);
  }
  return { ok: true };
}

export async function createLessonRemote(lessonPayload) {
  const { data, error } = await supabase
    .from('course_lessons')
    .insert({ ...lessonPayload, updated_at: new Date().toISOString() })
    .select('*')
    .single();
  if (error) return { ok: false, error: `رفض الخادم إضافة الدرس: ${error.message}` };
  return { ok: true, lesson: data };
}

export async function updateLessonRemote(lessonId, updates) {
  const { data, error } = await supabase
    .from('course_lessons')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', lessonId)
    .select('*')
    .single();
  if (error) return { ok: false, error: `رفض الخادم تعديل الدرس: ${error.message}` };
  return { ok: true, lesson: data };
}

export async function deleteLessonRemote(lessonId) {
  const { error } = await supabase.from('course_lessons').delete().eq('id', lessonId);
  if (error) return { ok: false, error: `رفض الخادم حذف الدرس: ${error.message}` };
  return { ok: true };
}

export async function reorderLessonsRemote(orderedLessons) {
  for (let i = 0; i < orderedLessons.length; i += 1) {
    await supabase
      .from('course_lessons')
      .update({ sort_order: i, section_id: orderedLessons[i].section_id })
      .eq('id', orderedLessons[i].id);
  }
  return { ok: true };
}