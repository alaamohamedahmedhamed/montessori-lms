// طبقة الربط مع Supabase (Data Access Bridge)
// تدير المصادقة والملفات الشخصية والمقالات والتعليقات وإعدادات الموقع ودعم الأدوار الـ 9

import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { STORAGE_KEYS, mergeSiteSettings, readStorage, writeStorage } from './platformStore';
import { initialArticles, normalizeArticle } from './articlesData';

export const SUPABASE_SCHEMA_BLUEPRINT = {
  tables: ['articles', 'comments', 'site_settings', 'profiles'],
  authProvider: 'supabase.auth',
  envKeys: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY']
};

export function getCapabilitiesForRole(role) {
  if (role === 'super_admin' || role === 'admin') {
    return {
      canAccessAdmin: true,
      canCreate: true,
      canEditAny: true,
      canDeleteAny: true,
      canManageSettings: true,
      canModerateComments: true,
      canViewDrafts: true
    };
  }

  if (
    role === 'editor' ||
    role === 'content_editor' ||
    role === 'course_manager' ||
    role === 'instructor'
  ) {
    return {
      canAccessAdmin: true,
      canCreate: true,
      canEditAny: true,
      canDeleteAny: false,
      canManageSettings: false,
      canModerateComments: false,
      canViewDrafts: true
    };
  }

  if (role === 'moderator') {
    return {
      canAccessAdmin: true,
      canCreate: false,
      canEditAny: false,
      canDeleteAny: false,
      canManageSettings: false,
      canModerateComments: true,
      canViewDrafts: false
    };
  }

  if (role === 'support_agent' || role === 'assistant_instructor') {
    return {
      canAccessAdmin: true,
      canCreate: false,
      canEditAny: false,
      canDeleteAny: false,
      canManageSettings: false,
      canModerateComments: false,
      canViewDrafts: true
    };
  }

  return {
    canAccessAdmin: false,
    canCreate: false,
    canEditAny: false,
    canDeleteAny: false,
    canManageSettings: false,
    canModerateComments: false,
    canViewDrafts: false
  };
}

export function getRoleLabel(role) {
  const labels = {
    super_admin: (typeof document!=='undefined'&&document.documentElement.lang==='en'?'Super Admin (Full Permissions)':'المدير العام الأعلى (صلاحيات كاملة)'),
    admin: 'مدير المنصة (صلاحيات كاملة)',
    course_manager: 'مدير الكورسات',
    instructor: 'مدرس',
    assistant_instructor: 'مساعد مدرس',
    content_editor: 'محرر محتوى',
    editor: 'محررة مقالات (بدون حذف أو إعدادات)',
    moderator: 'مشرف مجتمع',
    support_agent: 'دعم فني',
    student: 'طالب / عضو مسجل'
  };
  return labels[role] || 'عضو مسجل';
}

function mapAuthErrorToArabic(message) {
  const msg = String(message || '').toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  }
  if (msg.includes('user already registered') || msg.includes('already been registered')) {
    return 'هذا البريد الإلكتروني مسجل بالفعل، يمكنك تسجيل الدخول مباشرة.';
  }
  if (msg.includes('password should be at least')) {
    return 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.';
  }
  if (msg.includes('email not confirmed')) {
    return 'يرجى تأكيد بريدك الإلكتروني أولًا من الرسالة المرسلة إليك.';
  }
  if (msg.includes('too many requests')) {
    return 'محاولات كثيرة متتالية، انتظر قليلًا ثم حاول مرة أخرى.';
  }
  return 'تعذر إتمام العملية حاليًا، تأكد من البيانات والاتصال بالإنترنت.';
}

