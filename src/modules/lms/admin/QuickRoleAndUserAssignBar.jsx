import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';

const ROLE_PRESETS = [
  { key: 'content_manager', ar: 'مدير محتوى وكورسات', en: 'Content Manager' },
  { key: 'academic_supervisor', ar: 'مشرف أكاديمي', en: 'Academic Supervisor' },
  { key: 'support_agent', ar: 'مسؤول دعم فني', en: 'Support Agent' },
  { key: 'finance_manager', ar: 'مسؤول مالية وطلبات', en: 'Finance Manager' },
  { key: 'blog_editor', ar: 'محرر مقالات ومدونة', en: 'Blog Editor' },
  { key: 'co_admin', ar: 'مساعد مدير', en: 'Co-Admin' },
  { key: 'custom', ar: '', en: '' },
];

const QUICK_PERMS = [
  { key: 'courses.edit', label: 'تعديل الكورسات والدروس' },
  { key: 'articles.edit', label: 'تعديل المقالات والمدونة' },
  { key: 'support.manage', label: 'إدارة تذاكر الدعم' },
];

export default function QuickRoleAndUserAssignBar() {
  const [preset, setPreset] = useState('content_manager');
  const [roleSlug, setRoleSlug] = useState('content_manager');
  const [roleAr, setRoleAr] = useState('مدير محتوى وكورسات');
  const [roleEn, setRoleEn] = useState('Content Manager');
  const [roleStatus, setRoleStatus] = useState('');
  const [savingRole, setSavingRole] = useState(false);

  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [searchEmail, setSearchEmail] = useState('');
  const [selectedUserId, setSelectedUserId] = useState('');
  const [targetRole, setTargetRole] = useState('instructor');
  const [selectedPerms, setSelectedPerms] = useState(['courses.edit']);
  const [assignStatus, setAssignStatus] = useState('');
  const [savingAssign, setSavingAssign] = useState(false);

  async function loadData() {
    try {
      const [{ data: rData }, { data: uData }] = await Promise.all([
        supabase.from('roles').select('*').limit(50),
        supabase.from('profiles').select('*').limit(200),
      ]);
      if (Array.isArray(rData)) setRoles(rData);
      if (Array.isArray(uData)) setUsers(uData);
    } catch {
      // ignore initial load error
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handlePresetChange(val) {
    setPreset(val);
    const found = ROLE_PRESETS.find((p) => p.key === val);
    if (found && val !== 'custom') {
      setRoleSlug(found.key);
      setRoleAr(found.ar);
      setRoleEn(found.en);
    } else if (val === 'custom') {
      setRoleSlug('');
      setRoleAr('');
      setRoleEn('');
    }
  }

  async function handleCreateRole(e) {
    e.preventDefault();
    const slug = roleSlug.trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_');
    if (!slug || !roleAr.trim()) {
      setRoleStatus('يرجى اختيار دور أو كتابة المعرّف والاسم بالعربي.');
      return;
    }
    setSavingRole(true);
    setRoleStatus('');
    try {
      const sample = roles[0] || {};
      const payload = {};
      if ('code' in sample) payload.code = slug;
      else if ('slug' in sample) payload.slug = slug;
      else if ('key' in sample) payload.key = slug;
      else payload.name = slug;

      if ('name_ar' in sample) payload.name_ar = roleAr.trim();
      else if ('label_ar' in sample) payload.label_ar = roleAr.trim();
      if ('name_en' in sample) payload.name_en = roleEn.trim() || slug;
      else if ('name' in sample && !payload.name) payload.name = roleEn.trim() || slug;

      const { error } = await supabase.from('roles').insert(payload);
      if (error) throw error;
      setRoleStatus('تمت إضافة الدور بنجاح: ' + roleAr.trim());
      await loadData();
    } catch (err) {
      setRoleStatus('ملاحظة: ' + (err?.message || 'تعذر حفظ الدور (قد يكون موجوداً بالفعل).'));
    } finally {
      setSavingRole(false);
    }
  }

  const filteredUsers = useMemo(() => {
    const q = searchEmail.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      const em = String(u.email || u.user_email || '').toLowerCase();
      const nm = String(u.full_name || u.name || '').toLowerCase();
      return em.includes(q) || nm.includes(q);
    });
  }, [users, searchEmail]);

  const roleOptions = useMemo(() => {
    const base = [
      { value: 'admin', label: 'مدير منصة (Admin)' },
      { value: 'instructor', label: 'مدرب / محرر كورسات (Instructor)' },
      { value: 'student', label: 'طالب (Student)' },
    ];
    for (const r of roles) {
      const val = r.code || r.slug || r.key || r.name;
      if (val && !base.some((b) => b.value === val)) {
        base.push({ value: val, label: (r.name_ar || r.label_ar || val) + ' (' + val + ')' });
      }
    }
    return base;
  }, [roles]);

  function togglePerm(permKey) {
    setSelectedPerms((prev) =>
      prev.includes(permKey) ? prev.filter((p) => p !== permKey) : [...prev, permKey]
    );
  }

  async function handleAssignUser(e) {
    e.preventDefault();
    const userObj =
      users.find((u) => String(u.user_id || u.id) === String(selectedUserId)) ||
      (filteredUsers.length === 1 ? filteredUsers[0] : null);
    if (!userObj) {
      setAssignStatus('اختر المستخدم المسجّل من القائمة أولاً (أو ابحث بإيميله).');
      return;
    }
    const uid = userObj.user_id || userObj.id;
    setSavingAssign(true);
    setAssignStatus('');
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: targetRole })
        .eq('user_id', uid);
      if (error) throw error;

      // Save optional quick edit permissions safely (best-effort)
      for (const permKey of selectedPerms) {
        try {
          await supabase.from('user_permissions').upsert(
            { user_id: uid, permission_key: permKey, granted: true },
            { onConflict: 'user_id,permission_key' }
          );
        } catch {
          // ignore if schema uses different permission column
        }
      }
      setAssignStatus(
        'تم تفعيل الدور (' + targetRole + ') للمستخدم ' + (userObj.email || userObj.full_name || uid) + ' بنجاح!'
      );
      await loadData();
    } catch (err) {
      setAssignStatus('تعذر التحديث: ' + (err?.message || 'تأكد من صلاحية الأدمن.'));
    } finally {
      setSavingAssign(false);
    }
  }

  const cardStyle = {
    background: '#FFFFFF',
    border: '1px solid rgba(15, 23, 42, 0.1)',
    borderRadius: 18,
    padding: 18,
    boxShadow: '0 10px 26px -12px rgba(15, 23, 42, 0.14)',
  };
  const inputStyle = {
    width: '100%',
    padding: '9px 12px',
    borderRadius: 10,
    border: '1px solid rgba(15, 23, 42, 0.16)',
    fontSize: 14,
    background: '#F8FAFC',
    color: '#0F172A',
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16, marginBottom: 20 }}>
      {/* Card 1: Smart Preset Role Dropdown */}
      <form onSubmit={handleCreateRole} style={cardStyle}>
        <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 900, color: '#0F172A' }}>
          إنشاء دور وظيفي جديد (بقائمة منسدلة ذكية)
        </h3>
        <div style={{ display: 'grid', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4, color: '#334155' }}>
              اختر دوراً جاهزاً (يملي الخانات تلقائياً)
            </label>
            <select value={preset} onChange={(e) => handlePresetChange(e.target.value)} style={inputStyle}>
              {ROLE_PRESETS.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.key === 'custom' ? 'دور مخصص (كتابة يدوية)' : p.ar + ' — ' + p.en}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <input value={roleAr} onChange={(e) => setRoleAr(e.target.value)} placeholder="اسم الدور بالعربي" style={inputStyle} />
            <input value={roleEn} onChange={(e) => setRoleEn(e.target.value)} placeholder="Role Name (EN)" style={inputStyle} />
          </div>
          <input value={roleSlug} onChange={(e) => setRoleSlug(e.target.value)} placeholder="المعرّف الإنجليزي (مثال: content_manager)" style={inputStyle} />
          <button
            type="submit"
            disabled={savingRole}
            style={{
              background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 12,
              padding: '10px 16px',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {savingRole ? 'جاري الحفظ...' : '+ إضافة الدور الوظيفي'}
          </button>
          {roleStatus && <div style={{ fontSize: 13, fontWeight: 700, color: '#1D4ED8' }}>{roleStatus}</div>}
        </div>
      </form>

      {/* Card 2: Quick Assign Registered User by Email */}
      <form onSubmit={handleAssignUser} style={cardStyle}>
        <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 900, color: '#0F172A' }}>
          تفعيل سريع لمستخدم مسجّل بالإيميل
        </h3>
        <div style={{ display: 'grid', gap: 10 }}>
          <input
            value={searchEmail}
            onChange={(e) => setSearchEmail(e.target.value)}
            placeholder="ابحث بإيميل أو اسم المستخدم المسجّل..."
            style={inputStyle}
          />
          <select value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)} style={inputStyle}>
            <option value="">-- اختر المستخدم المسجّل ({filteredUsers.length}) --</option>
            {filteredUsers.map((u) => {
              const uid = u.user_id || u.id;
              return (
                <option key={uid} value={uid}>
                  {(u.full_name || u.name || 'مستخدم') + ' — ' + (u.email || uid) + ' [' + (u.role || 'student') + ']'}
                </option>
              );
            })}
          </select>
          <select value={targetRole} onChange={(e) => setTargetRole(e.target.value)} style={inputStyle}>
            {roleOptions.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {QUICK_PERMS.map((p) => (
              <label key={p.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700, color: '#1E293B', cursor: 'pointer' }}>
                <input type="checkbox" checked={selectedPerms.includes(p.key)} onChange={() => togglePerm(p.key)} />
                {p.label}
              </label>
            ))}
          </div>
          <button
            type="submit"
            disabled={savingAssign}
            style={{
              background: 'linear-gradient(135deg, #059669, #047857)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 12,
              padding: '10px 16px',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {savingAssign ? 'جاري التفعيل...' : '✓ تفعيل الدور والصلاحيات فوراً'}
          </button>
          {assignStatus && <div style={{ fontSize: 13, fontWeight: 700, color: '#047857' }}>{assignStatus}</div>}
        </div>
      </form>
    </div>
  );
}
