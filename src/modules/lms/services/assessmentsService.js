import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import { logAuditAction } from './rbacService';

export const QUESTION_TYPE_LABELS = {
  mcq: 'اختيار من متعدد',
  true_false: 'صح وخطأ',
  short: 'إجابة قصيرة',
  essay: 'سؤال مقالي'
};

// ==========================================================================
// 1) الاختبارات والأسئلة والتصحيح (Quizzes)
// ==========================================================================
export async function fetchQuizzesForAdmin() {
  if (!isSupabaseConfigured || !supabase) return { ok: false, quizzes: [] };

  const [qRes, quesRes, attRes, cRes] = await Promise.all([
    supabase.from('quizzes').select('*').order('created_at', { ascending: false }),
    supabase.from('quiz_questions').select('*').order('sort_order', { ascending: true }),
    supabase.from('quiz_attempts').select('*').order('submitted_at', { ascending: false }),
    supabase.from('courses').select('id, title')
  ]);

  if (qRes.error) return { ok: false, error: qRes.error.message, quizzes: [] };

  return {
    ok: true,
    quizzes: qRes.data || [],
    questions: quesRes.data || [],
    attempts: attRes.data || [],
    courses: cRes.data || []
  };
}

export async function createQuizRemote({
  course_id,
  lesson_id = null,
  title,
  description = '',
  time_limit_minutes = 15,
  passing_score = 60,
  max_attempts = 3
}) {
  const { data, error } = await supabase
    .from('quizzes')
    .insert({
      course_id,
      lesson_id: lesson_id || null,
      title: title.trim(),
      description: description.trim(),
      time_limit_minutes: Number(time_limit_minutes) || 15,
      passing_score: Number(passing_score) || 60,
      max_attempts: Number(max_attempts) || 3
    })
    .select('*')
    .single();

  if (error) return { ok: false, error: `رفض الخادم إنشاء الاختبار: ${error.message}` };
  await logAuditAction('quiz.created', 'quiz', data.id, { title: data.title });
  return { ok: true, quiz: data };
}

export async function addQuizQuestionRemote({
  quiz_id,
  question_type,
  question_text,
  options = [],
  correct_answer = '',
  points = 10,
  sort_order = 0
}) {
  const { data, error } = await supabase
    .from('quiz_questions')
    .insert({
      quiz_id,
      question_type,
      question_text: question_text.trim(),
      options,
      correct_answer: String(correct_answer || '').trim(),
      points: Number(points) || 10,
      sort_order
    })
    .select('*')
    .single();

  if (error) return { ok: false, error: `تعذر إضافة السؤال: ${error.message}` };
  return { ok: true, question: data };
}

