import { useEffect, useState } from 'react';
import {
  deleteMediaFile,
  fetchMediaLibrary,
  getMediaAccessUrl,
  uploadMediaFile
} from '../services/mediaService';

const FOLDERS = [
  { id: 'all', label: 'الكل' },
  { id: 'courses', label: 'أغلفة الكورسات' },
  { id: 'lessons', label: 'مرفقات الدروس' },
  { id: 'instructors', label: 'صور المدرسين' },
  { id: 'assignments', label: 'الواجبات' }
];

function formatBytes(bytes) {
  const num = Number(bytes) || 0;
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

export default function MediaLibraryPage() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [folderFilter, setFolderFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [uploadFolder, setUploadFolder] = useState('courses');
  const [isPrivate, setIsPrivate] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  async function loadFiles() {
    setLoading(true);
    const res = await fetchMediaLibrary({ folder: folderFilter, search });
    setLoading(false);
    if (!res.ok && res.error) {
      setErrorMsg(res.error);
      return;
    }
    setFiles(res.files || []);
  }

  useEffect(() => {
    loadFiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [folderFilter, search]);

  async function handleFilesUpload(fileList) {
    const arr = Array.from(fileList || []);
    if (arr.length === 0) return;

    setUploading(true);
    setErrorMsg('');
    setStatusMsg('');

    let successCount = 0;
    for (const file of arr) {
      const res = await uploadMediaFile({
        file,
        folder: uploadFolder,
        isPrivate
      });
      if (!res.ok) {
        setErrorMsg(res.error);
      } else {
        successCount += 1;
      }
    }

    setUploading(false);
    if (successCount > 0) {
      setStatusMsg(`تم رفع ${successCount} ملف بنجاح إلى مكتبة الملفات.`);
      await loadFiles();
    }
  }

  async function handleOpenOrCopy(media, copyOnly = false) {
    const url = await getMediaAccessUrl(media);
    if (!url) {
      setErrorMsg('تعذر توليد رابط الوصول للملف.');
      return;
    }
    if (copyOnly) {
      await navigator.clipboard.writeText(url);
      setStatusMsg(
        media.is_private
          ? 'تم نسخ الرابط الموقّع المؤقت (صالح لمدة ساعة).'
          : 'تم نسخ الرابط العام للملف.'
      );
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  async function handleDelete(media) {
    setErrorMsg('');
    const res = await deleteMediaFile(media);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setStatusMsg(`تم حذف الملف "${media.file_name}".`);
    await loadFiles();
  }

  return (
    <div className="admin-section-card">
      <h2 style={{ marginTop: 0 }}>مكتبة الملفات المركزية (Media Library)</h2>
      <p className="admin-article-meta" style={{ marginTop: '-0.35rem', marginBottom: '1.25rem' }}>
        تُخزَّن الملفات خارج قاعدة البيانات في Supabase Storage مع فحص الامتداد والنوع وحجم الملف.
      </p>

      {errorMsg && <div className="editor-error-box">{errorMsg}</div>}
      {statusMsg && (
        <div className="admin-feedback-banner">
          <span>{statusMsg}</span>
          <button type="button" className="table-action-btn" onClick={() => setStatusMsg('')}>
            ✕
          </button>
        </div>
      )}

      {/* منطقة السحب والإفلات والرفع */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFilesUpload(e.dataTransfer.files);
        }}
        style={{
          border: `2px dashed ${isDragging ? 'var(--primary-sage)' : 'var(--border-subtle)'}`,
          backgroundColor: isDragging ? 'var(--primary-sage-light)' : 'var(--bg-soft)',
          borderRadius: 'var(--radius-md)',
          padding: '1.5rem',
          marginBottom: '1.5rem',
          textAlign: 'center'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
            marginBottom: '1rem'
          }}
        >
          <select
            className="search-input"
            style={{ maxWidth: '210px' }}
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value)}
          >
            {FOLDERS.filter((f) => f.id !== 'all').map((f) => (
              <option key={f.id} value={f.id}>
                مجلد: {f.label}
              </option>
            ))}
          </select>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
            />
            <span>ملف خاص (يُفتح برابط موقّع للمشتركين فقط)</span>
          </label>
        </div>

        <p style={{ margin: '0 0 0.85rem', color: 'var(--text-muted)' }}>
          اسحب الملفات وأفلتها هنا (صور، PDF، Word، PowerPoint، Excel، صوت، فيديو — بحد أقصى 25MB)
        </p>

        <label className="btn-primary" style={{ cursor: 'pointer' }}>
          {uploading ? 'جاري الرفع...' : 'اختيار ملفات للرفع (Upload Files)'}
          <input
            type="file"
            multiple
            hidden
            disabled={uploading}
            onChange={(e) => handleFilesUpload(e.target.files)}
          />
        </label>
      </div>

      {/* البحث والفلترة */}
      <div className="admin-toolbar">
        <input
          type="search"
          className="search-input"
          placeholder="ابحث باسم الملف..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="category-filters">
          {FOLDERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`filter-btn ${folderFilter === f.id ? 'active' : ''}`}
              onClick={() => setFolderFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="empty-state">جاري تحميل المكتبة...</div>
      ) : files.length === 0 ? (
        <div className="empty-state">لا توجد ملفات مرفوعة في هذا التصنيف بعد.</div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>اسم الملف</th>
                <th>المجلد</th>
                <th>النوع والحجم</th>
                <th>الخصوصية</th>
                <th>التاريخ</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {files.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.file_name}</strong>
                  </td>
                  <td>
                    <span className="mini-badge badge-muted">{item.folder}</span>
                  </td>
                  <td className="admin-article-meta">
                    <span dir="ltr">{item.mime_type}</span> • {formatBytes(item.size_bytes)}
                  </td>
                  <td>
                    <span className={`mini-badge ${item.is_private ? 'badge-locked' : 'badge-ok'}`}>
                      {item.is_private ? 'خاص 🔒' : 'عام 🌐'}
                    </span>
                  </td>
                  <td className="admin-article-meta">
                    {new Date(item.created_at).toLocaleDateString('ar-EG')}
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="table-action-btn"
                        onClick={() => handleOpenOrCopy(item, false)}
                      >
                        معاينة
                      </button>
                      <button
                        type="button"
                        className="table-action-btn"
                        onClick={() => handleOpenOrCopy(item, true)}
                      >
                        نسخ الرابط
                      </button>
                      <button
                        type="button"
                        className="table-action-btn danger"
                        onClick={() => handleDelete(item)}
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
  );
}