import { getInitialColorMode, getInitialLanguage, applyThemeAndLangToDom } from '../utils/themeAndLangSync';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { initialArticles, normalizeArticle } from './articlesData';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import {
  createArticleRemote,
  createCommentRemote,
  deleteArticleRemote,
  deleteCommentRemote,
  fetchArticlesRemote,
  fetchCommentsRemote,
  fetchSiteSettingsRemote,
  getCapabilitiesForRole,
  getRoleLabel,
  getSessionUserRemote,
  onAuthStateChangeRemote,
  saveSiteSettingsRemote,
  signInRemote,
  signOutRemote,
  signUpRemote,
  updateArticleRemote,
  updateCommentStatusRemote,
  updateProfileRemote
} from './supabaseBridge';
import {
  DEMO_ACCOUNTS,
  PlatformContext,
  STORAGE_KEYS,
  mergeSiteSettings,
  readStorage,
  writeStorage
} from './platformStore';

const LOCAL_REGISTERED_KEY = 'montessori_registered_accounts_v1';

function attachCommentsToArticles(articlesList, remoteComments) {
  if (!Array.isArray(remoteComments) || remoteComments.length === 0) {
    return articlesList;
  }

  const byArticleId = new Map();
  remoteComments.forEach((comment) => {
    const key = String(comment.articleId);
    if (!byArticleId.has(key)) byArticleId.set(key, []);
    byArticleId.get(key).push(comment);
  });

  return articlesList.map((article) => {
    const matched = byArticleId.get(String(article.id)) || [];
    if (matched.length === 0) return article;
    return normalizeArticle({
      ...article,
      comments: matched
    });
  });
}

