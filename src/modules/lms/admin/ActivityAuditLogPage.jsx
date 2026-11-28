import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { exportToExcelCsv, exportToPdfReport } from '../services/reportExportService';

export default function ActivityAuditLogPage({ onBack }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sectionFilter, setSectionFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const loadLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(300);
      if (err) throw err;
      setLogs(data || []);
    } catch (e) {
      setError(e?.message || 'تعذر تحميل سجل النشاط (تأكد من تسجيل الدخول بحساب الأدمن).');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadLogs(); }, []);

  const sections = useMemo(
    () => Array.from(new Set(logs.map((l) => l.section || l.resource_type).filter(Boolean))),
    [logs]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      const sec = l.section || l.resource_type || '';
      const okSec = sectionFilter === 'all' || sec === sectionFilter;
      const okQ = !q || `${l.actor_email || ''} ${l.action || ''} ${l.resource_type || ''} ${l.resource_id || ''} ${sec}`.toLowerCase().includes(q);
      const dt = l.created_at ? new Date(l.created_at) : null;
      const okFrom = !dateFrom || (dt && dt >= new Date(dateFrom + 'T00:00:00'));
      const okTo = !dateTo || (dt && dt <= new Date(dateTo + 'T23:59:59'));
      return okSec && okQ && okFrom && okTo;
    });
  }, [logs, search, sectionFilter, dateFrom, dateTo]);

  const handleExportExcel = () => {
    exportToExcelCsv(
      `audit_logs_${new Date().toISOString().slice(0, 10)}.csv`,
      ['التاريخ والوقت', 'المستخدم', 'الدور', 'القسم', 'الإجراء', 'المورد'],
      filtered.map((l) => [
        l.created_at ? new Date(l.created_at).toLocaleString('ar-EG') : '',
        l.actor_email || '—',
        l.actor_role || '—',
        l.section || '—',
        l.action || '—',
        `${l.resource_type || ''} ${l.resource_id || ''}`.trim(),
      ])
    );
  };

  const handleExportPdf = () => {
    exportToPdfReport({
      title: 'سجل نشاط المنصة (للإدارة فقط)',
      subtitle: `إجمالي السجلات المطابقة: ${filtered.length}`,
      summaryCards: [
        { label: 'إجمالي السجلات', value: filtered.length },
        { label: 'تعديلات الوصول', value: filtered.filter((x) => (x.section || '') === 'enrollments').length },
        { label: 'الأقسام المراقبة', value: sections.length },
      ],
      headers: ['التاريخ', 'المستخدم', 'القسم', 'الإجراء', 'المورد'],
      rows: filtered.slice(0, 120).map((l) => [
        l.created_at ? new Date(l.created_at).toLocaleString('ar-EG') : '',
        l.actor_email || '—',
        l.section || '—',
        l.action || '—',
        `${l.resource_type || ''} ${l.resource_id || ''}`.trim(),
      ]),
    });
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontWeight: 900 }}>📜 سجل النشاط والرقابة (للأدمن فقط)</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem', opacity: 0.85 }}>
            توثيق مقاوم للتلاعب لكل التعديلات على الصلاحيات، الوصول الجزئي، الكورسات، والمالية.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {onBack && (
            <button type="button" onClick={onBack} style={{ padding: '8px 14px', borderRadius: 10, border: '1.5px solid #CBD5E1', background: '#F8FAFC', color: '#0F172A', fontWeight: 800, cursor: 'pointer' }}>
              ← رجوع للرئيسية
            </button>
          )}
          <button type="button" onClick={handleExportExcel} style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#15803D', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
            📊 تصدير Excel
          </button>
          <button type="button" onClick={handleExportPdf} style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#0D4C8F', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
            📄 تصدير PDF
          </button>
          <button type="button" onClick={loadLogs} style={{ padding: '8px 14px', borderRadius: 10, border: '1.5px solid #CBD5E1', background: '#fff', color: '#0F172A', fontWeight: 800, cursor: 'pointer' }}>
            🔄 تحديث
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
        <div style={{ padding: 14, borderRadius: 14, border: '1.5px solid #E2E8F0', background: '#FFFFFF', color: '#0F172A' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 700 }}>إجمالي السجلات</div>
          <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#0D4C8F' }}>{filtered.length}</div>
        </div>
        <div style={{ padding: 14, borderRadius: 14, border: '1.5px solid #E2E8F0', background: '#FFFFFF', color: '#0F172A' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 700 }}>تعديلات الوصول والاشتراكات</div>
          <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#B45309' }}>
            {filtered.filter((l) => (l.section || '') === 'enrollments').length}
          </div>
        </div>
        <div style={{ padding: 14, borderRadius: 14, border: '1.5px solid #E2E8F0', background: '#FFFFFF', color: '#0F172A' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 700 }}>الأقسام المسجلة</div>
          <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#15803D' }}>{sections.length}</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', padding: 14, borderRadius: 14, border: '1px solid #E2E8F0', background: '#F8FAFC' }}>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث بالبريد، الإجراء، أو المعرّف..." style={{ flex: 1, minWidth: 200, padding: '8px 12px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
        <select value={sectionFilter} onChange={(e) => setSectionFilter(e.target.value)} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #CBD5E1' }}>
          <option value="all">كل الأقسام</option>
          {sections.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
      </div>

      {error && <div style={{ padding: 12, borderRadius: 10, background: '#FEF2F2', color: '#B91C1C', fontWeight: 700 }}>{error}</div>}

      {loading ? (
        <div style={{ padding: 28, textAlign: 'center', fontWeight: 700 }}>جاري تحميل سجل النشاط...</div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: 28, textAlign: 'center', color: '#64748B', fontWeight: 700 }}>لا توجد سجلات مطابقة للفلاتر الحالية.</div>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {filtered.map((l) => {
            const isOpen = expandedId === l.id;
            return (
              <div key={l.id} style={{ padding: 14, borderRadius: 14, border: '1.5px solid #E2E8F0', background: '#FFFFFF', color: '#0F172A' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <strong style={{ color: '#0D4C8F' }}>{l.action || 'action'}</strong>
                    <span style={{ margin: '0 8px', padding: '2px 8px', borderRadius: 999, background: '#FEF3C7', color: '#92400E', fontSize: '0.76rem', fontWeight: 800 }}>
                      {l.section || l.resource_type || 'system'}
                    </span>
                    <span style={{ fontSize: '0.84rem', color: '#475569' }}>
                      بواسطة: <strong>{l.actor_email || 'system'}</strong> ({l.actor_role || 'admin'})
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: '0.8rem', color: '#64748B' }}>
                      {l.created_at ? new Date(l.created_at).toLocaleString('ar-EG') : ''}
                    </span>
                    <button type="button" onClick={() => setExpandedId(isOpen ? null : l.id)} style={{ padding: '4px 10px', borderRadius: 8, border: '1px solid #CBD5E1', background: '#F8FAFC', fontSize: '0.78rem', fontWeight: 800, cursor: 'pointer' }}>
                      {isOpen ? 'إخفاء التفاصيل ▲' : 'عرض قبل/بعد ▼'}
                    </button>
                  </div>
                </div>
                {isOpen && (
                  <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px dashed #CBD5E1', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: '0.78rem' }}>
                    <div>
                      <strong>قبل التعديل:</strong>
                      <pre style={{ background: '#F8FAFC', padding: 8, borderRadius: 8, overflowX: 'auto', margin: '4px 0 0' }}>{JSON.stringify(l.before_data || {}, null, 2)}</pre>
                    </div>
                    <div>
                      <strong>بعد التعديل:</strong>
                      <pre style={{ background: '#F0FDF4', padding: 8, borderRadius: 8, overflowX: 'auto', margin: '4px 0 0' }}>{JSON.stringify(l.after_data || {}, null, 2)}</pre>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