export async function fetchUserProfileRemote(authUser) {
  if (!authUser || !isSupabaseConfigured || !supabase) return null;

  const fallbackName =
    authUser.user_metadata?.full_name ||
    authUser.user_metadata?.name ||
    authUser.email?.split('@')[0] ||
    'مستخدم';

  let { data: profile, error } = await supabase
    .from('profiles')
    .select('user_id, name, bio, role, role_label, permissions, updated_at')
    .eq('user_id', authUser.id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching profile:', error.message);
  }

  if (!profile && !error) {
    const defaultRole = 'student';
    const defaultProfile = {
      user_id: authUser.id,
      name: fallbackName,
      bio: '',
      role: defaultRole,
      role_label: getRoleLabel(defaultRole),
      permissions: getCapabilitiesForRole(defaultRole)
    };

    const { data: insertedProfile, error: insertError } = await supabase
      .from('profiles')
      .upsert(defaultProfile, { onConflict: 'user_id' })
      .select('user_id, name, bio, role, role_label, permissions, updated_at')
      .maybeSingle();

    if (!insertError && insertedProfile) {
      profile = insertedProfile;
    }
  }

  const role = profile?.role || 'student';
  const name = profile?.name || fallbackName;
  const defaultCaps = getCapabilitiesForRole(role);
  const dbCaps =
    profile?.permissions && typeof profile.permissions === 'object' ? profile.permissions : {};

  return {
    id: authUser.id,
    email: authUser.email || '',
    name,
    role,
    roleLabel: profile?.role_label || getRoleLabel(role),
    bio: profile?.bio || '',
    avatarText: name.trim().charAt(0) || 'م',
    capabilities: { ...defaultCaps, ...dbCaps }
  };
}

export async function signInRemote(email, password) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      message: 'إعدادات Supabase غير مفعلة في ملف .env.local.',
      error: 'إعدادات Supabase غير مفعلة في ملف .env.local.'
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(email || '').trim().toLowerCase(),
    password
  });

  if (error) {
    const arabicError = mapAuthErrorToArabic(error.message);
    return { ok: false, message: arabicError, error: arabicError };
  }

  const userProfile = await fetchUserProfileRemote(data.user);
  return { ok: true, user: userProfile, session: data.session };
}

export async function signUpRemote({ name, email, password }) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      message: 'إعدادات Supabase غير مفعلة في ملف .env.local.',
      error: 'إعدادات Supabase غير مفعلة في ملف .env.local.'
    };
  }

  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: {
        name: cleanName,
        full_name: cleanName
      }
    }
  });

  if (error) {
    const arabicError = mapAuthErrorToArabic(error.message);
    return { ok: false, message: arabicError, error: arabicError };
  }

  if (!data?.session) {
    return {
      ok: true,
      requiresEmailConfirmation: true,
      message: 'تم إنشاء الحساب بنجاح! راجع بريدك الإلكتروني لتأكيد الحساب ثم سجل الدخول.'
    };
  }

  const userProfile = await fetchUserProfileRemote(data.user);
  return {
    ok: true,
    requiresEmailConfirmation: false,
    user: userProfile,
    message: 'تم إنشاء الحساب وتسجيل الدخول بنجاح!'
  };
}

export async function signOutRemote() {
  writeStorage(STORAGE_KEYS.USER, null);
  if (!isSupabaseConfigured || !supabase) return { ok: true };

  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error('Error signing out:', error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function getSessionUserRemote() {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error || !data?.session?.user) return null;
  return fetchUserProfileRemote(data.session.user);
}

export function onAuthStateChangeRemote(callback) {
  if (!isSupabaseConfigured || !supabase) {
    return () => {};
  }

  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    if (session?.user) {
      // تأخير لحظي (0ms) لتجنب تعليق قفل الجلسة في supabase-js v2
      setTimeout(async () => {
        const userProfile = await fetchUserProfileRemote(session.user);
        callback(userProfile);
      }, 0);
    } else {
      callback(null);
    }
  });

  return () => {
    data?.subscription?.unsubscribe();
  };
}

