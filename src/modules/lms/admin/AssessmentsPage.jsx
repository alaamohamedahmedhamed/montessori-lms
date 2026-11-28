import { useEffect, useMemo, useState } from 'react';
import {
  QUESTION_TYPE_LABELS,
  addQuizQuestionRemote,
  createAssignmentRemote,
  createQuizRemote,
  deleteQuizRemote,
  fetchAssignmentsForAdmin,
  fetchQuizzesForAdmin,
  gradeAssignmentSubmissionRemote
} from '../services/assessmentsService';

export default function AssessmentsPage() {
  const [subTab, setSubTab] = useState('quizzes'); // quizzes | assignments
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [courses, setCourses] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  const [quizForm, setQuizForm] = useState({
    course_id: '',
    title: '',
    time_limit_minutes: 15,
    passing_score: 60,
    max_attempts: 3
  });

  const [activeQuizId, setActiveQuizId] = useState(null);
  const [questionForm, setQuestionForm] = useState({
    question_type: 'mcq',
    question_text: '',
    optionsText: 'الإجابة الأولى, الإجابة الثانية, الإجابة الثالثة',
    correct_answer: 'الإجابة الأولى',
    points: 10
  });

  const [assignmentForm, setAssignmentForm] = useState({
    course_id: '',
    title: '',
    instructions: '',
    max_score: 100
  });

  async function loadAll() {
    setLoading(true);
    const [qRes, aRes] = await Promise.all([fetchQuizzesForAdmin(), fetchAssignmentsForAdmin()]);
    setLoading(false);

    if (qRes.ok) {
      setCourses(qRes.courses || []);
      setQuizzes(qRes.quizzes || []);
      setQuestions(qRes.questions || []);
      setAttempts(qRes.attempts || []);
      const defaultCourseId = qRes.courses?.[0]?.id || '';
      setQuizForm((p) => ({ ...p, course_id: p.course_id || defaultCourseId }));
      setAssignmentForm((p) => ({ ...p, course_id: p.course_id || defaultCourseId }));
    } else if (qRes.error) {
      setErrorMsg(qRes.error);
    }

    if (aRes.ok) {
      setAssignments(aRes.assignments || []);
      setSubmissions(aRes.submissions || []);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const courseMap = useMemo(() => {
    const map = new Map();
    courses.forEach((c) => map.set(c.id, c.title));
    return map;
  }, [courses]);

  async function handleCreateQuiz(event) {
    event.preventDefault();
    if (!quizForm.course_id || !quizForm.title.trim()) return;
    setErrorMsg('');
    const res = await createQuizRemote(quizForm);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setQuizForm((p) => ({ ...p, title: '' }));
    setActiveQuizId(res.quiz.id);
    setStatusMsg(`تم إنشاء اختبار "${res.quiz.title}" بنجاح. أضف الأسئلة الآن.`);
    await loadAll();
  }

  async function handleAddQuestion(event) {
    event.preventDefault();
    if (!activeQuizId || !questionForm.question_text.trim()) return;

    const options =
      questionForm.question_type === 'mcq'
        ? questionForm.optionsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : questionForm.question_type === 'true_false'
          ? ['صح', 'خطأ']
          : [];

    const existingCount = questions.filter((q) => q.quiz_id === activeQuizId).length;
    const res = await addQuizQuestionRemote({
      quiz_id: activeQuizId,
      question_type: questionForm.question_type,
      question_text: questionForm.question_text,
      options,
      correct_answer: questionForm.correct_answer,
      points: questionForm.points,
      sort_order: existingCount
    });

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setQuestionForm((p) => ({ ...p, question_text: '' }));
    setStatusMsg('تمت إضافة السؤال للاختبار.');
    await loadAll();
  }

  async function handleCreateAssignment(event) {
    event.preventDefault();
    if (!assignmentForm.course_id || !assignmentForm.title.trim()) return;
    setErrorMsg('');
    const res = await createAssignmentRemote(assignmentForm);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setAssignmentForm((p) => ({ ...p, title: '', instructions: '' }));
    setStatusMsg(`تم إنشاء الواجب "${res.assignment.title}".`);
    await loadAll();
  }

  async function handleQuickGradeSubmission(sub) {
    const score = window.prompt('أدخل الدرجة المستحقة:', sub.score ?? 100);
    if (score === null) return;
    const feedback = window.prompt('ملاحظات المدرس للطالب:', sub.feedback || 'عمل ممتاز!');
    const res = await gradeAssignmentSubmissionRemote(sub.id, score, feedback || '');
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setStatusMsg('تم تصحيح تسليم الواجب وحفظ الدرجة.');
    await loadAll();
  }

  return (
    <div className="admin-section-card">
      <div className="admin-toolbar">
        <div>
          <h2 style={{ margin: '0 0 0.25rem' }}>الاختبارات والواجبات (Quizzes & Assignments)</h2>
          <p className="admin-article-meta" style={{ margin: 0 }}>
            إنشاء اختبارات تلقائية التصحيح ومقالية، وإدارة تسليمات الواجبات.
          </p>
        </div>

        <div className="category-filters">
          <button
            type="button"
            className={`filter-btn ${subTab === 'quizzes' ? 'active' : ''}`}
            onClick={() => setSubTab('quizzes')}
          >
            الاختبارات ({quizzes.length})
          </button>
          <button
            type="button"
            className={`filter-btn ${subTab === 'assignments' ? 'active' : ''}`}
            onClick={() => setSubTab('assignments')}
          >
            الواجبات ({assignments.length})
          </button>
        </div>
      </div>

      {errorMsg && <div className="editor-error-box">{errorMsg}</div>}
      {statusMsg && (
        <div className="admin-feedback-banner">
          <span>{statusMsg}</span>
          <button type="button" className="table-action-btn" onClick={() => setStatusMsg('')}>
            ✕
          </button>
        </div>
      )}

      {loading ? (
        <div className="empty-state">جاري تحميل الاختبارات والواجبات...</div>
      ) : subTab === 'quizzes' ? (
        <>
          <fieldset className="editor-fieldset">
            <legend>+ إنشاء اختبار جديد</legend>
            <form onSubmit={handleCreateQuiz} className="editor-grid-4">
              <div className="form-group">
                <label>الكورس</label>
                <select
                  className="search-input"
                  value={quizForm.course_id}
                  onChange={(e) => setQuizForm((p) => ({ ...p, course_id: e.target.value }))}
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>عنوان الاختبار *</label>
                <input
                  type="text"
                  className="search-input"
                  value={quizForm.title}
                  onChange={(e) => setQuizForm((p) => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label>درجة النجاح % / المدة (د)</label>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <input
                    type="number"
                    className="search-input"
                    value={quizForm.passing_score}
                    onChange={(e) => setQuizForm((p) => ({ ...p, passing_score: e.target.value }))}
                    title="درجة النجاح %"
                  />
                  <input
                    type="number"
                    className="search-input"
                    value={quizForm.time_limit_minutes}
                    onChange={(e) =>
                      setQuizForm((p) => ({ ...p, time_limit_minutes: e.target.value }))
                    }
                    title="المدة بالدقائق"
                  />
                </div>
              </div>
              <div className="form-group" style={{ justifyContent: 'flex-end' }}>
                <button type="submit" className="btn-primary">
                  إنشاء الاختبار
                </button>
              </div>
            </form>
          </fieldset>

          {quizzes.length === 0 ? (
            <div className="empty-state">لا توجد اختبارات مضافة بعد.</div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>الاختبار</th>
                    <th>الكورس</th>
                    <th>الأسئلة</th>
                    <th>النجاح / المحاولات</th>
                    <th>المحاولات المسجلة</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {quizzes.map((q) => {
                    const qQuestions = questions.filter((item) => item.quiz_id === q.id);
                    const qAttempts = attempts.filter((a) => a.quiz_id === q.id);
                    return (
                      <tr key={q.id}>
                        <td>
                          <strong>{q.title}</strong>
                        </td>
                        <td>{courseMap.get(q.course_id) || '—'}</td>
                        <td>{qQuestions.length} سؤال</td>
                        <td className="admin-article-meta">
                          {q.passing_score}% • {q.max_attempts} محاولات • {q.time_limit_minutes}د
                        </td>
                        <td>{qAttempts.length}</td>
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="table-action-btn"
                              onClick={() =>
                                setActiveQuizId(activeQuizId === q.id ? null : q.id)
                              }
                            >
                              {activeQuizId === q.id ? 'إغلاق الأسئلة' : 'إدارة الأسئلة'}
                            </button>
                            <button
                              type="button"
                              className="table-action-btn danger"
                              onClick={async () => {
                                await deleteQuizRemote(q.id);
                                await loadAll();
                              }}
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

          {activeQuizId && (
            <fieldset className="editor-fieldset" style={{ marginTop: '1.25rem' }}>
              <legend>أسئلة الاختبار المحدد</legend>
              <form onSubmit={handleAddQuestion} style={{ marginBottom: '1rem' }}>
                <div className="editor-grid-4">
                  <div className="form-group">
                    <label>نوع السؤال</label>
                    <select
                      className="search-input"
                      value={questionForm.question_type}
                      onChange={(e) =>
                        setQuestionForm((p) => ({ ...p, question_type: e.target.value }))
                      }
                    >
                      {Object.entries(QUESTION_TYPE_LABELS).map(([k, lbl]) => (
                        <option key={k} value={k}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label>نص السؤال *</label>
                    <input
                      type="text"
                      className="search-input"
                      value={questionForm.question_text}
                      onChange={(e) =>
                        setQuestionForm((p) => ({ ...p, question_text: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>الدرجة</label>
                    <input
                      type="number"
                      min="1"
                      className="search-input"
                      value={questionForm.points}
                      onChange={(e) => setQuestionForm((p) => ({ ...p, points: e.target.value }))}
                    />
                  </div>
                </div>

                {questionForm.question_type === 'mcq' && (
                  <div className="form-group">
                    <label>الاختيارات (مفصولة بفاصلة ,)</label>
                    <input
                      type="text"
                      className="search-input"
                      value={questionForm.optionsText}
                      onChange={(e) =>
                        setQuestionForm((p) => ({ ...p, optionsText: e.target.value }))
                      }
                    />
                  </div>
                )}

                {(questionForm.question_type === 'mcq' ||
                  questionForm.question_type === 'true_false') && (
                  <div className="form-group">
                    <label>الإجابة الصحيحة (للتصحيح التلقائي)</label>
                    <input
                      type="text"
                      className="search-input"
                      placeholder={
                        questionForm.question_type === 'true_false' ? 'صح أو خطأ' : 'انسخ الإجابة الصحيحة'
                      }
                      value={questionForm.correct_answer}
                      onChange={(e) =>
                        setQuestionForm((p) => ({ ...p, correct_answer: e.target.value }))
                      }
                    />
                  </div>
                )}

                <button type="submit" className="btn-primary">
                  + إضافة السؤال
                </button>
              </form>

              <ul className="comments-list">
                {questions
                  .filter((q) => q.quiz_id === activeQuizId)
                  .map((q, idx) => (
                    <li key={q.id} className="comment-item">
                      <strong>{idx + 1}.</strong>
                      <div className="comment-body">
                        <strong>{q.question_text}</strong>{' '}
                        <span className="mini-badge badge-ok">
                          {QUESTION_TYPE_LABELS[q.question_type]} ({q.points} درجة)
                        </span>
                      </div>
                    </li>
                  ))}
              </ul>
            </fieldset>
          )}
        </>
      ) : (
        <>
          <fieldset className="editor-fieldset">
            <legend>+ إنشاء واجب جديد (Assignment)</legend>
            <form onSubmit={handleCreateAssignment}>
              <div className="editor-grid-4">
                <div className="form-group">
                  <label>الكورس</label>
                  <select
                    className="search-input"
                    value={assignmentForm.course_id}
                    onChange={(e) =>
                      setAssignmentForm((p) => ({ ...p, course_id: e.target.value }))
                    }
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>عنوان الواجب *</label>
                  <input
                    type="text"
                    className="search-input"
                    value={assignmentForm.title}
                    onChange={(e) => setAssignmentForm((p) => ({ ...p, title: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>الدرجة النهائية</label>
                  <input
                    type="number"
                    className="search-input"
                    value={assignmentForm.max_score}
                    onChange={(e) =>
                      setAssignmentForm((p) => ({ ...p, max_score: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="form-group">
                <label>تعليمات الواجب</label>
                <textarea
                  rows="2"
                  className="search-input"
                  value={assignmentForm.instructions}
                  onChange={(e) =>
                    setAssignmentForm((p) => ({ ...p, instructions: e.target.value }))
                  }
                />
              </div>
              <button type="submit" className="btn-primary">
                إضافة الواجب
              </button>
            </form>
          </fieldset>

          {submissions.length > 0 && (
            <div className="admin-table-wrapper" style={{ marginTop: '1rem' }}>
              <h3>تسليمات الطلاب ({submissions.length})</h3>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>رقم التسليم</th>
                    <th>الإجابة / المرفق</th>
                    <th>الدرجة</th>
                    <th>الإجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((sub) => (
                    <tr key={sub.id}>
                      <td className="admin-article-meta">{sub.id.slice(0, 8)}</td>
                      <td>{sub.submission_text || sub.attachment_url}</td>
                      <td>{sub.status === 'graded' ? `${sub.score}` : 'بانتظار التصحيح'}</td>
                      <td>
                        <button
                          type="button"
                          className="table-action-btn"
                          onClick={() => handleQuickGradeSubmission(sub)}
                        >
                          تصحيح ورصد درجة
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}