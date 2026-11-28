import { useEffect, useState } from 'react';
import {
  LESSON_TYPE_LABELS,
  createLessonRemote,
  createSectionRemote,
  deleteLessonRemote,
  deleteSectionRemote,
  fetchCourseCurriculum,
  reorderLessonsRemote,
  reorderSectionsRemote,
  updateLessonRemote,
  updateSectionRemote
} from '../services/coursesService';

const EMPTY_LESSON = {
  title: '',
  description: '',
  lesson_type: 'video',
  content_text: '',
  video_provider: 'vimeo',
  video_url: '',
  attachment_url: '',
  thumbnail_url: '',
  duration_minutes: 10,
  objectives: '',
  student_notes: '',
  status: 'published',
  is_free_preview: false,
  allow_download: true,
  allow_comments: true,
  allow_qa: true
};

export default function CurriculumBuilder({ courseId }) {
  const [sections, setSections] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [editingSectionId, setEditingSectionId] = useState(null);
  const [editingSectionTitle, setEditingSectionTitle] = useState('');

  const [activeLessonSectionId, setActiveLessonSectionId] = useState(null);
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [lessonForm, setLessonForm] = useState(EMPTY_LESSON);

  const [dragSectionId, setDragSectionId] = useState(null);
  const [dragLessonId, setDragLessonId] = useState(null);

  async function loadCurriculum() {
    if (!courseId) return;
    setLoading(true);
    const res = await fetchCourseCurriculum(courseId);
    setLoading(false);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setSections(res.sections);
    setLessons(res.lessons);
  }

  useEffect(() => {
    loadCurriculum();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  async function handleAddSection(event) {
    event.preventDefault();
    if (!newSectionTitle.trim()) return;
    setErrorMsg('');
    const res = await createSectionRemote({
      course_id: courseId,
      title: newSectionTitle.trim(),
      sort_order: sections.length
    });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setNewSectionTitle('');
    setStatusMsg(`تمت إضافة الوحدة "${res.section.title}".`);
    await loadCurriculum();
  }

  async function handleSaveSectionRename(sectionId) {
    if (!editingSectionTitle.trim()) return;
    const res = await updateSectionRemote(sectionId, { title: editingSectionTitle.trim() });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setEditingSectionId(null);
    setEditingSectionTitle('');
    await loadCurriculum();
  }

  async function handleDeleteSection(section) {
    const res = await deleteSectionRemote(section.id);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setStatusMsg(`تم حذف الوحدة "${section.title}".`);
    await loadCurriculum();
  }

  async function handleDropSection(targetSectionId) {
    if (!dragSectionId || dragSectionId === targetSectionId) return;
    const fromIdx = sections.findIndex((s) => s.id === dragSectionId);
    const toIdx = sections.findIndex((s) => s.id === targetSectionId);
    if (fromIdx < 0 || toIdx < 0) return;

    const reordered = [...sections];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    setSections(reordered);
    setDragSectionId(null);
    await reorderSectionsRemote(reordered);
    setStatusMsg('تم تحديث ترتيب الوحدات بنجاح.');
  }

  function openNewLessonForm(sectionId) {
    setActiveLessonSectionId(sectionId);
    setEditingLessonId(null);
    setLessonForm(EMPTY_LESSON);
    setErrorMsg('');
  }

  function openEditLessonForm(lesson) {
    setActiveLessonSectionId(lesson.section_id);
    setEditingLessonId(lesson.id);
    setLessonForm({
      title: lesson.title || '',
      description: lesson.description || '',
      lesson_type: lesson.lesson_type || 'video',
      content_text: lesson.content_text || '',
      video_provider: lesson.video_provider || 'vimeo',
      video_url: lesson.video_url || '',
      attachment_url: lesson.attachment_url || '',
      thumbnail_url: lesson.thumbnail_url || '',
      duration_minutes: lesson.duration_minutes || 0,
      objectives: lesson.objectives || '',
      student_notes: lesson.student_notes || '',
      status: lesson.status || 'published',
      is_free_preview: Boolean(lesson.is_free_preview),
      allow_download: lesson.allow_download !== false,
      allow_comments: lesson.allow_comments !== false,
      allow_qa: lesson.allow_qa !== false
    });
    setErrorMsg('');
  }

  async function handleSaveLesson(event) {
    event.preventDefault();
    if (!lessonForm.title.trim() || !activeLessonSectionId) return;

    setErrorMsg('');
    const payload = {
      ...lessonForm,
      title: lessonForm.title.trim(),
      duration_minutes: Number(lessonForm.duration_minutes) || 0,
      section_id: activeLessonSectionId,
      course_id: courseId
    };

    if (editingLessonId) {
      const res = await updateLessonRemote(editingLessonId, payload);
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setStatusMsg(`تم تحديث الدرس "${payload.title}".`);
    } else {
      const sectionLessonsCount = lessons.filter((l) => l.section_id === activeLessonSectionId).length;
      const res = await createLessonRemote({ ...payload, sort_order: sectionLessonsCount });
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setStatusMsg(`تمت إضافة الدرس "${payload.title}".`);
    }

    setActiveLessonSectionId(null);
    setEditingLessonId(null);
    setLessonForm(EMPTY_LESSON);
    await loadCurriculum();
  }

  async function handleDuplicateLesson(lesson) {
    const { id: _id, created_at: _c, updated_at: _u, ...rest } = lesson;
    const sectionLessonsCount = lessons.filter((l) => l.section_id === lesson.section_id).length;
    const res = await createLessonRemote({
      ...rest,
      title: `${lesson.title} (نسخة)`,
      sort_order: sectionLessonsCount
    });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setStatusMsg(`تم نسخ الدرس "${lesson.title}".`);
    await loadCurriculum();
  }

  async function handleDeleteLesson(lesson) {
    const res = await deleteLessonRemote(lesson.id);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setStatusMsg(`تم حذف الدرس "${lesson.title}".`);
    await loadCurriculum();
  }

  async function handleMoveLessonToSection(lesson, newSectionId) {
    if (lesson.section_id === newSectionId) return;
    const res = await updateLessonRemote(lesson.id, { section_id: newSectionId });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setStatusMsg(`تم نقل الدرس "${lesson.title}" إلى الوحدة الجديدة.`);
    await loadCurriculum();
  }

  async function handleDropLesson(targetLesson) {
    if (!dragLessonId || dragLessonId === targetLesson.id) return;
    const dragged = lessons.find((l) => l.id === dragLessonId);
    if (!dragged) return;

    const sectionLessons = lessons
      .filter((l) => l.section_id === targetLesson.section_id && l.id !== dragged.id);
    const targetIdx = sectionLessons.findIndex((l) => l.id === targetLesson.id);
    const updatedDragged = { ...dragged, section_id: targetLesson.section_id };
    sectionLessons.splice(targetIdx, 0, updatedDragged);

    setDragLessonId(null);
    await reorderLessonsRemote(sectionLessons);
    setStatusMsg('تم تحديث ترتيب الدروس بنجاح.');
    await loadCurriculum();
  }

  if (loading) {
    return <div className="empty-state">جاري تحميل وحدات ودروس الكورس...</div>;
  }

  return (
    <div>
      {errorMsg && <div className="editor-error-box">{errorMsg}</div>}
      {statusMsg && (
        <div className="admin-feedback-banner">
          <span>{statusMsg}</span>
          <button type="button" className="table-action-btn" onClick={() => setStatusMsg('')}>
            ✕
          </button>
        </div>
      )}

      <form
        onSubmit={handleAddSection}
        style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}
      >
        <input
          type="text"
          className="search-input"
          style={{ flex: 1, minWidth: '240px' }}
          placeholder="اسم الوحدة التعليمية الجديدة (مثال: الوحدة الأولى — مبادئ المونتيسوري)"
          value={newSectionTitle}
          onChange={(e) => setNewSectionTitle(e.target.value)}
        />
        <button type="submit" className="btn-primary">
          + إضافة وحدة تعليمية
        </button>
      </form>

      {sections.length === 0 ? (
        <div className="empty-state">
          لا توجد وحدات بعد. أضف أول وحدة تعليمية بالأعلى ثم أضف الدروس بداخلها.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          {sections.map((section, secIndex) => {
            const secLessons = lessons.filter((l) => l.section_id === section.id);
            return (
              <div
                key={section.id}
                draggable
                onDragStart={() => setDragSectionId(section.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropSection(section.id)}
                className="admin-section-card"
                style={{ marginBottom: 0, borderRight: '4px solid var(--primary-sage)' }}
              >
                <div className="admin-toolbar" style={{ marginBottom: '0.9rem' }}>
                  {editingSectionId === section.id ? (
                    <div style={{ display: 'flex', gap: '0.5rem', flex: 1 }}>
                      <input
                        type="text"
                        className="search-input"
                        value={editingSectionTitle}
                        onChange={(e) => setEditingSectionTitle(e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => handleSaveSectionRename(section.id)}
                      >
                        حفظ
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setEditingSectionId(null)}
                      >
                        إلغاء
                      </button>
                    </div>
                  ) : (
                    <div>
                      <span className="mini-badge badge-muted" style={{ marginLeft: '0.5rem' }}>
                        ☰ وحدة {secIndex + 1}
                      </span>
                      <strong style={{ fontSize: '1.05rem' }}>{section.title}</strong>
                      <span className="admin-article-meta" style={{ marginRight: '0.65rem' }}>
                        ({secLessons.length} درس)
                      </span>
                    </div>
                  )}

                  <div className="table-actions">
                    <button
                      type="button"
                      className="table-action-btn"
                      onClick={() => openNewLessonForm(section.id)}
                    >
                      + إضافة درس
                    </button>
                    <button
                      type="button"
                      className="table-action-btn"
                      onClick={() => {
                        setEditingSectionId(section.id);
                        setEditingSectionTitle(section.title);
                      }}
                    >
                      تعديل الاسم
                    </button>
                    <button
                      type="button"
                      className="table-action-btn danger"
                      onClick={() => handleDeleteSection(section)}
                    >
                      حذف الوحدة
                    </button>
                  </div>
                </div>

                {secLessons.length === 0 ? (
                  <p className="admin-article-meta" style={{ margin: 0 }}>
                    لا توجد دروس داخل هذه الوحدة بعد.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                    {secLessons.map((lesson, lIdx) => (
                      <div
                        key={lesson.id}
                        draggable
                        onDragStart={(e) => {
                          e.stopPropagation();
                          setDragLessonId(lesson.id);
                        }}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.stopPropagation();
                          handleDropLesson(lesson);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '0.6rem',
                          padding: '0.7rem 0.9rem',
                          backgroundColor: 'var(--bg-soft)',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-subtle)'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                          <span className="admin-article-meta">☰ {lIdx + 1}.</span>
                          <strong>{lesson.title}</strong>
                          <span className="mini-badge badge-ok">
                            {LESSON_TYPE_LABELS[lesson.lesson_type] || lesson.lesson_type}
                          </span>
                          {lesson.duration_minutes > 0 && (
                            <span className="admin-article-meta">{lesson.duration_minutes} د</span>
                          )}
                          {lesson.is_free_preview && (
                            <span className="mini-badge badge-brand">معاينة مجانية</span>
                          )}
                          {lesson.status === 'draft' && (
                            <span className="mini-badge badge-muted">مسودة</span>
                          )}
                        </div>

                        <div className="table-actions">
                          {sections.length > 1 && (
                            <select
                              className="table-action-btn"
                              value={lesson.section_id}
                              onChange={(e) => handleMoveLessonToSection(lesson, e.target.value)}
                              title="نقل الدرس إلى وحدة أخرى"
                            >
                              {sections.map((s) => (
                                <option key={s.id} value={s.id}>
                                  نقل إلى: {s.title}
                                </option>
                              ))}
                            </select>
                          )}
                          <button
                            type="button"
                            className="table-action-btn"
                            onClick={() => openEditLessonForm(lesson)}
                          >
                            تعديل
                          </button>
                          <button
                            type="button"
                            className="table-action-btn"
                            onClick={() => handleDuplicateLesson(lesson)}
                          >
                            نسخ
                          </button>
                          <button
                            type="button"
                            className="table-action-btn danger"
                            onClick={() => handleDeleteLesson(lesson)}
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeLessonSectionId === section.id && (
                  <fieldset className="editor-fieldset" style={{ marginTop: '1rem', marginBottom: 0 }}>
                    <legend>{editingLessonId ? 'تعديل بيانات الدرس' : 'إضافة درس جديد'}</legend>
                    <form onSubmit={handleSaveLesson}>
                      <div className="editor-grid-2">
                        <div className="form-group">
                          <label>عنوان الدرس *</label>
                          <input
                            type="text"
                            className="search-input"
                            value={lessonForm.title}
                            onChange={(e) => setLessonForm((p) => ({ ...p, title: e.target.value }))}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>نوع المحتوى التعليمي (12 نوعاً)</label>
                          <select
                            className="search-input"
                            value={lessonForm.lesson_type}
                            onChange={(e) =>
                              setLessonForm((p) => ({ ...p, lesson_type: e.target.value }))
                            }
                          >
                            {Object.entries(LESSON_TYPE_LABELS).map(([k, lbl]) => (
                              <option key={k} value={k}>
                                {lbl}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="editor-grid-4">
                        <div className="form-group">
                          <label>مزود الفيديو</label>
                          <select
                            className="search-input"
                            value={lessonForm.video_provider}
                            onChange={(e) =>
                              setLessonForm((p) => ({ ...p, video_provider: e.target.value }))
                            }
                          >
                            <option value="vimeo">Vimeo</option>
                            <option value="youtube">YouTube</option>
                            <option value="bunny">Bunny Stream</option>
                            <option value="custom">رابط بث آمن</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label>رابط الفيديو</label>
                          <input
                            type="url"
                            dir="ltr"
                            className="search-input"
                            placeholder="https://..."
                            value={lessonForm.video_url}
                            onChange={(e) =>
                              setLessonForm((p) => ({ ...p, video_url: e.target.value }))
                            }
                          />
                        </div>
                        <div className="form-group">
                          <label>رابط المرفق / الملف</label>
                          <input
                            type="url"
                            dir="ltr"
                            className="search-input"
                            placeholder="https://..."
                            value={lessonForm.attachment_url}
                            onChange={(e) =>
                              setLessonForm((p) => ({ ...p, attachment_url: e.target.value }))
                            }
                          />
                        </div>
                        <div className="form-group">
                          <label>المدة (بالدقائق)</label>
                          <input
                            type="number"
                            min="0"
                            className="search-input"
                            value={lessonForm.duration_minutes}
                            onChange={(e) =>
                              setLessonForm((p) => ({ ...p, duration_minutes: e.target.value }))
                            }
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label>المحتوى النصي / وصف الدرس</label>
                        <textarea
                          rows="3"
                          className="search-input"
                          value={lessonForm.content_text}
                          onChange={(e) =>
                            setLessonForm((p) => ({ ...p, content_text: e.target.value }))
                          }
                        />
                      </div>

                      <div className="editor-grid-2">
                        <div className="form-group">
                          <label>أهداف الدرس</label>
                          <input
                            type="text"
                            className="search-input"
                            value={lessonForm.objectives}
                            onChange={(e) =>
                              setLessonForm((p) => ({ ...p, objectives: e.target.value }))
                            }
                          />
                        </div>
                        <div className="form-group">
                          <label>ملاحظات للطالب</label>
                          <input
                            type="text"
                            className="search-input"
                            value={lessonForm.student_notes}
                            onChange={(e) =>
                              setLessonForm((p) => ({ ...p, student_notes: e.target.value }))
                            }
                          />
                        </div>
                      </div>

                      <div className="editor-checks-grid" style={{ marginBottom: '1rem' }}>
                        <label className="checkbox-row">
                          <input
                            type="checkbox"
                            checked={lessonForm.is_free_preview}
                            onChange={(e) =>
                              setLessonForm((p) => ({ ...p, is_free_preview: e.target.checked }))
                            }
                          />
                          <span>إتاحة الدرس كمعاينة مجانية</span>
                        </label>
                        <label className="checkbox-row">
                          <input
                            type="checkbox"
                            checked={lessonForm.allow_download}
                            onChange={(e) =>
                              setLessonForm((p) => ({ ...p, allow_download: e.target.checked }))
                            }
                          />
                          <span>السماح بتحميل الملفات المرفقة</span>
                        </label>
                        <label className="checkbox-row">
                          <input
                            type="checkbox"
                            checked={lessonForm.allow_comments}
                            onChange={(e) =>
                              setLessonForm((p) => ({ ...p, allow_comments: e.target.checked }))
                            }
                          />
                          <span>السماح بالتعليقات</span>
                        </label>
                        <label className="checkbox-row">
                          <input
                            type="checkbox"
                            checked={lessonForm.allow_qa}
                            onChange={(e) =>
                              setLessonForm((p) => ({ ...p, allow_qa: e.target.checked }))
                            }
                          />
                          <span>السماح بالأسئلة والمناقشات</span>
                        </label>
                      </div>

                      <div className="modal-actions">
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => {
                            setActiveLessonSectionId(null);
                            setEditingLessonId(null);
                          }}
                        >
                          إلغاء
                        </button>
                        <button type="submit" className="btn-primary">
                          {editingLessonId ? 'حفظ تعديلات الدرس' : 'إضافة الدرس'}
                        </button>
                      </div>
                    </form>
                  </fieldset>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}