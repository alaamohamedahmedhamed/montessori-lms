import { Link, Navigate, useLocation } from 'react-router-dom';
import { usePlatform } from '../data/platformStore';

export default function AuthGuard({ children, requiredPermission = 'canAccessAdmin' }) {
  const location = useLocation();
  const { authEnabled, authLoading, isAuthenticated, hasPermission } = usePlatform();

  // إذا تم إيقاف نظام الصلاحيات من الإعدادات، نسمح بالمرور مباشرة دون كسر الصفحات
  if (!authEnabled) {
    return children;
  }

  // انتظار التحقق من جلسة Supabase عند إعادة تحميل الصفحة (F5)
  if (authLoading) {
    return (
      <section className="section-container empty-state" role="status" aria-live="polite">
        <h2>جاري التحقق من الجلسة...</h2>
        <p>لحظة واحدة، يتم الآن التأكد من بيانات حسابك وصلاحيات الوصول.</p>
      </section>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    return (
      <section className="section-container empty-state">
        <h2>لا تملك صلاحية الوصول</h2>
        <p>
          حسابك الحالي لا يمتلك صلاحية فتح هذه الصفحة. يمكنك العودة للرئيسية أو تسجيل الدخول بحساب
          آخر.
        </p>
        <div className="hero-actions">
          <Link to="/" className="btn-primary">
            العودة للرئيسية
          </Link>
          <Link to="/login" className="btn-secondary">
            تبديل الحساب
          </Link>
        </div>
      </section>
    );
  }

  return children;
}