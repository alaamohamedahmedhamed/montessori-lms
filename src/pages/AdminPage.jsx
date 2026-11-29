import { getPlatformIdentity } from '../modules/lms/services/identitySyncService';
import WhatsAppContactBar from '../modules/lms/admin/WhatsAppContactBar';
import {useMemo, useState, useEffect} from 'react';
import { Link } from 'react-router-dom';
import { usePlatform } from '../data/platformStore';
import ConfirmModal from '../components/ConfirmModal';
import ArticleEditor from '../components/ArticleEditor';
import RolesPermissionsPage from '../modules/lms/admin/RolesPermissionsPage';
import CourseManagementPage from '../modules/lms/admin/CourseManagementPage';
import EnrollmentsPage from '../modules/lms/admin/EnrollmentsPage';
import MediaLibraryPage from '../modules/lms/admin/MediaLibraryPage';
import CourseAnalyticsPage from '../modules/lms/admin/CourseAnalyticsPage';
import AssessmentsPage from '../modules/lms/admin/AssessmentsPage';
import PlatformControlsPage from '../modules/lms/admin/PlatformControlsPage';
import JourneyAndCouponsControls from '../modules/lms/admin/JourneyAndCouponsControls';
import PaymentMethodsControlPanel from '../modules/lms/admin/PaymentMethodsControlPanel';
import WebsiteBuilderPage from '../modules/lms/admin/WebsiteBuilderPage';
import CourseReviewQueuePage from '../modules/lms/admin/CourseReviewQueuePage';
import FinanceOrdersPage from '../modules/lms/admin/FinanceOrdersPage';
import SupportTicketsPage from '../modules/lms/pages/SupportTicketsPage';
import AdminOverviewHub from '../modules/lms/admin/AdminOverviewHub';
import AdminSidebarNav from '../modules/lms/admin/AdminSidebarNav';
import InstructorApplicationsPanel from '../modules/lms/admin/InstructorApplicationsPanel';
import PayoutsAndReceiptsPanel from '../modules/lms/admin/PayoutsAndReceiptsPanel';
import NotificationSettingsPanel from '../modules/lms/admin/NotificationSettingsPanel';
import SupportInstantNotifierPanel from '../modules/lms/admin/SupportInstantNotifierPanel';
import ActivityAuditLogPage from '../modules/lms/admin/ActivityAuditLogPage';
import PlatformIdentityPanel from '../modules/lms/admin/PlatformIdentityPanel';
import QuickRoleAndUserAssignBar from '../modules/lms/admin/QuickRoleAndUserAssignBar';

const FONT_LABELS = {
  Cairo: 'Cairo',
  'IBM Plex Sans Arabic': 'IBM Plex'
};

function buildSettingsFormState(siteSettings) {
  return {
    siteName: siteSettings.brand?.name || siteSettings.siteName || 'منصة منتسوري',
    tagline: siteSettings.brand?.tagline || siteSettings.tagline || '',
    email: siteSettings.email || 'info@montessori.com',
    primaryColor: siteSettings.brand?.primaryColor || '#52683a',
    accentColor: siteSettings.brand?.accentColor || '#b07d4f',
    enableAuthSystem: siteSettings.authSettings?.enableAuthSystem !== false,
    allowGuestPreviewDrafts: Boolean(siteSettings.authSettings?.allowGuestPreviewDrafts),
    enableComments: siteSettings.engagementSettings?.enableComments !== false,
    enableRatings: siteSettings.engagementSettings?.enableRatings !== false
  };
}

