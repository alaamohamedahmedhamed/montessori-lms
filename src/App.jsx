import { getPlatformIdentity } from './modules/lms/services/identitySyncService';
import MobileBottomNav from './components/MobileBottomNav';
import { Suspense, lazy } from 'react';
import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { PlatformProvider } from './data/PlatformContext';
import { usePlatform } from './data/platformStore';
import AuthGuard from './components/AuthGuard';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import {
  FaqAndNewsletterSection,
  FeaturedCategoriesSection,
  FeaturedInstructorsSection,
  LearningPathsSection,
  TrustStatsStrip,
  WhyChooseUsSection
} from './components/HomeSections';
import Courses from './components/Courses';
import CertificateSection from './components/CertificateSection';
import Articles from './components/Articles';
import Footer from './components/Footer';
const ArticlesPage = lazy(() => import('./pages/ArticlesPage'));
import ArticleReadPage from './pages/ArticleReadPage';
import CourseDetailPage from './modules/lms/student/CourseDetailPage';
const LessonPlayerPage = lazy(() => import('./modules/lms/student/LessonPlayerPage'));
import StudentDashboardPage from './modules/lms/student/StudentDashboardPage';
import InstructorDashboardPage from './modules/lms/instructor/InstructorDashboardPage';
import CertificateViewerPage from './modules/lms/student/CertificateViewerPage';
const CartCheckoutPage = lazy(() => import('./modules/lms/student/CartCheckoutPage'));
import SupportTicketsPage from './modules/lms/pages/SupportTicketsPage';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import {
  AboutCoursesPage,
  CertificateGuidePage,
  ContactPage,
  FaqPage,
  JoinInstructorPage,
  PrivacyPage,
  TermsPage,
  VerifyCertificatePage
} from './modules/lms/pages/PlatformInfoPages';
const LoginPage = lazy(() => import('./pages/LoginPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
import './App.css';

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const timer = setTimeout(() => {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 0);
      return () => clearTimeout(timer);
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

function HomePage() {
  const { siteSettings } = usePlatform();

  useEffect(() => {
    const _id = getPlatformIdentity(siteSettings); document.title = _id.tagline ? `${_id.name} | ${_id.tagline}` : _id.name;
  }, [siteSettings.siteName, siteSettings.tagline]);

  return (
    <>
      <Hero />
      <TrustStatsStrip />
      <FeaturedCategoriesSection />
      <Courses />
      <LearningPathsSection />
      <FeaturedInstructorsSection />
      <WhyChooseUsSection />
      <CertificateSection />
      <Articles />
      <FaqAndNewsletterSection />
    </>
  );
}

function NotFoundPage() {
  const { siteSettings } = usePlatform();

  useEffect(() => {
    document.title = `الصفحة غير موجودة | ${getPlatformIdentity(siteSettings).name}`;
  }, [siteSettings.siteName]);

  return (
    <section className="section-container empty-state">
      <h1>الصفحة غير موجودة</h1>
      <p>الرابط الذي فتحته غير متاح. يمكنك العودة للرئيسية أو تصفح مكتبة المقالات.</p>
      <div className="hero-actions">
        <Link to="/" className="btn-primary">
          العودة للرئيسية
        </Link>
        <Link to="/articles" className="btn-secondary">
          تصفح المقالات
        </Link>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <PlatformProvider>
      <BrowserRouter>
        <ScrollManager />
        <div className="app-wrapper">
          <Navbar />
          <main>
            <Suspense fallback={<div style={{minHeight:"60vh",display:"grid",placeItems:"center",fontWeight:700}}>جاري تحميل الصفحة...</div>}><Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/courses/:slug" element={<CourseDetailPage />} />
              <Route path="/courses/:slug/learn/:lessonId" element={<LessonPlayerPage />} />
              <Route path="/student" element={<StudentDashboardPage />} />
              <Route path="/instructor" element={<InstructorDashboardPage />} />
              <Route path="/certificates/:code" element={<CertificateViewerPage />} />
              <Route path="/cart" element={<CartCheckoutPage />} />
              <Route path="/support" element={<SupportTicketsPage />} />
              <Route path="/about-courses" element={<AboutCoursesPage />} />
              <Route path="/certificate-guide" element={<CertificateGuidePage />} />
              <Route path="/verify-certificate" element={<VerifyCertificatePage />} />
              <Route path="/join-instructor" element={<JoinInstructorPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/articles" element={<ArticlesPage />} />
              <Route path="/articles/:id" element={<ArticleReadPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/admin"
                element={
                  <AuthGuard requiredPermission="canAccessAdmin">
                    <AdminPage />
                  </AuthGuard>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes></Suspense>
          </main>
          <Footer />
          <FloatingWhatsApp />
        </div>
        <MobileBottomNav />
    </BrowserRouter>
    </PlatformProvider>
  );
}