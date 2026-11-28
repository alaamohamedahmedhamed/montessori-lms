import React, { useMemo, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { logPlatformAudit } from '../services/granularAccessService';
import { exportToExcelCsv, exportToPdfReport } from '../services/reportExportService';

export default function FinanceFiltersAndRefundBar({ orders = [], onRefundCompleted }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [refundOrderId, setRefundOrderId] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [processing, setProcessing] = useState(false);
  const [msg, setMsg] = useState('');

  const commissionRate = useMemo(() => {
    const saved = Number(localStorage.getItem('montessori_commission_rate') || 20);
    return Number.isFinite(saved) && saved >= 0 && saved <= 100 ? saved / 100 : 0.2;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const st = String(o.status || '').toLowerCase();
      const okSt = statusFilter === 'all' || st === statusFilter;
      const okQ = !q || `${o.order_number || ''} ${o.id || ''} ${o.buyer_email || ''} ${o.course_title || ''}`.toLowerCase().includes(q);
      const dt = o.created_at ? new Date(o.created_at) : null;
      const okFrom = !dateFrom || (dt && dt >= new Date(dateFrom + 'T00:00:00'));
      const okTo = !dateTo || (dt && dt <= new Date(dateTo + 'T23:59:59'));
      return okSt && okQ && okFrom && okTo;
    });
  }, [orders, search, statusFilter, dateFrom, dateTo]);

  const totals = useMemo(() => {
    let gross = 0;
    let refunded = 0;
    for (const o of filtered) {
      const amt = Number(o.total_amount ?? o.amount ?? 0) || 0;
      const st = String(o.status || '').toLowerCase();
      if (st === 'refunded') refunded += amt;
      else if (['paid', 'completed', 'approved', 'confirmed'].includes(st)) gross += amt;
    }
    const netSales = Math.max(0, gross - refunded);
    const commission = Math.round(netSales * commissionRate * 100) / 100;
    const instructorNet = Math.round((netSales - commission) * 100) / 100;
    return { gross, refunded, netSales, commission, instructorNet };
  }, [filtered, commissionRate]);

  const paidOrders = useMemo(
    () => orders.filter((o) => ['paid', 'completed', 'approved', 'confirmed'].includes(String(o.status || '').toLowerCase())),
    [orders]
  );

  const handleRefund = async (e) => {
    e.preventDefault();
    if (!refundOrderId) return;
    setProcessing(true);
    setMsg('');
    try {
      const target = orders.find((o) => String(o.id) === String(refundOrderId));
      const { error } = await supabase
        .from('orders')
        .update({ status: 'refunded' })
        .eq('id', refundOrderId);
      if (error) throw error;

      await logPlatformAudit({
        section: 'finance',
        action: 'issue_refund',
        resourceType: 'order',
        resourceId: refundOrderId,
        beforeData: { status: target?.status, amount: target?.total_amount ?? target?.amount },
        afterData: { status: 'refunded', reason: refundReason.trim() || 'مرتجع إداري' },
      });

      setMsg('تم إصدار المرتجع (Refund) بنجاح وتوثيقه في سجل النشاط.');
      setRefundOrderId('');
      setRefundReason('');
      if (onRefundCompleted) onRefundCompleted();
    } catch (err) {
      setMsg(`تعذر إصدار المرتجع: ${err?.message || 'خطأ غير متوقع'}`);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: 14, marginBottom: 18, padding: 16, borderRadius: 16, border: '1.5px solid #E2E8F0', background: '#F8FAFC', color: '#0F172A' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <strong style={{ fontSize: '0.96rem', color: '#0D4C8F' }}>📊 فلاتر المالية، معادلة الصافي، وإدارة المرتجعات (Refunds)</strong>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="table-action-btn"
            onClick={() =>
              exportToExcelCsv(
                `filtered_finance_${new Date().toISOString().slice(0, 10)}.csv`,
                ['رقم الطلب', 'الحالة', 'المبلغ', 'التاريخ'],
                filtered.map((o) => [o.order_number || o.id, o.status || '', o.total_amount ?? o.amount ?? 0, o.created_at ? new Date(o.created_at).toLocaleString('ar-EG') : ''])
              )
            }
          >
            📊 تصدير المفلتر Excel
          </button>
          <button
            type="button"
            className="table-action-btn"
            onClick={() =>
              exportToPdfReport({
                title: 'التقرير المالي المفلتر (شامل المرتجعات والصافي)',
                subtitle: `الطلبات المطابقة: ${filtered.length} | نسبة العمولة: ${Math.round(commissionRate * 100)}%`,
                summaryCards: [
                  { label: 'إجمالي المبيعات', value: `${totals.gross} ج.م` },
                  { label: 'المرتجعات', value: `${totals.refunded} ج.م` },
                  { label: 'صافي المبيعات', value: `${totals.netSales} ج.م` },
                  { label: 'عمولة المنصة', value: `${totals.commission} ج.م` },
                  { label: 'صافي المدربين', value: `${totals.instructorNet} ج.م` },
                ],
                headers: ['رقم الطلب', 'الحالة', 'المبلغ', 'التاريخ'],
                rows: filtered.map((o) => [o.order_number || o.id, o.status || '', `${o.total_amount ?? o.amount ?? 0} ج.م`, o.created_at ? new Date(o.created_at).toLocaleString('ar-EG') : '']),
              })
            }
          >
            📄 تصدير المفلتر PDF
          </button>
        </div>
      </div>

      {/* الفلاتر المتعددة */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث برقم الطلب أو البريد أو الكورس..." style={{ flex: 1, minWidth: 190, padding: '7px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }}>
          <option value="all">كل الحالات ({orders.length})</option>
          <option value="paid">مدفوع (paid)</option>
          <option value="pending">معلق (pending)</option>
          <option value="refunded">مرتجع (refunded)</option>
          <option value="cancelled">ملغي (cancelled)</option>
        </select>
        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
      </div>

      {/* معادلة الصافي الشفافة */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8, fontSize: '0.82rem' }}>
        <div style={{ background: '#fff', padding: 10, borderRadius: 10, border: '1px solid #E2E8F0' }}>الإجمالي: <strong>{totals.gross} ج.م</strong></div>
        <div style={{ background: '#FEF2F2', padding: 10, borderRadius: 10, border: '1px solid #FECACA', color: '#B91C1C' }}>المرتجعات: <strong>-{totals.refunded} ج.م</strong></div>
        <div style={{ background: '#EFF6FF', padding: 10, borderRadius: 10, border: '1px solid #BFDBFE', color: '#0D4C8F' }}>صافي المبيعات: <strong>{totals.netSales} ج.م</strong></div>
        <div style={{ background: '#FEF3C7', padding: 10, borderRadius: 10, border: '1px solid #FDE68A', color: '#92400E' }}>عمولة ({Math.round(commissionRate * 100)}%): <strong>{totals.commission} ج.م</strong></div>
        <div style={{ background: '#F0FDF4', padding: 10, borderRadius: 10, border: '1px solid #BBF7D0', color: '#15803D' }}>صافي المدربين: <strong>{totals.instructorNet} ج.م</strong></div>
      </div>

      {/* إصدار مرتجع (Refund) */}
      <form onSubmit={handleRefund} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', paddingTop: 10, borderTop: '1px dashed #CBD5E1' }}>
        <strong style={{ fontSize: '0.84rem' }}>↩️ إصدار مرتجع:</strong>
        <select value={refundOrderId} onChange={(e) => setRefundOrderId(e.target.value)} style={{ minWidth: 200, padding: '7px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }}>
          <option value="">اختر طلباً مدفوعاً...</option>
          {paidOrders.map((o) => (
            <option key={o.id} value={o.id}>
              #{o.order_number || String(o.id).slice(0, 8)} — {o.total_amount ?? o.amount ?? 0} ج.م
            </option>
          ))}
        </select>
        <input value={refundReason} onChange={(e) => setRefundReason(e.target.value)} placeholder="سبب المرتجع..." style={{ flex: 1, minWidth: 160, padding: '7px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
        <button type="submit" disabled={processing || !refundOrderId} style={{ padding: '7px 14px', borderRadius: 8, border: 'none', background: '#B91C1C', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
          {processing ? 'جاري التنفيذ...' : 'تأكيد المرتجع'}
        </button>
      </form>
      {msg && <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0D4C8F' }}>{msg}</div>}
    </div>
  );
}
