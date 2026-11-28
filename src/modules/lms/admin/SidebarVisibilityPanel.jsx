import React, { useState } from 'react';
import {
  ALL_SIDEBAR_SECTIONS,
  loadSidebarRoleConfig,
  saveSidebarRoleConfig,
} from '../services/sidebarConfigService';

const ROLE_OPTIONS = [
  { id: 'admin', label: 'مدير المنصة (Admin)' },
  { id: 'content_manager', label: 'مشرف المحتوى والكورسات' },
  { id: 'finance_manager', label: 'مشرف المالية والمدفوعات' },
  { id: 'support_agent', label: 'مسؤول الدعم الفني' },
  { id: 'instructor', label: 'المدرب (Instructor)' },
];

export default function SidebarVisibilityPanel() {
  const [role, setRole] = useState('content_manager');
  const [config, setConfig] = useState(() => loadSidebarRoleConfig());
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const allIds = ALL_SIDEBAR_SECTIONS.map((s) => s.id);
  const current = config[role] || { hidden: [], order: allIds };
  const orderedIds = [...(current.order || allIds), ...allIds.filter((id) => !(current.order || allIds).includes(id))];
  const hiddenSet = new Set(current.hidden || []);

  const toggleSection = (id) => {
    if (role === 'admin' && (id === 'overview' || id === 'rbac')) return;
    const nextHidden = new Set(hiddenSet);
    if (nextHidden.has(id)) nextHidden.delete(id);
    else nextHidden.add(id);
    setConfig((prev) => ({ ...prev, [role]: { order: orderedIds, hidden: Array.from(nextHidden) } }));
  };

  const move = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= orderedIds.length) return;
    const nextOrder = [...orderedIds];
    [nextOrder[idx], nextOrder[target]] = [nextOrder[target], nextOrder[idx]];
    setConfig((prev) => ({ ...prev, [role]: { order: nextOrder, hidden: Array.from(hiddenSet) } }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    try {
      await saveSidebarRoleConfig(role, { order: orderedIds, hidden: Array.from(hiddenSet) });
      setMsg('تم حفظ صلاحيات وترتيب أقسام القائمة الجانبية وتوثيقها في سجل النشاط.');
    } catch (e) {
      setMsg(`تعذر الحفظ: ${e?.message || 'خطأ'}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ marginTop: 18, padding: 20, borderRadius: 16, border: '1.5px solid #E2E8F0', background: '#FFFFFF', color: '#0F172A', display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontWeight: 900 }}>🧭 صلاحيات وترتيب أقسام القائمة الجانبية لكل دور</h3>
          <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#475569' }}>
            تحكم في الأقسام الظاهرة والمخفية وترتيبها لكل دور بدون كسر التنقل.
          </p>
        </div>
        <select value={role} onChange={(e) => { setRole(e.target.value); setMsg(''); }} style={{ padding: '8px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1', fontFamily: 'inherit', fontWeight: 700 }}>
          {ROLE_OPTIONS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
        </select>
      </div>

      <div style={{ display: 'grid', gap: 8 }}>
        {orderedIds.map((id, idx) => {
          const meta = ALL_SIDEBAR_SECTIONS.find((s) => s.id === id);
          if (!meta) return null;
          const isVisible = !hiddenSet.has(id);
          const locked = role === 'admin' && (id === 'overview' || id === 'rbac');
          return (
            <div key={id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: 10, border: '1px solid #E2E8F0', background: isVisible ? '#F8FAFC' : '#FEF2F2' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, cursor: locked ? 'not-allowed' : 'pointer' }}>
                <input type="checkbox" checked={isVisible} disabled={locked} onChange={() => toggleSection(id)} />
                <span>{meta.label} {locked ? '(إلزامي للأدمن)' : ''}</span>
              </label>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} style={{ padding: '3px 8px', borderRadius: 6, border: '1px solid #CBD5E1', background: '#fff', cursor: 'pointer' }}>↑</button>
                <button type="button" onClick={() => move(idx, 1)} disabled={idx === orderedIds.length - 1} style={{ padding: '3px 8px', borderRadius: 6, border: '1px solid #CBD5E1', background: '#fff', cursor: 'pointer' }}>↓</button>
              </div>
            </div>
          );
        })}
      </div>

      {msg && <div style={{ padding: 10, borderRadius: 10, background: '#F0FDF4', color: '#15803D', fontWeight: 700 }}>{msg}</div>}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" onClick={handleSave} disabled={saving} style={{ padding: '9px 22px', borderRadius: 10, border: 'none', background: '#0D4C8F', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
          {saving ? 'جاري الحفظ...' : '💾 حفظ صلاحيات السايدبار'}
        </button>
      </div>
    </div>
  );
}