export function PlatformProvider({ children }) {
  const [articles, setArticles] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.ARTICLES, null);
    const source = Array.isArray(saved) && saved.length > 0 ? saved : initialArticles;
    return source.map(normalizeArticle);
  });

  const [siteSettings, setSiteSettings] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.SETTINGS, {});
    return mergeSiteSettings(saved);
  });

  const [currentUser, setCurrentUser] = useState(() => {
    if (isSupabaseConfigured) return null;
    return readStorage(STORAGE_KEYS.USER, null);
  });

  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);

  const loadRemoteContent = useCallback(async () => {
    const [remoteArticles, remoteComments, remoteSettings] = await Promise.all([
      fetchArticlesRemote(),
      fetchCommentsRemote(),
      fetchSiteSettingsRemote()
    ]);

    if (Array.isArray(remoteArticles)) {
      setArticles(attachCommentsToArticles(remoteArticles, remoteComments));
    }
    if (remoteSettings) {
      setSiteSettings(remoteSettings);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthLoading(false);
      return;
    }

    let isMounted = true;

    async function initSessionAndData() {
      const userProfile = await getSessionUserRemote();
      if (isMounted) {
        setCurrentUser(userProfile);
        setAuthLoading(false);
      }
      if (isMounted) {
        await loadRemoteContent();
      }
    }

    initSessionAndData();

    const unsubscribe = onAuthStateChangeRemote(async (userProfile) => {
      if (isMounted) {
        setCurrentUser(userProfile);
        setAuthLoading(false);
        await loadRemoteContent();
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [loadRemoteContent]);

  // تطبيق متغيرات الثيم + الوضع الفاتح/الليلي لحظياً على المنصة
  useEffect(() => {
    const root = document.documentElement;
    const b = siteSettings.brand || {};
    const isDark = b.colorMode === 'dark';

    root.dataset.themePreset = b.themePreset || 'natural_montessori';
    root.dataset.themeMode = isDark ? 'dark' : 'light';

    if (b.primaryColor) root.style.setProperty('--primary-sage', b.primaryColor);
    if (b.primaryDark) root.style.setProperty('--primary-sage-dark', b.primaryDark);
    if (b.secondarySage) root.style.setProperty('--secondary-sage', b.secondarySage);
    if (b.primaryLight) root.style.setProperty('--primary-sage-light', b.primaryLight);
    if (b.accentColor) root.style.setProperty('--accent-wood', b.accentColor);
    if (b.accentDark) root.style.setProperty('--accent-wood-dark', b.accentDark);
    if (b.buttonText) root.style.setProperty('--btn-primary-text', b.buttonText);

    if (isDark) {
      root.style.setProperty('--bg-page', '#121A16');
      root.style.setProperty('--bg-surface', '#1A2620');
      root.style.setProperty('--bg-cream', '#22312A');
      root.style.setProperty('--bg-beige', '#2B3D34');
      root.style.setProperty('--bg-soft', '#22312A');
      root.style.setProperty('--text-main', '#E8EFEA');
      root.style.setProperty('--text-muted', '#9FB0A5');
      root.style.setProperty('--border-subtle', '#2E4037');
    } else {
      if (b.pageBg) root.style.setProperty('--bg-page', b.pageBg);
      if (b.surfaceBg) root.style.setProperty('--bg-surface', b.surfaceBg);
      if (b.creamBg) root.style.setProperty('--bg-cream', b.creamBg);
      if (b.beigeBg) root.style.setProperty('--bg-beige', b.beigeBg);
      if (b.softBg) root.style.setProperty('--bg-soft', b.softBg);
      if (b.textMain) root.style.setProperty('--text-main', b.textMain);
      if (b.textMuted) root.style.setProperty('--text-muted', b.textMuted);
      if (b.borderColor) root.style.setProperty('--border-subtle', b.borderColor);
    }
  }, [siteSettings.brand]);

  const authEnabled = siteSettings.authSettings?.enableAuthSystem !== false;
  const isAuthenticated = Boolean(currentUser);

  const hasPermission = useCallback(
    (permissionKey) => {
      if (!authEnabled) return true;
      if (!currentUser) return false;
      return Boolean(currentUser.capabilities?.[permissionKey]);
    },
    [authEnabled, currentUser]
  );

  const canAccessAdmin = !authEnabled || hasPermission('canAccessAdmin');
  const canViewDrafts =
    !authEnabled ||
    Boolean(siteSettings.authSettings?.allowGuestPreviewDrafts) ||
    hasPermission('canViewDrafts');

  const loginWithCredentials = useCallback(async (email, password) => {
    if (isSupabaseConfigured) {
      const result = await signInRemote(email, password);
      if (result.ok && result.user) {
        setCurrentUser(result.user);
      }
      return result;
    }

    const cleanEmail = String(email || '').trim().toLowerCase();
    const localRegistered = readStorage(LOCAL_REGISTERED_KEY, []);
    const allAccounts = [...DEMO_ACCOUNTS, ...(Array.isArray(localRegistered) ? localRegistered : [])];

    const matched = allAccounts.find(
      (acc) => acc.email.toLowerCase() === cleanEmail && acc.password === password
    );

    if (!matched) {
      const msg = 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
      return { ok: false, message: msg, error: msg };
    }

    const { password: _removed, ...safeUser } = matched;
    setCurrentUser(safeUser);
    writeStorage(STORAGE_KEYS.USER, safeUser);
    return { ok: true, user: safeUser };
  }, []);

  const registerAccount = useCallback(async ({ name, email, password }) => {
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();

    if (!cleanName || cleanName.length < 2) {
      const msg = 'يرجى كتابة الاسم الكامل (حرفين على الأقل).';
      return { ok: false, message: msg, error: msg };
    }
    if (!password || password.length < 6) {
      const msg = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.';
      return { ok: false, message: msg, error: msg };
    }

    if (isSupabaseConfigured) {
      const result = await signUpRemote({ name: cleanName, email: cleanEmail, password });
      if (result.ok && result.user) {
        setCurrentUser(result.user);
      }
      return result;
    }

    const localRegistered = readStorage(LOCAL_REGISTERED_KEY, []);
    const existingList = Array.isArray(localRegistered) ? localRegistered : [];
    const allAccounts = [...DEMO_ACCOUNTS, ...existingList];

    if (allAccounts.some((acc) => acc.email.toLowerCase() === cleanEmail)) {
      const msg = 'هذا البريد الإلكتروني مسجل بالفعل.';
      return { ok: false, message: msg, error: msg };
    }

    const newAccount = {
      id: `student-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      password,
      role: 'student',
      roleLabel: getRoleLabel('student'),
      bio: '',
      avatarText: cleanName.charAt(0) || 'م',
      capabilities: getCapabilitiesForRole('student')
    };

    writeStorage(LOCAL_REGISTERED_KEY, [...existingList, newAccount]);
    const { password: _removed, ...safeUser } = newAccount;
    setCurrentUser(safeUser);
    writeStorage(STORAGE_KEYS.USER, safeUser);

    return {
      ok: true,
      requiresEmailConfirmation: false,
      user: safeUser,
      message: 'تم إنشاء الحساب وتسجيل الدخول بنجاح!'
    };
  }, []);

  const loginAsDemoRole = useCallback((role) => {
    if (isSupabaseConfigured) {
      const msg = 'الدخول التجريبي معطل أثناء تفعيل Supabase. استخدم بريد وكلمة مرور الحساب.';
      return { ok: false, message: msg, error: msg };
    }
    const matched = DEMO_ACCOUNTS.find((acc) => acc.role === role) || DEMO_ACCOUNTS[0];
    const { password: _removed, ...safeUser } = matched;
    setCurrentUser(safeUser);
    writeStorage(STORAGE_KEYS.USER, safeUser);
    return { ok: true, user: safeUser };
  }, []);

  const logout = useCallback(async () => {
    setCurrentUser(null);
    writeStorage(STORAGE_KEYS.USER, null);
    if (isSupabaseConfigured) {
      await signOutRemote();
    }
  }, []);

  const createArticle = useCallback(async (newArticleData) => {
    const nextId = String(newArticleData.id || Date.now());
    const normalized = normalizeArticle({
      ...newArticleData,
      id: nextId
    });

    if (isSupabaseConfigured) {
      const result = await createArticleRemote(normalized);
      if (!result.ok) return result;
      setArticles((prev) => [result.article, ...prev]);
      return { ok: true, article: result.article };
    }

    setArticles((prev) => {
      const updated = [normalized, ...prev];
      writeStorage(STORAGE_KEYS.ARTICLES, updated);
      return updated;
    });
    return { ok: true, article: normalized };
  }, []);

  const updateArticle = useCallback(async (articleId, updates) => {
    if (isSupabaseConfigured) {
      const result = await updateArticleRemote(articleId, updates);
      if (!result.ok) return result;

      setArticles((prev) =>
        prev.map((item) => {
          if (String(item.id) !== String(articleId)) return item;
          return result.article
            ? { ...result.article, comments: item.comments }
            : normalizeArticle({ ...item, ...updates, id: item.id });
        })
      );
      return { ok: true };
    }

    setArticles((prev) => {
      const updated = prev.map((item) =>
        String(item.id) === String(articleId)
          ? normalizeArticle({ ...item, ...updates, id: item.id })
          : item
      );
      writeStorage(STORAGE_KEYS.ARTICLES, updated);
      return updated;
    });
    return { ok: true };
  }, []);

  const deleteArticle = useCallback(async (articleId) => {
    if (isSupabaseConfigured) {
      const result = await deleteArticleRemote(articleId);
      if (!result.ok) return result;

      setArticles((prev) => prev.filter((item) => String(item.id) !== String(articleId)));
      return { ok: true };
    }

    setArticles((prev) => {
      const updated = prev.filter((item) => String(item.id) !== String(articleId));
      writeStorage(STORAGE_KEYS.ARTICLES, updated);
      return updated;
    });
    return { ok: true };
  }, []);

  const addComment = useCallback(async (articleId, { authorName, text, requiresApproval = false }) => {
    const status = requiresApproval ? 'hidden' : 'approved';
    const result = await createCommentRemote({
      articleId,
      authorName,
      text,
      status
    });

    if (!result.ok) return result;

    setArticles((prev) => {
      const updated = prev.map((article) => {
        if (String(article.id) !== String(articleId)) return article;
        const currentComments = Array.isArray(article.comments) ? article.comments : [];
        return normalizeArticle({
          ...article,
          comments: [result.comment, ...currentComments]
        });
      });
      if (!isSupabaseConfigured) {
        writeStorage(STORAGE_KEYS.ARTICLES, updated);
      }
      return updated;
    });

    return { ok: true, comment: result.comment };
  }, []);

  const moderateComment = useCallback(async (articleId, commentId, nextStatus) => {
    if (isSupabaseConfigured) {
      const result = await updateCommentStatusRemote(commentId, nextStatus);
      if (!result.ok) return result;
    }

    setArticles((prev) => {
      const updated = prev.map((article) => {
        if (String(article.id) !== String(articleId)) return article;
        const comments = Array.isArray(article.comments) ? article.comments : [];
        const updatedComments = comments.map((comment, idx) => {
          const currentId = comment.id ?? idx;
          if (String(currentId) !== String(commentId)) return comment;
          return {
            ...comment,
            status: nextStatus,
            approved: nextStatus !== 'hidden'
          };
        });
        return normalizeArticle({ ...article, comments: updatedComments });
      });
      if (!isSupabaseConfigured) {
        writeStorage(STORAGE_KEYS.ARTICLES, updated);
      }
      return updated;
    });
    return { ok: true };
  }, []);

  const deleteComment = useCallback(async (articleId, commentId) => {
    if (isSupabaseConfigured) {
      const result = await deleteCommentRemote(commentId);
      if (!result.ok) return result;
    }

    setArticles((prev) => {
      const updated = prev.map((article) => {
        if (String(article.id) !== String(articleId)) return article;
        const comments = Array.isArray(article.comments) ? article.comments : [];
        const filteredComments = comments.filter(
          (comment, idx) => String(comment.id ?? idx) !== String(commentId)
        );
        return normalizeArticle({ ...article, comments: filteredComments });
      });
      if (!isSupabaseConfigured) {
        writeStorage(STORAGE_KEYS.ARTICLES, updated);
      }
      return updated;
    });
    return { ok: true };
  }, []);

  const updateSiteSettings = useCallback(async (partialSettings) => {
    let nextSettings = null;

    setSiteSettings((prev) => {
      nextSettings = mergeSiteSettings({
        ...prev,
        ...partialSettings,
        brand: {
          ...prev.brand,
          ...(partialSettings.brand || {})
        },
        headerSettings: {
          ...prev.headerSettings,
          ...(partialSettings.headerSettings || {})
        },
        homepageSettings: {
          ...prev.homepageSettings,
          ...(partialSettings.homepageSettings || {})
        },
        images: {
          ...prev.images,
          ...(partialSettings.images || {})
        },
        footerLinks: {
          ...prev.footerLinks,
          ...(partialSettings.footerLinks || {})
        },
        authSettings: {
          ...prev.authSettings,
          ...(partialSettings.authSettings || {})
        },
        engagementSettings: {
          ...prev.engagementSettings,
          ...(partialSettings.engagementSettings || {})
        }
      });
      writeStorage(STORAGE_KEYS.SETTINGS, nextSettings);
      return nextSettings;
    });

    if (isSupabaseConfigured && nextSettings) {
      return saveSiteSettingsRemote(nextSettings);
    }

    return { ok: true, settings: nextSettings };
  }, []);

  const updateAdminProfile = useCallback(async (profileUpdates) => {
    let userIdToUpdate = null;
    let nextPayload = null;

    setCurrentUser((prev) => {
      if (!prev) return prev;
      const nextName = profileUpdates.name ?? prev.name;
      const nextAvatar =
        profileUpdates.avatarText || nextName.trim().charAt(0) || prev.avatarText;
      userIdToUpdate = prev.id;
      nextPayload = { ...profileUpdates, name: nextName, avatarText: nextAvatar };
      const updated = { ...prev, ...nextPayload };
      if (!isSupabaseConfigured) {
        writeStorage(STORAGE_KEYS.USER, updated);
      }
      return updated;
    });

    if (isSupabaseConfigured && userIdToUpdate && nextPayload) {
      await updateProfileRemote(userIdToUpdate, nextPayload);
    }
  }, []);

  const resetDemoData = useCallback(() => {
    const freshArticles = initialArticles.map(normalizeArticle);
    const freshSettings = mergeSiteSettings({});
    setArticles(freshArticles);
    setSiteSettings(freshSettings);
    writeStorage(STORAGE_KEYS.ARTICLES, freshArticles);
    writeStorage(STORAGE_KEYS.SETTINGS, freshSettings);
  }, []);

  const value = useMemo(
    () => ({
      articles,
      siteSettings,
      currentUser,
      authLoading,
      isSupabaseMode: isSupabaseConfigured,
      authEnabled,
      isAuthenticated,
      canAccessAdmin,
      canViewDrafts,
      hasPermission,
      login: loginWithCredentials,
      loginWithCredentials,
      registerAccount,
      signup: registerAccount,
      loginAsDemoRole,
      logout,
      refreshArticles: loadRemoteContent,
      createArticle,
      updateArticle,
      deleteArticle,
      addComment,
      moderateComment,
      deleteComment,
      updateSiteSettings,
      updateAdminProfile,
      resetDemoData
    }),
    [
      articles,
      siteSettings,
      currentUser,
      authLoading,
      authEnabled,
      isAuthenticated,
      canAccessAdmin,
      canViewDrafts,
      hasPermission,
      loginWithCredentials,
      registerAccount,
      loginAsDemoRole,
      logout,
      loadRemoteContent,
      createArticle,
      updateArticle,
      deleteArticle,
      addComment,
      moderateComment,
      deleteComment,
      updateSiteSettings,
      updateAdminProfile,
      resetDemoData
    ]
  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}