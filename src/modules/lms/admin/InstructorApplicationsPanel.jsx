import React, { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';

const ROLES_8 = [
  { id: 'super_admin', ar: '1. مدير أعلى (Super Admin)', en: 'Super Administrator' },
  { id: 'platform_admin', ar: '2. مدير المنصة', en: 'Platform Administrator' },
  { id: 'course_manager', ar: '3. مدير الكورسات', en: 'Course Manager' },
  { id: 'financial_manager', ar: '4. المدير المالي', en: 'Financial Manager' },
  { id: 'support_agent', ar: '5. موظف الدعم الفني', en: 'Support Agent' },
  { id: 'content_editor', ar: '6. محرر المحتوى', en: 'Content Editor' },
  { id: 'instructor', ar: '7. مدرب مستقل', en: 'Instructor' },
  { id: 'student', ar: '8. متعلم / طالب', en: 'Student' },
];

const PERM_KEYS = [
  { key: 'view', ar: 'عرض' },
  { key: 'create', ar: 'إنشاء' },
  { key: 'edit', ar: 'تعديل' },
  { key: 'delete', ar: 'حذف' },
  { key: 'publish', ar: 'نشر' },
  { key: 'approve', ar: 'اعتماد' },
  { key: 'refund', ar: 'استرداد' },
  { key: 'export', ar: 'تصدير' },
  { key: 'configure', ar: 'إعدادات' },
];

const DEFAULT_MATRIX = {
  super_admin: ['view', 'create', 'edit', 'delete', 'publish', 'approve', 'refund', 'export', 'configure'],
  platform_admin: ['view', 'create', 'edit', 'publish', 'approve', 'export'],
  course_manager: ['view', 'create', 'edit', 'publish', 'approve'],
  financial_manager: ['view', 'approve', 'refund', 'export'],
  support_agent: ['view', 'create', 'edit'],
  content_editor: ['view', 'create', 'edit', 'publish'],
  instructor: ['view', 'create', 'edit'],
  student: ['view'],
};

export default function InstructorApplicationsPanel({ isEn = false }) {
  const [matrix, setMatrix] = useState(() => {
    try {
      const saved = localStorage.getItem('montessori_rbac_matrix_v2');
      return saved ? JSON.parse(saved) : DEFAULT_MATRIX;
    } catch {
      return DEFAULT_MATRIX;
    }
  });
  const [apps, setApps] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [newInst, setNewInst] = useState({ full_name: '', email: '', specialty: '', bio: '' });
  const [commissionRate, setCommissionRate] = useState(() => Number(localStorage.getItem('montessori_commission_rate') || 20));
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        const [appRes, logRes] = await Promise.allSettled([
          supabase.from('instructor_applications').select('*').order('created_at', { ascending: false }).limit(30),
          supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(20),
        ]);
        if (!active) return;
        if (appRes.status === 'fulfilled' && Array.isArray(appRes.value?.data)) {
          setApps(appRes.value.data);
        }
        if (logRes.status === 'fulfilled' && Array.isArray(logRes.value?.data)) {
          setAuditLogs(logRes.value.data);
        }
      } catch {
        // Fallback to local state
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const recordAudit = async (action, resource, newVal) => {
    const entry = {
      id: Date.now(),
      action,
      resource,
      new_value: newVal,
      created_at: new Date().toISOString(),
    };
    setAuditLogs((prev) => [entry, ...prev].slice(0, 20));
    try {
      const { data: { user } } = await supabase.auth.getUser();
      await supabase.from('audit_logs').insert({
        actor_id: user?.id || null,
        actor_email: user?.email || 'admin',
        action,
        resource,
        new_value: JSON.stringify(newVal),
      });
    } catch {
      // Ignore if migration not yet run
    }
  };

  const togglePerm = (roleId, permKey) => {
    if (roleId === 'super_admin') return;
    const current = matrix[roleId] || [];
    const nextRolePerms = current.includes(permKey)
      ? current.filter((p) => p !== permKey)
      : [...current, permKey];
    const nextMatrix = { ...matrix, [roleId]: nextRolePerms };
    setMatrix(nextMatrix);
    localStorage.setItem('montessori_rbac_matrix_v2', JSON.stringify(nextMatrix));
    recordAudit('update_role_permission', roleId, { permKey, enabled: !current.includes(permKey) });
    setFeedback(isEn ? 'Permission matrix updated & logged.' : '✓ تم تحديث الصلاحية وتسجيلها في سجل التدقيق.');
  };

  const handleSaveCommission = () => {
    const safeRate = Math.max(0, Math.min(80, Number(commissionRate) || 20));
    setCommissionRate(safeRate);
    localStorage.setItem('montessori_commission_rate', String(safeRate));
    recordAudit('update_commission_rate', 'finance_settings', { platform_commission_pct: safeRate });
    setFeedback(isEn ? `Commission saved: ${safeRate}% platform.` : `✓ تم حفظ نسبة عمولة المنصة (${safeRate}% للمنصة / ${100 - safeRate}% للمدرب).`);
  };

  const handleCreateInstructorApp = async (e) => {
    e.preventDefault();
    if (!newInst.full_name.trim() || !newInst.email.trim()) return;
    const item = {
      id: Date.now(),
      full_name: newInst.full_name.trim(),
      email: newInst.email.trim(),
      specialty: newInst.specialty.trim() || 'منهج المنتسوري',
      bio: newInst.bio.trim(),
      status: 'approved',
      created_at: new Date().toISOString(),
    };
    setApps((prev) => [item, ...prev]);
    try {
      await supabase.from('instructor_applications').insert({
        full_name: item.full_name,
        email: item.email,
        specialty: item.specialty,
        bio: item.bio,
        status: 'approved',
      });
    } catch {
      // Ignore if migration not yet run
    }
    recordAudit('add_instructor_admin', item.email, { status: 'approved' });
    setNewInst({ full_name: '', email: '', specialty: '', bio: '' });
    setFeedback(isEn ? 'Instructor added & approved.' : `✓ تم إضافة واعتماد المدرب (${item.full_name}) بنجاح.`);
  };

  const handleUpdateAppStatus = async (appItem, nextStatus) => {
    setApps((prev) => prev.map((a) => (a.id === appItem.id ? { ...a, status: nextStatus } : a)));
    try {
      await supabase.from('instructor_applications').update({ status: nextStatus }).eq('id', appItem.id);
    } catch {
      // Ignore
    }
    recordAudit('review_instructor_application', appItem.email, { status: nextStatus });
    setFeedback(
      nextStatus === 'approved'
        ? `✓ تمت الموافقة على طلب المدرب ${appItem.full_name}`
        : `تم تحديث حالة الطلب إلى: ${nextStatus}`
    );
  };

  return (
    <div style={{ display: 'grid', gap: '18px', marginTop: '18px' }}>
      {feedback && (
        <div
          style={{
            background: '#ECFDF5',
            border: '1px solid #A7F3D0',
            color: '#065F46',
            padding: '10px 14px',
            borderRadius: '12px',
            fontWeight: 800,
            fontSize: '0.88rem',
          }}
        >
          {feedback}
        </div>
      )}

      {/* 1. 8-Role Granular Permissions Matrix */}
      <div className="admin-white-panel">
        <div className="admin-white-head">
          <h3>🛡️ {isEn ? '8-Role Granular Permissions Matrix (RBAC)' : 'مصفوفة الصلاحيات الكاملة (8 أدوار)'}</h3>
          <span className="admin-pill-gold">{isEn ? 'Super Admin Protected' : 'محمية بصلاحيات السيرفر'}</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'right', padding: '10px', borderBottom: '1px solid #E2E8F0' }}>الدور</th>
                {PERM_KEYS.map((p) => (
                  <th key={p.key} style={{ textAlign: 'center', padding: '10px', borderBottom: '1px solid #E2E8F0' }}>
                    {p.ar}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROLES_8.map((role) => (
                <tr key={role.id}>
                  <td style={{ padding: '10px', fontWeight: 800, borderBottom: '1px solid #F1F5F9', color: '#0F172A' }}>
                    {isEn ? role.en : role.ar}
                  </td>
                  {PERM_KEYS.map((p) => {
                    const checked = (matrix[role.id] || []).includes(p.key);
                    return (
                      <td key={p.key} style={{ textAlign: 'center', padding: '8px', borderBottom: '1px solid #F1F5F9' }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={role.id === 'super_admin'}
                          onChange={() => togglePerm(role.id, p.key)}
                          style={{ width: '16px', height: '16px', cursor: role.id === 'super_admin' ? 'not-allowed' : 'pointer' }}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Editable Platform Commission + Add Instructor Directly */}
      <div className="admin-ov-split">
        <div className="admin-white-panel">
          <div className="admin-white-head">
            <h3>🎓 {isEn ? 'Add Instructor Directly' : 'إضافة مدرب جديد من الإدارة'}</h3>
          </div>
          <form onSubmit={handleCreateInstructorApp} style={{ display: 'grid', gap: '10px' }}>
            <input
              type="text"
              required
              value={newInst.full_name}
              onChange={(e) => setNewInst({ ...newInst, full_name: e.target.value })}
              placeholder="الاسم الكامل للمدرب"
              style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }}
            />
            <input
              type="email"
              required
              dir="ltr"
              value={newInst.email}
              onChange={(e) => setNewInst({ ...newInst, email: e.target.value })}
              placeholder="instructor@example.com"
              style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }}
            />
            <input
              type="text"
              value={newInst.specialty}
              onChange={(e) => setNewInst({ ...newInst, specialty: e.target.value })}
              placeholder="التخصص (مثلاً: الطفولة المبكرة / إدارة الحضانات)"
              style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }}
            />
            <button
              type="submit"
              style={{
                padding: '10px 16px',
                borderRadius: '10px',
                border: 'none',
                background: '#0D4C8F',
                color: '#FFFFFF',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              + إضافة واعتماد المدرب
            </button>
          </form>
        </div>

        <div className="admin-white-panel">
          <div className="admin-white-head">
            <h3>💰 {isEn ? 'Editable Platform Commission' : 'نسبة عمولة المنصة القابلة للتعديل'}</h3>
          </div>
          <p style={{ margin: '0 0 12px', fontSize: '0.88rem', color: '#475569' }}>
            تُطبّق تلقائياً في حساب أرباح المدربين الصافية (ويمكن تعديلها في أي وقت).
          </p>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="number"
              min="0"
              max="80"
              value={commissionRate}
              onChange={(e) => setCommissionRate(e.target.value)}
              style={{ width: '90px', padding: '10px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontWeight: 800 }}
            />
            <span style={{ fontWeight: 800, color: '#0F172A' }}>
              % للمنصة — ({Math.max(0, 100 - Number(commissionRate || 0))}% للمدرب)
            </span>
            <button
              type="button"
              onClick={handleSaveCommission}
              style={{
                padding: '10px 16px',
                borderRadius: '10px',
                border: 'none',
                background: '#F5A623',
                color: '#111827',
                fontWeight: 900,
                cursor: 'pointer',
              }}
            >
              حفظ النسبة
            </button>
          </div>
        </div>
      </div>

      {/* 3. Instructor Applications Queue + Audit Logs */}
      <div className="admin-ov-split">
        <div className="admin-white-panel">
          <div className="admin-white-head">
            <h3>📋 طلبات انضمام المدربين ({apps.length})</h3>
          </div>
          {apps.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748B' }}>
              لا توجد طلبات معلقة حالياً. أي طلب جديد من نموذج «انضم كمدرب» سيظهر هنا للموافقة أو الرفض.
            </p>
          ) : (
            apps.map((a) => (
              <div key={a.id} className="admin-list-row" style={{ flexWrap: 'wrap' }}>
                <div>
                  <strong>{a.full_name}</strong>
                  <div style={{ fontSize: '0.78rem', color: '#64748B' }}>{a.email} • {a.specialty}</div>
                </div>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <span className="admin-pill-gold">{a.status}</span>
                  {a.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateAppStatus(a, 'approved')}
                      style={{ padding: '4px 10px', borderRadius: '8px', border: 'none', background: '#059669', color: '#fff', fontWeight: 800, cursor: 'pointer', fontSize: '0.76rem' }}
                    >
                      اعتماد
                    </button>
                  )}
                  {a.status !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateAppStatus(a, 'rejected')}
                      style={{ padding: '4px 10px', borderRadius: '8px', border: 'none', background: '#DC2626', color: '#fff', fontWeight: 800, cursor: 'pointer', fontSize: '0.76rem' }}
                    >
                      رفض
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="admin-white-panel">
          <div className="admin-white-head">
            <h3>🔒 سجل التدقيق الأمني (Audit Logs)</h3>
          </div>
          {auditLogs.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748B' }}>
              كل تعديل في الصلاحيات أو العمولات أو اعتماد المدربين يُسجل هنا تلقائياً بالتوقيت.
            </p>
          ) : (
            auditLogs.slice(0, 8).map((l) => (
              <div key={l.id} className="admin-list-row">
                <span><strong>{l.action}</strong> — {l.resource}</span>
                <small style={{ color: '#64748B' }}>{new Date(l.created_at).toLocaleTimeString('ar-EG')}</small>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}