function SiteSettingsForm({ siteSettings, canManageSettings, currentUser, onSave }) {
  const [settingsForm, setSettingsForm] = useState(() =>
    buildSettingsFormState(siteSettings)
  );

  function handleSubmit(event) {
    event.preventDefault();
    if (!canManageSettings) return;
    onSave(settingsForm);
  }

  return (
    <div className="admin-section-card">
      <h2 style={{ marginTop: 0 }}>إعدادات الهوية البصرية ونظام الصلاحيات</h2>

      {!canManageSettings ? (
        <div className="editor-error-box">
          حسابك الحالي ({currentUser?.roleLabel}) لا يمتلك صلاحية تعديل إعدادات المنصة والهوية
          (canManageSettings). يمكنك معاينة الإعدادات فقط.
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="editor-form">
        <div className="editor-grid-2">
          <div style={{ display: "none" }} className="form-group">
            <label htmlFor="site-name">اسم المنصة (يظهر في الهيدر وملفات PDF)</label>
            <input
              id="site-name"
              type="text"
              className="search-input"
              disabled={!canManageSettings}
              value={settingsForm.siteName}
              onChange={(e) =>
                setSettingsForm((prev) => ({ ...prev, siteName: e.target.value }))
              }
            />
          </div>

          <div style={{ display: "none" }} className="form-group">
            <label htmlFor="site-email">البريد الرسمي للمنصة</label>
            <input
              id="site-email"
              type="email"
              dir="ltr"
              className="search-input"
              disabled={!canManageSettings}
              value={settingsForm.email}
              onChange={(e) =>
                setSettingsForm((prev) => ({ ...prev, email: e.target.value }))
              }
            />
          </div>
        </div>

        <div style={{ display: "none" }} className="form-group">
          <label htmlFor="site-tagline">الشعار الوصفي للمنصة (Tagline)</label>
          <input
            id="site-tagline"
            type="text"
            className="search-input"
            disabled={!canManageSettings}
            value={settingsForm.tagline}
            onChange={(e) =>
              setSettingsForm((prev) => ({ ...prev, tagline: e.target.value }))
            }
          />
        </div>

        <div className="editor-grid-2">
          <div className="form-group">
            <label htmlFor="brand-primary">اللون الأساسي للمنصة (--primary-sage)</label>
            <div className="color-picker-row">
              <input
                id="brand-primary"
                type="color"
                disabled={!canManageSettings}
                value={settingsForm.primaryColor}
                onChange={(e) =>
                  setSettingsForm((prev) => ({ ...prev, primaryColor: e.target.value }))
                }
              />
              <span dir="ltr">{settingsForm.primaryColor}</span>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="brand-accent">اللون الدافئ الثانوي (--accent-wood)</label>
            <div className="color-picker-row">
              <input
                id="brand-accent"
                type="color"
                disabled={!canManageSettings}
                value={settingsForm.accentColor}
                onChange={(e) =>
                  setSettingsForm((prev) => ({ ...prev, accentColor: e.target.value }))
                }
              />
              <span dir="ltr">{settingsForm.accentColor}</span>
            </div>
          </div>
        </div>

        <fieldset className="editor-fieldset">
          <legend>التحكم بالصلاحيات والتفاعل</legend>

          <div className="editor-checks-grid">
            <label className="checkbox-row">
              <input
                type="checkbox"
                disabled={!canManageSettings}
                checked={settingsForm.enableAuthSystem}
                onChange={(e) =>
                  setSettingsForm((prev) => ({
                    ...prev,
                    enableAuthSystem: e.target.checked
                  }))
                }
              />
              <span>تفعيل قفل الدخول والصلاحيات على لوحة الإدارة</span>
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                disabled={!canManageSettings}
                checked={settingsForm.allowGuestPreviewDrafts}
                onChange={(e) =>
                  setSettingsForm((prev) => ({
                    ...prev,
                    allowGuestPreviewDrafts: e.target.checked
                  }))
                }
              />
              <span>السماح للزوار بمعاينة المقالات المسودة</span>
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                disabled={!canManageSettings}
                checked={settingsForm.enableComments}
                onChange={(e) =>
                  setSettingsForm((prev) => ({
                    ...prev,
                    enableComments: e.target.checked
                  }))
                }
              />
              <span>تفعيل التعليقات في صفحات المقالات</span>
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                disabled={!canManageSettings}
                checked={settingsForm.enableRatings}
                onChange={(e) =>
                  setSettingsForm((prev) => ({
                    ...prev,
                    enableRatings: e.target.checked
                  }))
                }
              />
              <span>تفعيل تقييم النجوم للمقالات</span>
            </label>
          </div>
        </fieldset>

        <div className="modal-actions">
          <button
            type="submit"
            className="btn-primary"
            disabled={!canManageSettings}
          >
            حفظ إعدادات المنصة
          </button>
        </div>
      </form>
    </div>
  );
}

function AdminProfileForm({ currentUser, onSave }) {
  const [profileForm, setProfileForm] = useState(() => ({
    name: currentUser?.name || '',
    bio: currentUser?.bio || ''
  }));

  function handleSubmit(event) {
    event.preventDefault();
    const cleanName = profileForm.name.trim();
    if (!cleanName) return;

    onSave({
      name: cleanName,
      bio: profileForm.bio.trim()
    });
  }

  return (
    <form onSubmit={handleSubmit} className="editor-form" style={{ marginBottom: '2rem' }}>
      <div className="editor-grid-2">
        <div className="form-group">
          <label htmlFor="admin-name">الاسم المعروض</label>
          <input
            id="admin-name"
            type="text"
            className="search-input"
            value={profileForm.name}
            onChange={(e) =>
              setProfileForm((prev) => ({ ...prev, name: e.target.value }))
            }
          />
        </div>

        <div className="form-group">
          <label>البريد والدور الوظيفي</label>
          <input
            type="text"
            className="search-input"
            disabled
            value={`${currentUser.email} — ${currentUser.roleLabel}`}
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="admin-bio">نبذة تعريفية</label>
        <textarea
          id="admin-bio"
          rows="2"
          className="search-input"
          value={profileForm.bio}
          onChange={(e) =>
            setProfileForm((prev) => ({ ...prev, bio: e.target.value }))
          }
        />
      </div>

      <div className="modal-actions">
        <button type="submit" className="btn-primary">
          تحديث بيانات الحساب
        </button>
      </div>
    </form>
  );
}

export default function AdminPage() {
  const {
    articles,
    siteSettings,
    currentUser,
    hasPermission,
    createArticle,
    updateArticle,
    deleteArticle,
    moderateComment,
    deleteComment,
    updateSiteSettings,
    updateAdminProfile,
    resetDemoData,
    logout
  } = usePlatform();

  const [activeTab, setActiveTab] = useState('overview');
  useEffect(() => {
    const name = siteSettings?.brand?.name || siteSettings?.siteName || 'منصة منتسوري';
    if (typeof document !== 'undefined') document.title = `لوحة الإدارة | ${name}`;
  }, [siteSettings]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [commentFilter, setCommentFilter] = useState('all');

  const [articleToDelete, setArticleToDelete] = useState(null);
  const [commentToDelete, setCommentToDelete] = useState(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [settingsVersion, setSettingsVersion] = useState(0);
  const [feedbackMessage, setFeedbackMessage] = useState('');

  const canCreateUser = hasPermission('canCreate');
  const canEditUser = hasPermission('canEditAny');
  const canDeleteUser = hasPermission('canDeleteAny');
  const canModerateComments = hasPermission('canModerateComments');
  const canManageSettings = hasPermission('canManageSettings');

  function canEditArticle(article) {
    return canEditUser && article.permissions?.canEdit !== false;
  }

  function canDeleteArticle(article) {
    return canDeleteUser && article.permissions?.canDelete !== false;
  }

  const allComments = useMemo(() => {
    const list = [];
    articles.forEach((article) => {
      const comments = Array.isArray(article.comments) ? article.comments : [];
      comments.forEach((comment, idx) => {
        list.push({
          commentId: comment.id ?? idx,
          articleId: article.id,
          articleTitle: article.title,
          articleSlug: article.slug || article.id,
          author: comment.author || comment.authorName || comment.name || 'زائر',
          text: comment.text || comment.content || '',
          date: comment.date || '',
          status: comment.status || 'approved'
        });
      });
    });
    return list;
  }, [articles]);

  const filteredComments = useMemo(() => {
    if (commentFilter === 'all') return allComments;
    return allComments.filter((c) => c.status === commentFilter);
  }, [allComments, commentFilter]);

  const stats = useMemo(() => {
    const publishedCount = articles.filter((a) => (a.status || 'published') === 'published').length;
    const draftCount = articles.filter((a) => a.status === 'draft').length;
    return {
      total: articles.length,
      published: publishedCount,
      drafts: draftCount,
      comments: allComments.length
    };
  }, [articles, allComments.length]);

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return articles.filter((article) => {
      const articleStatus = article.status || 'published';
      const matchesStatus = statusFilter === 'all' || articleStatus === statusFilter;
      const matchesQuery =
        !query ||
        article.title?.toLowerCase().includes(query) ||
        article.category?.toLowerCase().includes(query) ||
        article.authorName?.toLowerCase().includes(query);

      return matchesStatus && matchesQuery;
    });
  }, [articles, searchQuery, statusFilter]);

  async function handleToggleStatus(article) {
    if (!canEditArticle(article)) return;
    const currentStatus = article.status || 'published';
    const nextStatus = currentStatus === 'published' ? 'draft' : 'published';

    const result = await updateArticle(article.id, { status: nextStatus });
    if (result?.ok === false) {
      setFeedbackMessage(result.error || 'تعذر تحديث حالة المقال.');
      return;
    }

    setFeedbackMessage(
      nextStatus === 'published'
        ? `تم نشر مقال "${article.title}" بنجاح.`
        : `تم تحويل مقال "${article.title}" إلى مسودة.`
    );
  }

  async function handleConfirmDeleteArticle() {
    if (!articleToDelete || !canDeleteArticle(articleToDelete)) return;

    const deletedTitle = articleToDelete.title;
    const result = await deleteArticle(articleToDelete.id);
    setArticleToDelete(null);

    if (result?.ok === false) {
      setFeedbackMessage(result.error || 'تعذر حذف المقال.');
      return;
    }

    setFeedbackMessage(`تم حذف مقال "${deletedTitle}" نهائياً.`);
  }

  async function handleToggleCommentStatus(item) {
    if (!canModerateComments) return;
    const nextStatus = item.status === 'hidden' ? 'approved' : 'hidden';
    const result = await moderateComment(item.articleId, item.commentId, nextStatus);
    if (result?.ok === false) {
      setFeedbackMessage(result.error || 'تعذر تحديث حالة التعليق.');
      return;
    }

    setFeedbackMessage(
      nextStatus === 'approved'
        ? `تم اعتماد وإظهار تعليق "${item.author}".`
        : `تم إخفاء تعليق "${item.author}".`
    );
  }

  async function handleConfirmDeleteComment() {
    if (!commentToDelete || !canModerateComments) return;
    const result = await deleteComment(commentToDelete.articleId, commentToDelete.commentId);
    setCommentToDelete(null);

    if (result?.ok === false) {
      setFeedbackMessage(result.error || 'تعذر حذف التعليق.');
      return;
    }

    setFeedbackMessage('تم حذف التعليق نهائياً.');
  }

  function handleOpenCreateEditor() {
    if (!canCreateUser) return;
    setActiveTab('articles');
    setEditingArticle(null);
    setIsEditorOpen(true);
    setFeedbackMessage('');
  }

  function handleOpenEditEditor(article) {
    if (!canEditArticle(article)) return;
    setEditingArticle(article);
    setIsEditorOpen(true);
    setFeedbackMessage('');
  }

  function handleCloseEditor() {
    setIsEditorOpen(false);
    setEditingArticle(null);
  }

  async function handleSaveArticle(articlePayload) {
    if (editingArticle) {
      const result = await updateArticle(editingArticle.id, articlePayload);
      if (result?.ok === false) {
        setFeedbackMessage(result.error || 'تعذر تحديث المقال.');
        return;
      }
      setFeedbackMessage(`تم تحديث مقال "${articlePayload.title}" بنجاح.`);
    } else {
      const result = await createArticle(articlePayload);
      if (result?.ok === false) {
        setFeedbackMessage(result.error || 'تعذر إضافة المقال.');
        return;
      }
      setFeedbackMessage(`تم إضافة مقال "${articlePayload.title}" بنجاح.`);
    }
    setIsEditorOpen(false);
    setEditingArticle(null);
  }

  async function handleSaveSettings(formValues) {
    if (!canManageSettings) return;

    const result = await updateSiteSettings({
      siteName: formValues.siteName.trim() || 'منصة منتسوري',
      tagline: formValues.tagline.trim(),
      email: formValues.email.trim() || 'info@montessori.com',
      brand: {
        name: formValues.siteName.trim() || 'منصة منتسوري',
        tagline: formValues.tagline.trim(),
        primaryColor: formValues.primaryColor,
        accentColor: formValues.accentColor
      },
      authSettings: {
        enableAuthSystem: formValues.enableAuthSystem,
        allowGuestPreviewDrafts: formValues.allowGuestPreviewDrafts
      },
      engagementSettings: {
        enableComments: formValues.enableComments,
        enableRatings: formValues.enableRatings
      }
    });

    if (result?.ok === false) {
      setFeedbackMessage(result.error || 'تعذر حفظ إعدادات المنصة في قاعدة البيانات.');
      return;
    }

    setSettingsVersion((v) => v + 1);
    setFeedbackMessage('تم حفظ إعدادات الهوية والصلاحيات وتطبيقها على المنصة فوراً.');
  }

  async function handleSaveProfile(profileUpdates) {
    if (!currentUser) return;
    await updateAdminProfile(profileUpdates);
    setFeedbackMessage('تم تحديث بيانات حساب المسؤول بنجاح.');
  }

  function handleConfirmResetData() {
    resetDemoData();
    setSettingsVersion((v) => v + 1);
    setIsResetModalOpen(false);
    setIsEditorOpen(false);
    setEditingArticle(null);
    setFeedbackMessage('تمت استعادة البيانات والإعدادات الافتراضية للمنصة بنجاح.');
  }

  return (
    <section className="section-container">
      <div className="admin-header-bar">
        <div>
          <span className="category-badge">لوحة الإدارة</span>
          <h1 className="article-read-title">إدارة {siteSettings?.siteName || 'المنصة'}</h1>
          <p className="page-subtitle" style={{ margin: 0 }}>
            مرحباً {currentUser?.name || 'مدير المنصة'} —{' '}
            <strong>{currentUser?.roleLabel || 'صلاحيات كاملة'}</strong>
          </p>
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="btn-primary"
            disabled={!canCreateUser}
            title={!canCreateUser ? 'حسابك لا يملك صلاحية إنشاء مقالات جديدة' : 'إضافة مقال جديد'}
            onClick={handleOpenCreateEditor}
          >
            + إضافة مقال جديد
          </button>
          <Link to="/articles" className="btn-secondary">
            معاينة المكتبة
          </Link>
          {currentUser && (
            <button type="button" className="btn-secondary" onClick={logout}>
              تسجيل الخروج
            </button>
          )}
        </div>
      </div>

      <div className="admin-tabs-bar" role="tablist" aria-label="أقسام لوحة التحكم">
        {[
          { id: 'courses', label: 'إدارة الكورسات (LMS)' },
          { id: 'assessments', label: 'الاختبارات والواجبات' },
          { id: 'enrollments', label: 'الاشتراكات والطلاب' },
          { id: 'media', label: 'مكتبة الملفات (Media)' },
          { id: 'analytics', label: 'التقارير والتحليلات' },
          { id: 'platform_controls', label: 'عناصر المنصة والثيمات' },
  { id: 'website_builder', label: 'منشئ الصفحة الرئيسية (سحب وإفلات)' },
  { id: 'course_reviews', label: 'مراجعة واعتماد الكورسات' },
  { id: 'finance', label: 'الماليات والطلبات والكوبونات' },
  { id: 'support', label: 'تذاكر الدعم الفني' },
          { id: 'rbac', label: 'الأدوار والصلاحيات (RBAC)' },
          { id: 'articles', label: `المقالات (${stats.total})` },
          { id: 'comments', label: `التعليقات (${stats.comments})` },
          { id: 'settings', label: 'الهوية والصلاحيات' },
          { id: 'account', label: 'حسابي' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`filter-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {feedbackMessage && (
        <div className="admin-feedback-banner" role="status">
          <span>{feedbackMessage}</span>
          <button
            type="button"
            className="table-action-btn"
            onClick={() => setFeedbackMessage('')}
            aria-label="إغلاق التنبيه"
          >
            ✕
          </button>
        </div>
      )}

      <div className="admin-pro-shell">
<AdminSidebarNav activeTab={activeTab} onSelectTab={setActiveTab} />
<div className="admin-pro-content">
{activeTab !== 'overview' && (
                  <div className="admin-inner-back-bar" style={{ marginBottom: '14px' }}>
                    <button type="button" className="filter-btn" onClick={() => setActiveTab('overview')}>← رجوع للوحة الرئيسية</button>
                  </div>
                )}
                {activeTab === 'overview' && <AdminOverviewHub onSelectTab={setActiveTab} />}
{activeTab === 'courses' && <CourseManagementPage />}
      {activeTab === 'assessments' && <AssessmentsPage />}
      {activeTab === 'enrollments' && <EnrollmentsPage />}
      {activeTab === 'media' && <MediaLibraryPage />}
      {activeTab === 'analytics' && <CourseAnalyticsPage />}
      {activeTab === 'platform_controls' && <JourneyAndCouponsControls />}
        {activeTab === 'website_builder' && <WebsiteBuilderPage />}
        {activeTab === 'course_reviews' && <CourseReviewQueuePage />}
        {activeTab === 'finance' && (<><FinanceOrdersPage /><PaymentMethodsControlPanel /><PayoutsAndReceiptsPanel /></>)}
        {activeTab === 'support' && (<><SupportTicketsPage embeddedInAdmin /><SupportInstantNotifierPanel /><NotificationSettingsPanel /></>)}
      {activeTab === 'rbac' && (<><QuickRoleAndUserAssignBar /><RolesPermissionsPage /><InstructorApplicationsPanel /></>)}
                {activeTab === 'audit_log' && <ActivityAuditLogPage onBack={() => setActiveTab('overview')} />}

      {activeTab === 'articles' && (
        <>
          <div className="admin-stats-grid">
            <div className="admin-stat-card">
              <span className="admin-stat-label">إجمالي المقالات</span>
              <strong className="admin-stat-value">{stats.total}</strong>
            </div>
            <div className="admin-stat-card">
              <span className="admin-stat-label">المقالات المنشورة</span>
              <strong className="admin-stat-value">{stats.published}</strong>
            </div>
            <div className="admin-stat-card">
              <span className="admin-stat-label">المسودات</span>
              <strong className="admin-stat-value">{stats.drafts}</strong>
            </div>
            <div className="admin-stat-card">
              <span className="admin-stat-label">التعليقات</span>
              <strong className="admin-stat-value">{stats.comments}</strong>
            </div>
          </div>

          {isEditorOpen && (
            <ArticleEditor
              key={editingArticle ? `edit-${editingArticle.id}` : 'create-new'}
              article={editingArticle}
              onSave={handleSaveArticle}
              onCancel={handleCloseEditor}
            />
          )}

          <div className="admin-section-card">
            <div className="admin-toolbar">
              <input
                type="search"
                className="search-input"
                placeholder="ابحث بالعنوان أو التصنيف أو اسم الكاتب..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />

              <div className="category-filters">
                {[
                  { id: 'all', label: 'الكل' },
                  { id: 'published', label: 'منشور' },
                  { id: 'draft', label: 'مسودة' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`filter-btn ${statusFilter === tab.id ? 'active' : ''}`}
                    onClick={() => setStatusFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredArticles.length === 0 ? (
              <div className="empty-state">
                <p>لا توجد مقالات تطابق معايير البحث أو الفلترة الحالية.</p>
              </div>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>المقال</th>
                      <th>التصنيف</th>
                      <th>الحالة</th>
                      <th>الصلاحيات</th>
                      <th>التنسيق</th>
                      <th>الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredArticles.map((article) => {
                      const status = article.status || 'published';
                      const editable = canEditArticle(article);
                      const deletable = canDeleteArticle(article);
                      const fontName =
                        FONT_LABELS[article.formatting?.fontFamily] ||
                        article.formatting?.fontFamily ||
                        'Cairo';
                      const fontSizeLabel =
                        article.formatting?.fontSize === 'large' ? 'كبير' : 'عادي';

                      const editDisabledReason = !canEditUser
                        ? 'دورك الحالي لا يملك صلاحية التعديل'
                        : article.permissions?.canEdit === false
                          ? 'هذا المقال مقفول ضد التعديل من إعدادات المقال'
                          : 'تعديل المقال';

                      const deleteDisabledReason = !canDeleteUser
                        ? 'دورك الحالي لا يملك صلاحية الحذف'
                        : article.permissions?.canDelete === false
                          ? 'هذا المقال محمي ضد الحذف (canDelete: false)'
                          : 'حذف المقال';

                      return (
                        <tr key={article.id}>
                          <td>
                            <div className="admin-article-cell">
                              <Link
                                to={`/articles/${article.slug || article.id}`}
                                className="admin-article-title"
                              >
                                {article.title}
                              </Link>
                              <span className="admin-article-meta">
                                {article.date} • {article.readTime}
                              </span>
                            </div>
                          </td>

                          <td>
                            <span className="category-badge" style={{ marginBottom: 0 }}>
                              {article.category}
                            </span>
                          </td>

                          <td>
                            <span
                              className={`status-pill ${
                                status === 'published' ? 'status-published' : 'status-draft'
                              }`}
                            >
                              {status === 'published' ? 'منشور' : 'مسودة'}
                            </span>
                          </td>

                          <td>
                            <div className="admin-badges-wrap">
                              <span
                                className={`mini-badge ${
                                  article.permissions?.allowDownload ? 'badge-ok' : 'badge-muted'
                                }`}
                              >
                                {article.permissions?.allowDownload ? 'PDF متاح' : 'بدون PDF'}
                              </span>
                              {article.permissions?.allowDownload &&
                                article.permissions?.includeSiteBrandingOnDownload && (
                                  <span className="mini-badge badge-brand">بهوية الموقع</span>
                                )}
                              {article.permissions?.canDelete === false && (
                                <span className="mini-badge badge-locked">محمي من الحذف</span>
                              )}
                            </div>
                          </td>

                          <td>
                            <span className="admin-article-meta">
                              {fontName} • {fontSizeLabel}
                            </span>
                          </td>

                          <td>
                            <div className="table-actions">
                              <button
                                type="button"
                                className="table-action-btn"
                                disabled={!editable}
                                title={editDisabledReason}
                                onClick={() => handleToggleStatus(article)}
                              >
                                {status === 'published' ? 'تحويل لمسودة' : 'نشر'}
                              </button>

                              <button
                                type="button"
                                className="table-action-btn"
                                disabled={!editable}
                                title={editDisabledReason}
                                onClick={() => handleOpenEditEditor(article)}
                              >
                                تعديل
                              </button>

                              <button
                                type="button"
                                className="table-action-btn danger"
                                disabled={!deletable}
                                title={deleteDisabledReason}
                                onClick={() => setArticleToDelete(article)}
                              >
                                حذف
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'comments' && (
        <div className="admin-section-card">
          <div className="admin-toolbar">
            <h2 style={{ margin: 0 }}>إدارة تعليقات القراء</h2>
            <div className="category-filters">
              {[
                { id: 'all', label: `الكل (${allComments.length})` },
                { id: 'approved', label: 'ظاهر' },
                { id: 'hidden', label: 'مخفي' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`filter-btn ${commentFilter === tab.id ? 'active' : ''}`}
                  onClick={() => setCommentFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredComments.length === 0 ? (
            <div className="empty-state">
              <p>لا توجد تعليقات في هذا التصنيف حالياً.</p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>المعلّق</th>
                    <th>نص التعليق</th>
                    <th>المقال</th>
                    <th>الحالة</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredComments.map((item) => (
                    <tr key={`${item.articleId}-${item.commentId}`}>
                      <td>
                        <strong>{item.author}</strong>
                        {item.date && <div className="admin-article-meta">{item.date}</div>}
                      </td>
                      <td>{item.text}</td>
                      <td>
                        <Link
                          to={`/articles/${item.articleSlug}`}
                          className="admin-article-title"
                        >
                          {item.articleTitle}
                        </Link>
                      </td>
                      <td>
                        <span
                          className={`status-pill ${
                            item.status === 'hidden' ? 'status-draft' : 'status-published'
                          }`}
                        >
                          {item.status === 'hidden' ? 'مخفي' : 'ظاهر'}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="table-action-btn"
                            disabled={!canModerateComments}
                            title={
                              !canModerateComments
                                ? 'حسابك لا يملك صلاحية إدارة التعليقات'
                                : 'تغيير حالة ظهور التعليق'
                            }
                            onClick={() => handleToggleCommentStatus(item)}
                          >
                            {item.status === 'hidden' ? 'اعتماد وإظهار' : 'إخفاء'}
                          </button>

                          <button
                            type="button"
                            className="table-action-btn danger"
                            disabled={!canModerateComments}
                            title={
                              !canModerateComments
                                ? 'حسابك لا يملك صلاحية حذف التعليقات'
                                : 'حذف التعليق'
                            }
                            onClick={() => setCommentToDelete(item)}
                          >
                            حذف
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'settings' && (
        <>
<PlatformIdentityPanel siteSettings={siteSettings} onUpdated={() => setSettingsVersion((v) => v + 1)} />
            <WhatsAppContactBar />
            <SiteSettingsForm
          key={`settings-${settingsVersion}`}
          siteSettings={siteSettings}
          canManageSettings={canManageSettings}
          currentUser={currentUser}
          onSave={handleSaveSettings}
        />

</>)}

      {activeTab === 'account' && (
        <div className="admin-section-card">
          <h2 style={{ marginTop: 0 }}>بيانات المسؤول الحالي</h2>

          {currentUser ? (
            <AdminProfileForm
              key={`profile-${currentUser.email || currentUser.name}`}
              currentUser={currentUser}
              onSave={handleSaveProfile}
            />
          ) : (
            <p className="admin-article-meta">
              نظام الدخول معطّل حالياً، لذا تتصفح لوحة الإدارة بصلاحيات مفتوحة.
            </p>
          )}

          <div className="reset-zone-box">
            <div>
              <h3 style={{ margin: '0 0 0.35rem', color: '#9e2a2b' }}>
                استعادة البيانات والإعدادات الافتراضية
              </h3>
              <p className="admin-article-meta" style={{ margin: 0 }}>
                يعيد هذا الزر المقالات والتعليقات وألوان الهوية في التخزين المحلي (localStorage) إلى
                حالتها الافتراضية الأولى لأغراض الاختبار.
              </p>
            </div>

            <button
              type="button"
              className="btn-danger"
              onClick={() => setIsResetModalOpen(true)}
            >
              استعادة البيانات الافتراضية
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(articleToDelete)}
        title="تأكيد حذف المقال"
        message={`هل أنت متأكد من حذف مقال "${articleToDelete?.title || ''}" نهائياً؟ لا يمكن التراجع عن هذا الإجراء.`}
        confirmLabel="نعم، احذف المقال"
        cancelLabel="تراجع"
        onConfirm={handleConfirmDeleteArticle}
        onCancel={() => setArticleToDelete(null)}
      />

      <ConfirmModal
        isOpen={Boolean(commentToDelete)}
        title="تأكيد حذف التعليق"
        message={`هل أنت متأكد من حذف تعليق "${commentToDelete?.author || ''}" نهائياً؟`}
        confirmLabel="نعم، احذف التعليق"
        cancelLabel="تراجع"
        onConfirm={handleConfirmDeleteComment}
        onCancel={() => setCommentToDelete(null)}
      />

      <ConfirmModal
        isOpen={isResetModalOpen}
        title="استعادة البيانات الافتراضية"
        message="سيتم مسح أي تعديلات محلية على المقالات والتعليقات وإعدادات الهوية واستعادة النسخة الافتراضية. هل تريد المتابعة؟"
        confirmLabel="نعم، استعد البيانات"
        cancelLabel="إلغاء"
        onConfirm={handleConfirmResetData}
        onCancel={() => setIsResetModalOpen(false)}
      />
      </div>
    </div>
    </section>
  );
}