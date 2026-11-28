import { createContext, useContext } from 'react';
import { siteConfig } from '../siteConfig';

export const STORAGE_KEYS = {
  ARTICLES: 'montessori_platform_articles_v1',
  SETTINGS: 'montessori_platform_settings_v1',
  USER: 'montessori_platform_user_v1'
};

export const DEMO_ACCOUNTS = [
  {
    id: 'admin-1',
    name: 'أ. إيناس الأمين',
    email: 'admin@montessori.com',
    password: 'admin123',
    role: 'admin',
    roleLabel: 'مدير المنصة (صلاحيات كاملة)',
    bio: 'متخصصة في إعداد البيئات الصفية وتدريب معلمات الطفولة المبكرة.',
    avatarText: 'إ',
    capabilities: {
      canAccessAdmin: true,
      canCreate: true,
      canEditAny: true,
      canDeleteAny: true,
      canManageSettings: true,
      canModerateComments: true,
      canViewDrafts: true
    }
  },
  {
    id: 'author-2',
    name: 'أ. إيناس الأمين',
    email: 'editor@montessori.com',
    password: 'editor123',
    role: 'editor',
    roleLabel: 'محررة مقالات (بدون حذف أو إعدادات)',
    bio: 'تهتم بتصميم الألعاب الحرة وتنمية الاستقلالية داخل المنزل والحضانة.',
    avatarText: 'ن',
    capabilities: {
      canAccessAdmin: true,
      canCreate: true,
      canEditAny: true,
      canDeleteAny: false,
      canManageSettings: false,
      canModerateComments: true,
      canViewDrafts: true
    }
  }
];

export function mergeSiteSettings(savedSettings = {}) {
  const safeSaved = savedSettings && typeof savedSettings === 'object' ? savedSettings : {};
  return {
    ...siteConfig,
    ...safeSaved,
    brand: {
      ...(siteConfig.brand || {}),
      ...(safeSaved.brand || {})
    },
    themeColors: {
      ...(siteConfig.themeColors || {}),
      ...(safeSaved.themeColors || {})
    },
    headerSettings: {
      ...(siteConfig.headerSettings || {}),
      ...(safeSaved.headerSettings || {})
    },
    homepageSettings: {
      ...(siteConfig.homepageSettings || {}),
      ...(safeSaved.homepageSettings || {})
    },
    images: {
      ...(siteConfig.images || {}),
      ...(safeSaved.images || {})
    },
    footerLinks: {
      ...(siteConfig.footerLinks || {}),
      ...(safeSaved.footerLinks || {})
    },
    authSettings: {
      ...(siteConfig.authSettings || {}),
      ...(safeSaved.authSettings || {})
    },
    engagementSettings: {
      ...(siteConfig.engagementSettings || {}),
      ...(safeSaved.engagementSettings || {})
    }
  };
}

export function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    if (value === null || value === undefined) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // تجاهل أخطاء التخزين في وضع التصفح الخاص
  }
}

export const PlatformContext = createContext(null);

export function usePlatform() {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error('يجب استخدام usePlatform داخل PlatformProvider');
  }
  return context;
}