export async function deleteQuizRemote(quizId) {
  const { error } = await supabase.from('quizzes').delete().eq('id', quizId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function submitQuizAttempt({ quiz, questions, answersMap }) {
  const { data: authData } = await supabase.auth.getUser();
  const userId = authData?.user?.id;
  if (!userId) return { ok: false, error: 'يرجى تسجيل الدخول لتسليم الاختبار.' };

  let autoScore = 0;
  let maxPossible = 0;
  let hasManualQuestions = false;

  questions.forEach((q) => {
    const pts = Number(q.points) || 10;
    maxPossible += pts;
    const studentAns = String(answersMap[q.id] || '').trim();

    if (q.question_type === 'mcq' || q.question_type === 'true_false') {
      if (studentAns && studentAns.toLowerCase() === String(q.correct_answer || '').trim().toLowerCase()) {
        autoScore += pts;
      }
    } else {
      hasManualQuestions = true;
    }
  });

  const percent = maxPossible > 0 ? Math.round((autoScore / maxPossible) * 100) : 0;
  const passed = !hasManualQuestions && percent >= (Number(quiz.passing_score) || 60);

  const { data, error } = await supabase
    .from('quiz_attempts')
    .insert({
      quiz_id: quiz.id,
      user_id: userId,
      answers: answersMap,
      auto_score: autoScore,
      manual_score: 0,
      total_score: autoScore,
      passed,
      status: hasManualQuestions ? 'submitted' : 'graded'
    })
    .select('*')
    .single();

  if (error) return { ok: false, error: error.message };
  return { ok: true, attempt: data, maxPossible };
}

export async function gradeQuizAttemptRemote(attemptId, manualScore, autoScore, passingScore, maxPossible) {
  const totalScore = Number(autoScore || 0) + Number(manualScore || 0);
  const percent = maxPossible > 0 ? Math.round((totalScore / maxPossible) * 100) : 0;
  const passed = percent >= (Number(passingScore) || 60);

  const { error } = await supabase
    .from('quiz_attempts')
    .update({
      manual_score: Number(manualScore) || 0,
      total_score: totalScore,
      passed,
      status: 'graded'
    })
    .eq('id', attemptId);

  if (error) return { ok: false, error: error.message };
  await logAuditAction('quiz_attempt.graded', 'quiz_attempt', attemptId, { totalScore, passed });
  return { ok: true };
}

// ==========================================================================
// 2) الواجبات وتسليمات الطلاب (Assignments)
// ==========================================================================
export async function fetchAssignmentsForAdmin() {
  if (!isSupabaseConfigured || !supabase) return { ok: false, assignments: [], submissions: [] };

  const [aRes, sRes] = await Promise.all([
    supabase.from('assignments').select('*').order('created_at', { ascending: false }),
    supabase.from('assignment_submissions').select('*').order('submitted_at', { ascending: false })
  ]);

  if (aRes.error) return { ok: false, error: aRes.error.message, assignments: [], submissions: [] };
  return { ok: true, assignments: aRes.data || [], submissions: sRes.data || [] };
}

export async function createAssignmentRemote({
  course_id,
  lesson_id = null,
  title,
  instructions = '',
  max_score = 100,
  due_date = null
}) {
  const { data, error } = await supabase
    .from('assignments')
    .insert({
      course_id,
      lesson_id: lesson_id || null,
      title: title.trim(),
      instructions: instructions.trim(),
      max_score: Number(max_score) || 100,
      due_date: due_date || null
    })
    .select('*')
    .single();

  if (error) return { ok: false, error: `رفض الخادم إنشاء الواجب: ${error.message}` };
  await logAuditAction('assignment.created', 'assignment', data.id, { title: data.title });
  return { ok: true, assignment: data };
}

export async function gradeAssignmentSubmissionRemote(submissionId, score, feedback) {
  const { error } = await supabase
    .from('assignment_submissions')
    .update({
      score: Number(score) || 0,
      feedback: String(feedback || '').trim(),
      status: 'graded'
    })
    .eq('id', submissionId);

  if (error) return { ok: false, error: error.message };
  await logAuditAction('assignment.graded', 'assignment_submission', submissionId, { score });
  return { ok: true };
}

// ==========================================================================
// 3) تقييمات الكورس والتعليقات المتداخلة (Reviews & Nested Comments)
// ==========================================================================
export async function fetchCourseEngagement(courseId) {
  if (!isSupabaseConfigured || !supabase || !courseId) {
    return { reviews: [], comments: [] };
  }

  const [revRes, comRes] = await Promise.all([
    supabase
      .from('course_reviews')
      .select('*')
      .eq('course_id', courseId)
      .order('created_at', { ascending: false }),
    supabase
      .from('course_comments')
      .select('*')
      .eq('course_id', courseId)
      .order('created_at', { ascending: true })
  ]);

  return {
    reviews: revRes.data || [],
    comments: comRes.data || []
  };
}

export async function submitCourseReviewRemote({ courseId, authorName, rating, reviewText }) {
  const { data: authData } = await supabase.auth.getUser();
  const userId = authData?.user?.id;
  if (!userId) return { ok: false, error: 'يرجى تسجيل الدخول لإضافة تقييم.' };

  const { data, error } = await supabase
    .from('course_reviews')
    .upsert(
      {
        course_id: courseId,
        user_id: userId,
        author_name: authorName || 'طالب',
        rating: Number(rating),
        review_text: String(reviewText || '').trim(),
        status: 'approved',
        updated_at: new Date().toISOString()
      },
      { onConflict: 'user_id,course_id' }
    )
    .select('*')
    .single();

  if (error) return { ok: false, error: error.message };
  return { ok: true, review: data };
}

export async function addCourseCommentRemote({
  courseId,
  lessonId = null,
  parentId = null,
  authorName,
  content
}) {
  const { data: authData } = await supabase.auth.getUser();
  const userId = authData?.user?.id;
  if (!userId) return { ok: false, error: 'يرجى تسجيل الدخول لإضافة تعليق.' };

  const { data, error } = await supabase
    .from('course_comments')
    .insert({
      course_id: courseId,
      lesson_id: lessonId || null,
      parent_id: parentId || null,
      user_id: userId,
      author_name: authorName || 'طالب',
      content: String(content || '').trim(),
      status: 'approved'
    })
    .select('*')
    .single();

  if (error) return { ok: false, error: error.message };
  return { ok: true, comment: data };
}