export async function updateProfileRemote(userId, updates) {
  if (!isSupabaseConfigured || !supabase || !userId) return { ok: false };

  const payload = { updated_at: new Date().toISOString() };
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.bio !== undefined) payload.bio = updates.bio;

  const { error } = await supabase.from('profiles').update(payload).eq('user_id', userId);
  if (error) {
    console.error('Error updating profile:', error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

// ==========================================================================
// دوال المقالات (articles)
// ==========================================================================
function mapArticleRowToClient(row) {
  if (!row) return null;
  return normalizeArticle({
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    status: row.status || 'published',
    authorName: row.author_name || '',
    date: row.date || '',
    readTime: row.read_time || '',
    summary: row.summary || '',
    content: row.content || [],
    formatting: row.formatting || {},
    permissions: row.permissions || {}
  });
}

function mapArticleToDbRow(article) {
  return {
    id: String(article.id),
    slug: article.slug || String(article.id),
    title: article.title || '',
    category: article.category || 'عام',
    status: article.status || 'published',
    author_name: article.authorName || article.author?.name || 'فريق المنصة',
    date: article.date || '',
    read_time: article.readTime || '4 دقائق',
    summary: article.summary || '',
    content: Array.isArray(article.content) ? article.content : [],
    formatting: article.formatting || {},
    permissions: article.permissions || {}
  };
}

export async function fetchArticlesRemote() {
  if (!isSupabaseConfigured || !supabase) {
    const saved = readStorage(STORAGE_KEYS.ARTICLES, null);
    const source = Array.isArray(saved) && saved.length > 0 ? saved : initialArticles;
    return source.map(normalizeArticle);
  }

  const { data, error } = await supabase
    .from('articles')
    .select(
      'id, slug, title, category, status, author_name, date, read_time, summary, content, formatting, permissions, created_at'
    )
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching articles:', error.message);
    const saved = readStorage(STORAGE_KEYS.ARTICLES, null);
    const source = Array.isArray(saved) && saved.length > 0 ? saved : initialArticles;
    return source.map(normalizeArticle);
  }

  if (!Array.isArray(data) || data.length === 0) {
    return initialArticles.map(normalizeArticle);
  }

  return data.map(mapArticleRowToClient).filter(Boolean);
}

export async function createArticleRemote(articleObj) {
  const normalized = normalizeArticle({
    ...articleObj,
    id: articleObj.id || String(Date.now())
  });

  if (!isSupabaseConfigured || !supabase) {
    return { ok: true, article: normalized };
  }

  const dbRow = mapArticleToDbRow(normalized);
  const { data, error } = await supabase
    .from('articles')
    .insert(dbRow)
    .select(
      'id, slug, title, category, status, author_name, date, read_time, summary, content, formatting, permissions, created_at'
    )
    .single();

  if (error) {
    console.error('Error creating article:', error.message);
    return { ok: false, error: 'تعذر حفظ المقال في قاعدة البيانات. تأكد من صلاحياتك.' };
  }

  return { ok: true, article: mapArticleRowToClient(data) };
}

export async function updateArticleRemote(articleId, updates) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: true };
  }

  const dbUpdates = {};
  if (updates.slug !== undefined) dbUpdates.slug = updates.slug;
  if (updates.title !== undefined) dbUpdates.title = updates.title;
  if (updates.category !== undefined) dbUpdates.category = updates.category;
  if (updates.status !== undefined) dbUpdates.status = updates.status;
  if (updates.authorName !== undefined || updates.author?.name !== undefined) {
    dbUpdates.author_name = updates.authorName || updates.author?.name;
  }
  if (updates.date !== undefined) dbUpdates.date = updates.date;
  if (updates.readTime !== undefined) dbUpdates.read_time = updates.readTime;
  if (updates.summary !== undefined) dbUpdates.summary = updates.summary;
  if (updates.content !== undefined) dbUpdates.content = updates.content;
  if (updates.formatting !== undefined) dbUpdates.formatting = updates.formatting;
  if (updates.permissions !== undefined) dbUpdates.permissions = updates.permissions;

  const { data, error } = await supabase
    .from('articles')
    .update(dbUpdates)
    .eq('id', String(articleId))
    .select(
      'id, slug, title, category, status, author_name, date, read_time, summary, content, formatting, permissions, created_at'
    )
    .maybeSingle();

  if (error) {
    console.error('Error updating article:', error.message);
    return { ok: false, error: 'تعذر تحديث المقال في قاعدة البيانات.' };
  }

  return { ok: true, article: data ? mapArticleRowToClient(data) : null };
}

export async function deleteArticleRemote(articleId) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: true };
  }

  const { error } = await supabase.from('articles').delete().eq('id', String(articleId));

  if (error) {
    console.error('Error deleting article:', error.message);
    return { ok: false, error: 'تعذر حذف المقال. تأكد أن حسابك يمتلك صلاحية المدير.' };
  }

  return { ok: true };
}

