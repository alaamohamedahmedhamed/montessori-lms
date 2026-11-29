import { getPlatformIdentity } from '../modules/lms/services/identitySyncService';
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function LoginPage() {
  const [lang, setLang] = useState(() => localStorage.getItem('montessori_lang') || 'ar');
  const isEn = lang === 'en';

  const params = new URLSearchParams(window.location.search);
  const initialMode = params.get('mode') === 'signup' ? 'signup' : 'login';
  const rawRedirect = params.get('redirect') || '/';
  const safeRedirect = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/';

  const [checkingSession, setCheckingSession] = useState(true);
  const [mode, setMode] = useState(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(() => localStorage.getItem('montessori_remembered_email') || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(true);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const syncLang = () => setLang(localStorage.getItem('montessori_lang') || 'ar');
    window.addEventListener('storage', syncLang);
    window.addEventListener('montessori:lang-change', syncLang);
    return () => {
      window.removeEventListener('storage', syncLang);
      window.removeEventListener('montessori:lang-change', syncLang);
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    async function checkExistingSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user && mounted) {
          window.location.replace(safeRedirect);
          return;
        }
      } catch {
        // Ignore session check errors and show login form
      } finally {
        if (mounted) setCheckingSession(false);
      }
    }

    checkExistingSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user && mounted) {
        window.location.replace(safeRedirect);
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, [safeRedirect]);

  const handleOAuth = async (provider) => {
    setErrorMsg('');
    setSuccessMsg('');
    setOauthLoading(provider);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}${safeRedirect}`,
        },
      });
      if (error) throw error;
    } catch (err) {
      const msg = err?.message || '';
      if (msg.toLowerCase().includes('provider is not enabled')) {
        setErrorMsg(
          isEn
            ? `${provider} sign-in is not enabled yet in Supabase Authentication Providers.`
            : `تسجيل الدخول عبر ${provider === 'google' ? 'جوجل' : 'فيسبوك'} غير مفعّل حالياً في إعدادات Supabase.`
        );
      } else {
        setErrorMsg(msg || (isEn ? 'Could not complete social sign-in.' : 'تعذر إتمام تسجيل الدخول.'));
      }
      setOauthLoading('');
    }
  };

  const tryAutoSignInExistingUser = async (cleanEmail, pass) => {
    const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: pass,
    });
    if (!signInErr && signInData?.session) {
      window.location.replace(safeRedirect);
      return true;
    }
    setMode('login');
    setErrorMsg(
      isEn
        ? 'This email is already registered! Switched to Sign In — please check your password and click Sign In.'
        : 'هذا البريد مسجل بالفعل على المنصة! تم تحويلك لتسجيل الدخول — تأكد من كلمة المرور واضغط «دخول».'
    );
    return false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMsg(isEn ? 'Please enter your email and password.' : 'من فضلك أدخل البريد الإلكتروني وكلمة المرور.');
      return;
    }

    if (rememberEmail) {
      localStorage.setItem('montessori_remembered_email', cleanEmail);
    } else {
      localStorage.removeItem('montessori_remembered_email');
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        if (password.length < 6) {
          setErrorMsg(isEn ? 'Password must be at least 6 characters.' : 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
          setLoading(false);
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name: fullName.trim() || cleanEmail.split('@')[0],
            },
          },
        });

        if (error) {
          if ((error.message || '').toLowerCase().includes('already registered')) {
            await tryAutoSignInExistingUser(cleanEmail, password);
            return;
          }
          throw error;
        }

        if (data?.session) {
          window.location.replace(safeRedirect);
          return;
        }

        // Supabase returns identities: [] when the email is already registered
        if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          await tryAutoSignInExistingUser(cleanEmail, password);
          return;
        }

        setSuccessMsg(
          isEn
            ? 'Account created! Please check your email to confirm your account.'
            : 'تم إنشاء الحساب بنجاح! يرجى مراجعة بريدك الإلكتروني لتأكيد الحساب.'
        );
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) throw error;
        if (data?.session) {
          window.location.replace(safeRedirect);
          return;
        }
      }
    } catch (err) {
      const msg = err?.message || '';
      if (msg.toLowerCase().includes('invalid login credentials')) {
        setErrorMsg(isEn ? 'Incorrect email or password.' : 'البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      } else if (msg.toLowerCase().includes('email not confirmed')) {
        setErrorMsg(isEn ? 'Please confirm your email address first.' : 'يرجى تأكيد بريدك الإلكتروني أولاً.');
      } else {
        setErrorMsg(msg || (isEn ? 'Authentication failed.' : 'حدث خطأ أثناء تسجيل الدخول.'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMsg(isEn ? 'Enter your email first to reset your password.' : 'أدخل بريدك الإلكتروني أولاً لاستعادة كلمة المرور.');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) throw error;
      setSuccessMsg(
        isEn
          ? 'Password reset link sent to your email.'
          : 'تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني.'
      );
    } catch (err) {
      setErrorMsg(err?.message || (isEn ? 'Could not send reset email.' : 'تعذر إرسال رابط استعادة كلمة المرور.'));
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div
        dir={isEn ? 'ltr' : 'rtl'}
        style={{
          minHeight: '75vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 16px',
        }}
      >
        <div
          style={{
            background: '#FFFFFF',
            color: '#111827',
            borderRadius: '18px',
            padding: '32px 28px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.18)',
            textAlign: 'center',
            minWidth: '280px',
          }}
        >
          <div style={{ fontSize: '1.8rem', marginBottom: '10px' }}>🔐</div>
          <p style={{ margin: 0, fontWeight: 700, fontSize: '1rem' }}>
            {isEn ? 'Checking your session...' : 'جاري التحقق من الجلسة وتحويلك...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      dir={isEn ? 'ltr' : 'rtl'}
      style={{
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 16px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '430px',
          background: '#FFFFFF',
          color: '#111827',
          borderRadius: '20px',
          padding: '30px 26px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.22)',
          border: '1px solid rgba(15, 23, 42, 0.08)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '18px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '10px',
              fontWeight: 800,
              fontSize: '1.1rem',
              color: '#0D4C8F',
            }}
          >
            <span
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #1E293B, #0F172A)',
                color: '#F5A623',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: '0.95rem',
              }}
            >
              م
            </span>
            <span>{isEn ? 'Montessori Platform' : 'منصة منتسوري'}</span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '6px',
              background: '#F1F5F9',
              padding: '4px',
              borderRadius: '12px',
              marginTop: '8px',
              marginBottom: '14px',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              style={{
                padding: '9px 10px',
                borderRadius: '9px',
                border: 'none',
                fontWeight: 800,
                fontSize: '0.9rem',
                cursor: 'pointer',
                background: mode === 'login' ? '#0D4C8F' : 'transparent',
                color: mode === 'login' ? '#FFFFFF' : '#475569',
              }}
            >
              {isEn ? 'Sign In' : 'تسجيل الدخول'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              style={{
                padding: '9px 10px',
                borderRadius: '9px',
                border: 'none',
                fontWeight: 800,
                fontSize: '0.9rem',
                cursor: 'pointer',
                background: mode === 'signup' ? '#0D4C8F' : 'transparent',
                color: mode === 'signup' ? '#FFFFFF' : '#475569',
              }}
            >
              {isEn ? 'Create Account' : 'حساب جديد'}
            </button>
          </div>

          <p style={{ margin: 0, fontSize: '0.88rem', color: '#6B7280' }}>
            {mode === 'signup'
              ? (isEn ? 'Join to access courses and certificates' : 'أنشئ حساباً جديداً لمتابعة الكورسات والشهادات المعتمدة')
              : (isEn ? 'Welcome back! Sign in to continue learning' : 'أهلاً بعودتك! سجّل دخولك لمتابعة دروسك وشهاداتك')}
          </p>
        </div>

        <div style={{ display: 'grid', gap: '10px', marginBottom: '16px' }}>
          <button className="google-oauth-pill-btn"
            type="button"
            onClick={() => handleOAuth('google')}
            disabled={!!oauthLoading}
            style={{
              width: '100%',
              padding: '11px 14px',
              borderRadius: '10px',
              border: '1px solid #E5E7EB',
              background: '#F9FAFB',
              color: '#111827',
              fontWeight: 700,
              fontSize: '0.92rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <span className="google-icon-circle" aria-hidden="true">
              <svg width="19" height="19" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </svg>
            </span>
            <span>المتابعة باستخدام جوجل</span>
          </button>

          
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            margin: '16px 0',
            color: '#9CA3AF',
            fontSize: '0.82rem',
          }}
        >
          <div style={{ flex: 1, height: '1px', background: '#E5E7EB' }} />
          <span>{isEn ? 'or with email' : 'أو عبر البريد الإلكتروني'}</span>
          <div style={{ flex: 1, height: '1px', background: '#E5E7EB' }} />
        </div>

        {errorMsg && (
          <div
            style={{
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              color: '#B91C1C',
              borderRadius: '10px',
              padding: '10px 12px',
              fontSize: '0.86rem',
              fontWeight: 600,
              marginBottom: '14px',
            }}
          >
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div
            style={{
              background: '#ECFDF5',
              border: '1px solid #A7F3D0',
              color: '#065F46',
              borderRadius: '10px',
              padding: '10px 12px',
              fontSize: '0.86rem',
              fontWeight: 600,
              marginBottom: '14px',
            }}
          >
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '14px' }}>
          {mode === 'signup' && (
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: 700, fontSize: '0.86rem', color: '#374151' }}>
                {isEn ? 'Full Name' : 'الاسم الكامل'}
              </label>
              <input
                type="text"
                name="name"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={isEn ? 'Enter your full name' : 'أدخل اسمك الكامل'}
                style={{
                  width: '100%',
                  padding: '11px 13px',
                  borderRadius: '10px',
                  border: '1px solid #D1D5DB',
                  background: '#F9FAFB',
                  color: '#111827',
                  fontSize: '0.94rem',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          )}

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 700, fontSize: '0.86rem', color: '#374151' }}>
              {isEn ? 'Email Address' : 'البريد الإلكتروني'}
            </label>
            <input
              type="email"
              name="email"
              autoComplete="username"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
              style={{
                width: '100%',
                padding: '11px 13px',
                borderRadius: '10px',
                border: '1px solid #D1D5DB',
                background: '#FEFCE8',
                color: '#111827',
                fontSize: '0.94rem',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 700, fontSize: '0.86rem', color: '#374151' }}>
              {isEn ? 'Password' : 'كلمة المرور'}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                style={{
                  width: '100%',
                  padding: '11px 40px 11px 13px',
                  borderRadius: '10px',
                  border: '1px solid #D1D5DB',
                  background: '#FEFCE8',
                  color: '#111827',
                  fontSize: '0.94rem',
                  boxSizing: 'border-box',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  top: '50%',
                  right: '10px',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  color: '#6B7280',
                }}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', fontSize: '0.84rem' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: '#4B5563' }}>
              <input
                type="checkbox"
                checked={rememberEmail}
                onChange={(e) => setRememberEmail(e.target.checked)}
              />
              <span>{isEn ? 'Remember my email' : 'تذكّر بريدي الإلكتروني'}</span>
            </label>

            {mode === 'login' && (
              <button
                type="button"
                onClick={handleForgotPassword}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#0D4C8F',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0,
                  fontSize: '0.84rem',
                }}
              >
                {isEn ? 'Forgot password?' : 'نسيت كلمة المرور؟'}
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: '10px',
              border: 'none',
              background: '#0D4C8F',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: '0.98rem',
              cursor: loading ? 'wait' : 'pointer',
              marginTop: '4px',
            }}
          >
            {loading
              ? (isEn ? 'Please wait...' : 'جاري التنفيذ...')
              : mode === 'signup'
                ? (isEn ? 'Create Account' : 'إنشاء الحساب')
                : (isEn ? 'Sign In' : 'دخول')}
          </button>
        </form>
      </div>
    </div>
  );
}