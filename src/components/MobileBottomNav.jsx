import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export default function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setIsLoggedIn(Boolean(data?.session?.user));
    }).catch(() => {});
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, session) => {
      if (active) setIsLoggedIn(Boolean(session?.user));
    });
    return () => {
      active = false;
      sub?.subscription?.unsubscribe?.();
    };
  }, []);

  // Hide inside fullscreen lesson video player
  if (location.pathname.includes('/learn/')) return null;

  const isHome = location.pathname === '/' && location.hash !== '#courses';
  const isCourses = location.hash === '#courses' || location.pathname.startsWith('/courses');
  const isCart = location.pathname.startsWith('/cart');
  const isAccount =
    location.pathname.startsWith('/student') ||
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/instructor') ||
    location.pathname.startsWith('/login');

  function goCourses() {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById('courses');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 250);
    } else {
      const el = document.getElementById('courses');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      else window.scrollTo({ top: 420, behavior: 'smooth' });
    }
  }

  return (
    <nav className="mobile-bottom-nav" aria-label="التنقل السريع على الموبايل">
      <button
        type="button"
        className={isHome ? 'mbn-item active' : 'mbn-item'}
        onClick={() => { navigate('/'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
      >
        <span className="mbn-ico" aria-hidden="true">🏠</span>
        <span>الرئيسية</span>
      </button>

      <button
        type="button"
        className={isCourses ? 'mbn-item active' : 'mbn-item'}
        onClick={goCourses}
      >
        <span className="mbn-ico" aria-hidden="true">📚</span>
        <span>الكورسات</span>
      </button>

      <button
        type="button"
        className={isCart ? 'mbn-item active' : 'mbn-item'}
        onClick={() => navigate('/cart')}
      >
        <span className="mbn-ico" aria-hidden="true">🛒</span>
        <span>السلة</span>
      </button>

      <button
        type="button"
        className={isAccount ? 'mbn-item active' : 'mbn-item'}
        onClick={() => navigate(isLoggedIn ? '/student' : '/login')}
      >
        <span className="mbn-ico" aria-hidden="true">👤</span>
        <span>{isLoggedIn ? 'حسابي' : 'دخول'}</span>
      </button>
    </nav>
  );
}