export async function saveArticlesRemote(articlesList) {
  const normalizedList = (articlesList || []).map(normalizeArticle);
  writeStorage(STORAGE_KEYS.ARTICLES, normalizedList);
  return normalizedList;
}

// ==========================================================================
// دوال التعليقات (comments)
// ==========================================================================
function mapCommentRowToClient(row) {
  const status = row.status || 'approved';
  const author = row.author || 'زائر';
  const text = row.content || '';
  return {
    id: row.id,
    articleId: row.article_id,
    author,
    authorName: author,
    text,
    content: text,
    date: row.date || '',
    status,
    approved: status !== 'hidden',
    rating: 0
  };
}

export async function fetchCommentsRemote() {
  if (!isSupabaseConfigured || !supabase) return [];

  const { data, error } = await supabase
    .from('comments')
    .select('id, article_id, author, content, date, status, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching comments:', error.message);
    return [];
  }

  return (data || []).map(mapCommentRowToClient);
}

export async function createCommentRemote({ articleId, authorName, text, date, status = 'approved' }) {
  const commentId = `c-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const row = {
    id: commentId,
    article_id: String(articleId),
    author: String(authorName || 'زائر').trim(),
    content: String(text || '').trim(),
    date:
      date ||
      new Date().toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
    status
  };

  if (!isSupabaseConfigured || !supabase) {
    return { ok: true, comment: mapCommentRowToClient(row) };
  }

  const { data, error } = await supabase
    .from('comments')
    .insert(row)
    .select('id, article_id, author, content, date, status, created_at')
    .single();

  if (error) {
    console.error('Error creating comment:', error.message);
    return { ok: false, error: 'تعذر إرسال التعليق حالياً، حاول مرة أخرى.' };
  }

  return { ok: true, comment: mapCommentRowToClient(data) };
}

export async function updateCommentStatusRemote(commentId, nextStatus) {
  if (!isSupabaseConfigured || !supabase) return { ok: true };

  const { error } = await supabase
    .from('comments')
    .update({ status: nextStatus })
    .eq('id', String(commentId));

  if (error) {
    console.error('Error moderating comment:', error.message);
    return { ok: false, error: 'تعذر تحديث حالة التعليق. تأكد من صلاحية المدير.' };
  }
  return { ok: true };
}

export async function deleteCommentRemote(commentId) {
  if (!isSupabaseConfigured || !supabase) return { ok: true };

  const { error } = await supabase.from('comments').delete().eq('id', String(commentId));

  if (error) {
    console.error('Error deleting comment:', error.message);
    return { ok: false, error: 'تعذر حذف التعليق. تأكد من صلاحية المدير.' };
  }
  return { ok: true };
}

// ==========================================================================
// دوال إعدادات الموقع (site_settings)
// ==========================================================================
export async function fetchSiteSettingsRemote() {
  if (!isSupabaseConfigured || !supabase) {
    const saved = readStorage(STORAGE_KEYS.SETTINGS, {});
    return mergeSiteSettings(saved);
  }

  const { data, error } = await supabase
    .from('site_settings')
    .select('id, settings, updated_at')
    .eq('id', 'default')
    .maybeSingle();

  if (error) {
    console.error('Error fetching site settings:', error.message);
    const saved = readStorage(STORAGE_KEYS.SETTINGS, {});
    return mergeSiteSettings(saved);
  }

  if (!data?.settings) {
    const saved = readStorage(STORAGE_KEYS.SETTINGS, {});
    return mergeSiteSettings(saved);
  }

  return mergeSiteSettings(data.settings);
}

export async function saveSiteSettingsRemote(settingsObj) {
  const merged = mergeSiteSettings(settingsObj);
  writeStorage(STORAGE_KEYS.SETTINGS, merged);

  if (!isSupabaseConfigured || !supabase) {
    return { ok: true, settings: merged };
  }

  const { error } = await supabase.from('site_settings').upsert(
    {
      id: 'default',
      settings: merged,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'id' }
  );

  if (error) {
    console.error('Error saving site settings:', error.message);
    return { ok: false, error: 'تعذر حفظ إعدادات المنصة في قاعدة البيانات.', settings: merged };
  }

  return { ok: true, settings: merged };
}