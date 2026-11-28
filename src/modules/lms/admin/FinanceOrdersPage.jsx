import { exportToExcelCsv, exportToPdfReport } from '../services/reportExportService';
import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../../../lib/supabaseClient';
import { confirmOrderPaymentAdmin } from '../services/commerceService';

export default function FinanceOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [ledger, setLedger] = useState([]);
  const [commissionRate, setCommissionRate] = useState(20);
  const [couponForm, setCouponForm] = useState({ code: '', discount_type: 'percent', discount_value: 15, max_uses: 50 });
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  async function loadFinance() {
    if (!isSupabaseConfigured || !supabase) return;
    const [oRes, cRes, lRes] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('coupons').select('*').order('created_at', { ascending: false }),
      supabase.from('financial_ledger').select('*').order('created_at', { ascending: false })
    ]);
    if (!oRes.error) setOrders(oRes.data || []);
    if (!cRes.error) setCoupons(cRes.data || []);
    if (!lRes.error) setLedger(lRes.data || []);
  }

  useEffect(() => {
    loadFinance();
  }, []);

  async function handleConfirmOrder(orderId) {
    setErrorMsg('');
    setFeedback('');
    const res = await confirmOrderPaymentAdmin({ orderId, commissionRate, note: 'تم تأكيد الدفع من الإدارة' });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setFeedback(res.alreadyPaid ? 'هذا الطلب مؤكد مسبقاً.' : 'تم تأكيد الدفع وفتح الكورس للطالب وتسجيل العمولة في السجل المالي.');
    await loadFinance();
  }

  async function handleCreateCoupon(event) {
    event.preventDefault();
    if (!couponForm.code.trim()) return;
    setErrorMsg('');
    const { error } = await supabase.from('coupons').insert({
      code: couponForm.code.trim().toUpperCase(),
      discount_type: couponForm.discount_type,
      discount_value: Number(couponForm.discount_value) || 10,
      max_uses: Number(couponForm.max_uses) || 100,
      is_active: true
    });
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setCouponForm({ code: '', discount_type: 'percent', discount_value: 15, max_uses: 50 });
    setFeedback('تم إنشاء كود الخصم بنجاح.');
    await loadFinance();
  }

  const totalRevenue = ledger.reduce((s, r) => s + (Number(r.net_paid) || 0), 0);
  const totalCommission = ledger.reduce((s, r) => s + (Number(r.platform_commission) || 0), 0);

  return (
    <div className="admin-section-card">
      <div className="admin-toolbar">
        <div>
          <h2 style={{ margin: '0 0 0.25rem' }}>الطلبات، الكوبونات، والسجل المالي</h2>
          <p className="admin-article-meta" style={{ margin: 0 }}>
            تأكيد المدفوعات المعلقة يمنح الطالب الدخول تلقائياً ويسجل عمولة المنصة وصافي المدرب.
          </p>
        </div>
        <div className="form-group" style={{ marginBottom: 0, maxWidth: '190px' }}>
          <label>نسبة عمولة المنصة (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            className="search-input"
            value={commissionRate}
            onChange={(e) => setCommissionRate(e.target.value)}
          />
        </div>
      </div>

      {errorMsg && <div className="editor-error-box">{errorMsg}</div>}
      {feedback && <div className="admin-feedback-banner"><span>{feedback}</span></div>}

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <span className="admin-stat-label">إجمالي الطلبات</span>
          <strong className="admin-stat-value">{orders.length}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">صافي المبيعات المؤكدة</span>
          <strong className="admin-stat-value">{totalRevenue} ج.م</strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">عمولة المنصة</span>
          <strong className="admin-stat-value">{totalCommission} ج.م</strong>
        </div>
      </div>

      <fieldset className="editor-fieldset">
        <legend>+ إنشاء كود خصم جديد ({coupons.length})</legend>
        <form onSubmit={handleCreateCoupon} className="editor-grid-4">
          <input
            type="text"
            dir="ltr"
            className="search-input"
            placeholder="الكود (مثل MONT20)"
            value={couponForm.code}
            onChange={(e) => setCouponForm((p) => ({ ...p, code: e.target.value }))}
            required
          />
          <select
            className="search-input"
            value={couponForm.discount_type}
            onChange={(e) => setCouponForm((p) => ({ ...p, discount_type: e.target.value }))}
          >
            <option value="percent">نسبة مئوية (%)</option>
            <option value="fixed">مبلغ ثابت (ج.م)</option>
          </select>
          <input
            type="number"
            min="1"
            className="search-input"
            placeholder="قيمة الخصم"
            value={couponForm.discount_value}
            onChange={(e) => setCouponForm((p) => ({ ...p, discount_value: e.target.value }))}
            required
          />
          <button type="submit" className="btn-primary">إضافة الكوبون</button>
        </form>
      </fieldset>

      <h3>الطلبات الواردة</h3>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button type="button" className="table-action-btn" onClick={() => exportToExcelCsv(`finance_orders_${new Date().toISOString().slice(0, 10)}.csv`, ['رقم الطلب', 'الحالة', 'المبلغ', 'التاريخ'], orders.map((o) => [o.order_number || o.id, o.status || '', o.total_amount ?? o.amount ?? 0, o.created_at ? new Date(o.created_at).toLocaleString('ar-EG') : '']))}>📊 تصدير Excel</button>
        <button type="button" className="table-action-btn" onClick={() => exportToPdfReport({ title: 'التقرير المالي للطلبات والمبيعات', subtitle: 'منصة منتسوري', summaryCards: [{ label: 'إجمالي الطلبات', value: orders.length }, { label: 'صافي الإيرادات', value: totalRevenue + ' ج.م' }, { label: 'عمولة المنصة', value: totalCommission + ' ج.م' }], headers: ['رقم الطلب', 'الحالة', 'المبلغ', 'التاريخ'], rows: orders.map((o) => [o.order_number || o.id, o.status || '', (o.total_amount ?? o.amount ?? 0) + ' ج.م', o.created_at ? new Date(o.created_at).toLocaleString('ar-EG') : '']) })}>📄 تصدير PDF</button>
      </div>
      {orders.length === 0 ? (
        <p className="admin-article-meta">لا توجد طلبات مسجلة بعد.</p>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>الطلب</th>
                <th>وسيلة الدفع والمرجع</th>
                <th>الصافي</th>
                <th>الحالة</th>
                <th>الإجراء</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((ord) => (
                <tr key={ord.id}>
                  <td dir="ltr">{ord.id.slice(0, 8)}</td>
                  <td>{ord.payment_method} — <span dir="ltr">{ord.payment_reference || '—'}</span></td>
                  <td><strong>{ord.net_amount} ج.م</strong></td>
                  <td><span className={`mini-badge ${ord.status === 'paid' ? 'badge-ok' : 'badge-brand'}`}>{ord.status}</span></td>
                  <td>
                    {ord.status !== 'paid' ? (
                      <button type="button" className="btn-primary" style={{ padding: '0.4rem 0.85rem' }} onClick={() => handleConfirmOrder(ord.id)}>
                        ✓ تأكيد الدفع وفتح الكورس
                      </button>
                    ) : (
                      <span className="admin-article-meta">تم التأكيد</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}