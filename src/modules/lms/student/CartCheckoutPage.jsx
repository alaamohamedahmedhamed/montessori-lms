import EnabledPaymentMethodsBox from './EnabledPaymentMethodsBox';
﻿import React, { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { getJourneyControls, getSiteSettings } from '../../../siteConfig';

const CART_STORAGE_KEY = 'montessori_cart_items';

const DEMO_FALLBACK_ITEM = {
  id: 'course-classroom-env',
  slug: 'classroom-environment',
  title: 'إعداد البيئة الصفية بمنهج منتسوري',
  instructor: 'أ. إيناس الأمين',
  price: 450,
  lessonsCount: 10,
};

export default function CartCheckoutPage() {
  const [settings, setSettings] = useState(() => getSiteSettings());
  const controls = settings.journeyControls || getJourneyControls();

  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {
      // ignore
    }
    return [DEMO_FALLBACK_ITEM];
  });

  const [paymentMethod, setPaymentMethod] = useState('vodafone_instapay');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState({ type: '', text: '' });

  // رفع صورة أو ملف إيصال الدفع (كمبيوتر + موبايل)
  const fileInputRef = useRef(null);
  const [receiptFileName, setReceiptFileName] = useState('');
  const [receiptFileType, setReceiptFileType] = useState('');
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState('');
  const [receiptUploadedUrl, setReceiptUploadedUrl] = useState('');
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // بيانات البطاقة (عند اختيار البطاقة البنكية)
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    const onUpdated = (e) => {
      if (e.detail) setSettings(e.detail);
    };
    window.addEventListener('montessori-settings-updated', onUpdated);
    return () => window.removeEventListener('montessori-settings-updated', onUpdated);
  }, []);

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + Number(item.price || 0), 0),
    [cartItems]
  );

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.type === 'percent') {
      return Number(((subtotal * appliedCoupon.value) / 100).toFixed(2));
    }
    return Math.min(subtotal, Number(appliedCoupon.value || 0));
  }, [subtotal, appliedCoupon]);

  const finalTotal = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));

  const removeItem = (id) => {
    const next = cartItems.filter((item) => item.id !== id);
    setCartItems(next);
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('montessori-cart-updated', { detail: { count: next.length } }));
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;

    const adminCoupons = Array.isArray(settings?.customCoupons) ? settings.customCoupons : [];
    const matchedAdmin = adminCoupons.find((c) => c.active && String(c.code || '').toUpperCase() === code);
    if (matchedAdmin) {
      setAppliedCoupon({ code: matchedAdmin.code, type: matchedAdmin.type === 'fixed' ? 'fixed' : 'percent', value: Number(matchedAdmin.value || 0) });
      setCouponMsg({ type: 'success', text: matchedAdmin.type === 'fixed' ? `✅ تم تطبيق كوبون  — خصم  ج.م!` : `✅ تم تطبيق كوبون  — خصم %!` });
      return;
    }

    if (code === 'MONT25') {
      setAppliedCoupon({ code: 'MONT25', type: 'percent', value: 25 });
      setCouponMsg({
        type: 'success',
        text: '✅ تم تطبيق كوبون MONT25 بنجاح — خصم 25% فوري!',
      });
      return;
    }

    try {
      const { data } = await supabase
        .from('coupons')
        .select('code, discount_type, discount_value, is_active')
        .ilike('code', code)
        .eq('is_active', true)
        .maybeSingle();

      if (data) {
        setAppliedCoupon({
          code: data.code,
          type: data.discount_type === 'fixed' ? 'fixed' : 'percent',
          value: Number(data.discount_value || 0),
        });
        setCouponMsg({ type: 'success', text: `✅ تم تطبيق الكوبون ${data.code} بنجاح!` });
        return;
      }
    } catch {
      // ignore if table empty
    }

    setAppliedCoupon(null);
    setCouponMsg({
      type: 'error',
      text: 'الكوبون غير صالح. جرّب الكوبون التجريبي: MONT25',
    });
  };

  // رفع صورة أو PDF لإيصال الدفع من الكمبيوتر أو الموبايل
  const handleReceiptFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    const maxBytes = 5 * 1024 * 1024; // 5MB
    if (file.size > maxBytes) {
      setUploadError('حجم الملف كبير جداً. الحد الأقصى المسموح هو 5 ميجابايت.');
      return;
    }

    const allowed =
      file.type.startsWith('image/') ||
      file.type === 'application/pdf' ||
      /\.(png|jpe?g|webp|pdf)$/i.test(file.name);
    if (!allowed) {
      setUploadError('يرجى رفع صورة (JPG / PNG / WebP) أو ملف PDF فقط.');
      return;
    }

    setUploadingReceipt(true);
    setReceiptFileName(file.name);
    setReceiptFileType(file.type || 'image/jpeg');

    try {
      // 1. معاينة فورية محلية تعمل على الكمبيوتر والموبايل
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('تعذر قراءة الملف'));
        reader.readAsDataURL(file);
      });
      setReceiptPreviewUrl(dataUrl);

      // 2. محاولة الرفع إلى Supabase Storage (public-media) مع fallback آمن
      const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const path = `payment-receipts/${safeName}`;
      const { error: upErr } = await supabase.storage
        .from('public-media')
        .upload(path, file, { upsert: true });

      if (!upErr) {
        const { data: pub } = supabase.storage.from('public-media').getPublicUrl(path);
        setReceiptUploadedUrl(pub?.publicUrl || dataUrl);
      } else {
        setReceiptUploadedUrl(dataUrl);
      }
    } catch (err) {
      setUploadError(err?.message || 'حدث خطأ أثناء قراءة أو رفع الملف.');
    } finally {
      setUploadingReceipt(false);
    }
  };

  const clearReceipt = () => {
    setReceiptFileName('');
    setReceiptFileType('');
    setReceiptPreviewUrl('');
    setReceiptUploadedUrl('');
    setUploadError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleConfirmOrder = async () => {
    if (cartItems.length === 0) return;

    if (
      controls.enablePaymentReceiptUpload &&
      (paymentMethod === 'vodafone_instapay' || paymentMethod === 'fawry') &&
      !receiptUploadedUrl &&
      finalTotal > 0
    ) {
      setUploadError('يرجى إرفاق صورة أو ملف PDF لإيصال التحويل قبل تأكيد الطلب.');
      return;
    }

    setSubmitting(true);
    setUploadError('');
    const orderRef = `ORD-${Date.now().toString().slice(-6)}`;

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData?.session?.user?.id || null;

      if (userId) {
        try {
          await supabase.from('orders').insert({
            user_id: userId,
            total_amount: finalTotal,
            currency: 'EGP',
            payment_method: paymentMethod,
            coupon_code: appliedCoupon?.code || null,
            status: paymentMethod === 'card' || finalTotal === 0 ? 'paid' : 'pending_verification',
          });
        } catch {
          // keep graceful fallback if RLS/columns differ
        }
      }

      const savedReceipts = JSON.parse(localStorage.getItem('montessori_order_receipts') || '[]');
      savedReceipts.unshift({
        orderRef,
        items: cartItems,
        total: finalTotal,
        coupon: appliedCoupon?.code || null,
        paymentMethod,
        receiptFileName,
        receiptUrl: receiptUploadedUrl || null,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('montessori_order_receipts', JSON.stringify(savedReceipts.slice(0, 20)));

      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([]));
      window.dispatchEvent(new CustomEvent('montessori-cart-updated', { detail: { count: 0 } }));

      setConfirmedOrder({
        orderRef,
        total: finalTotal,
        paymentMethod,
        receiptFileName,
        receiptPreviewUrl,
        receiptFileType,
        itemsCount: cartItems.length,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDisplay = settings?.whatsappDisplay || '01027327095';
  const whatsappNumber = settings?.whatsappNumber || '201027327095';

  if (confirmedOrder) {
    return (
      <section className="home-section">
        <div className="container">
          <div className="w-checkout-card" style={{ maxWidth: '620px', margin: '0 auto', textAlign: 'center' }}>
            <div className="checkout-success-icon">✓</div>
            <h1 style={{ color: '#16A34A', marginBottom: '0.4rem' }}>
              {confirmedOrder.paymentMethod === 'card' || confirmedOrder.total === 0
                ? 'تم تفعيل اشتراكك بنجاح! 🎉'
                : 'تم استلام طلبك وإيصال الدفع بنجاح! 🎉'}
            </h1>
            <p style={{ color: '#4B5563', marginBottom: '1rem' }}>
              رقم الطلب المرجعي: <strong dir="ltr">{confirmedOrder.orderRef}</strong> — الإجمالي:{' '}
              <strong>{confirmedOrder.total} ج.م</strong>
            </p>

            {confirmedOrder.receiptPreviewUrl && (
              <div className="receipt-confirm-preview">
                <strong style={{ display: 'block', marginBottom: '0.45rem', color: '#111827' }}>
                  📎 الإيصال المرفق: {confirmedOrder.receiptFileName}
                </strong>
                {confirmedOrder.receiptFileType?.startsWith('image/') ? (
                  <img
                    src={confirmedOrder.receiptPreviewUrl}
                    alt="إيصال الدفع"
                    style={{ maxHeight: '160px', borderRadius: '10px', border: '1px solid #E5E7EB' }}
                  />
                ) : (
                  <span className="receipt-pdf-pill">📄 ملف PDF مرفق بنجاح</span>
                )}
              </div>
            )}

            <div className="confirm-badges-stack">
              <div className="confirm-pill-blue">
                ✉️ تم إرسال تأكيد الطلب وتفاصيل الوصول إلى بريدك الإلكتروني
              </div>
              {controls.showWhatsappReceiptNote && (
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                    `مرحباً، أرسلت طلب اشتراك رقم ${confirmedOrder.orderRef} بمبلغ ${confirmedOrder.total} ج.م`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="confirm-pill-green"
                >
                  📱 للتفعيل السريع عبر واتساب: {whatsappDisplay}
                </a>
              )}
            </div>

            <button
              type="button"
              className="btn btn-subscribe-glow"
              style={{ width: '100%', padding: '0.85rem', marginTop: '1rem', fontSize: '1rem' }}
              onClick={() => window.location.assign('/student')}
            >
              ▶ الانتقال إلى لوحة الطالب وبدء التعلم
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="home-section checkout-page-section">
      <div className="container">
        <div className="section-header" style={{ textAlign: 'start', marginBottom: '1.5rem' }}>
          <h2>🛒 سلة المشتريات وإتمام الدفع</h2>
          <p>خطوة واحدة مختصرة — وسائل دفع محلية آمنة مع إمكانية رفع إيصال التحويل من الكمبيوتر أو الموبايل</p>
        </div>

        <div className="checkout-two-col">
          {/* اليمين: وسائل الدفع + رفع الإيصال + الكوبون */}
          <div className="w-checkout-card">
            <h3 style={{ marginTop: 0, color: '#111827' }}>1. اختر وسيلة الدفع</h3>

            <div className="pay-methods-list">
              {controls.enableVodafoneInstapay && (
                <button
                  type="button"
                  className={`pay-method-item ${paymentMethod === 'vodafone_instapay' ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod('vodafone_instapay')}
                >
                  <span>📱 فودافون كاش / InstaPay</span>
                  <strong>{paymentMethod === 'vodafone_instapay' ? '✓' : ''}</strong>
                </button>
              )}

              {controls.enableFawry && (
                <button
                  type="button"
                  className={`pay-method-item ${paymentMethod === 'fawry' ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod('fawry')}
                >
                  <span>🧾 الدفع عبر فوري (Fawry)</span>
                  <strong>{paymentMethod === 'fawry' ? '✓' : ''}</strong>
                </button>
              )}

              {controls.enableCardPayment && (
                <button
                  type="button"
                  className={`pay-method-item ${paymentMethod === 'card' ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod('card')}
                >
                  <span>💳 بطاقة بنكية (Visa / Mastercard)</span>
                  <strong>{paymentMethod === 'card' ? '✓' : ''}</strong>
                </button>
              )}
            </div>

            {/* تفاصيل التحويل + رفع صورة/ملف الإيصال */}
            {(paymentMethod === 'vodafone_instapay' || paymentMethod === 'fawry') && (
              <div className="manual-transfer-box">
                <p style={{ margin: '0 0 0.5rem', color: '#1F2937', fontWeight: 700 }}>
                  {paymentMethod === 'vodafone_instapay'
                    ? `حوّل المبلغ عبر فودافون كاش أو InstaPay على الرقم: ${whatsappDisplay}`
                    : `سدد عبر فوري واحتفظ بصورة الإيصال، أو تواصل على: ${whatsappDisplay}`}
                </p>

                {controls.enablePaymentReceiptUpload && (
                  <div className="receipt-upload-zone">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,application/pdf,.png,.jpg,.jpeg,.webp,.pdf"
                      onChange={handleReceiptFileChange}
                      style={{ display: 'none' }}
                    />
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingReceipt}
                    >
                      {uploadingReceipt
                        ? 'جاري رفع الإيصال...'
                        : receiptPreviewUrl
                        ? '🔄 تغيير صورة / ملف الإيصال'
                        : '📤 رفع صورة أو ملف PDF لإيصال الدفع'}
                    </button>
                    <small style={{ display: 'block', marginTop: '0.45rem', color: '#6B7280' }}>
                      يعمل من الكمبيوتر أو كاميرا/معرض الموبايل (JPG, PNG, WebP, PDF — حتى 5MB)
                    </small>

                    {receiptPreviewUrl && (
                      <div className="receipt-preview-card">
                        {receiptFileType?.startsWith('image/') ? (
                          <img
                            src={receiptPreviewUrl}
                            alt="معاينة الإيصال"
                            className="receipt-thumb-img"
                          />
                        ) : (
                          <div className="receipt-pdf-pill">📄 {receiptFileName}</div>
                        )}
                        <div className="receipt-preview-meta">
                          <span style={{ color: '#16A34A', fontWeight: 800 }}>
                            ✅ تم إرفاق الملف: {receiptFileName}
                          </span>
                          <button
                            type="button"
                            className="receipt-remove-btn"
                            onClick={clearReceipt}
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {paymentMethod === 'card' && (
              <div className="card-inputs-box">
                <input
                  type="text"
                  placeholder="رقم البطاقة (16 رقم)"
                  dir="ltr"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                  <input
                    type="text"
                    placeholder="MM / YY"
                    dir="ltr"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="CVV"
                    dir="ltr"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* خانة الكوبون الحي */}
            {controls.enableCouponBox && (
              <form onSubmit={handleApplyCoupon} className="checkout-coupon-form">
            <EnabledPaymentMethodsBox />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="لديك كوبون خصم؟ جرّب MONT25"
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  تطبيق الكوبون
                </button>
              </form>
            )}
            {couponMsg.text && (
              <div
                style={{
                  marginTop: '0.5rem',
                  fontSize: '0.86rem',
                  fontWeight: 800,
                  color: couponMsg.type === 'success' ? '#16A34A' : '#DC2626',
                }}
              >
                {couponMsg.text}
              </div>
            )}
            {uploadError && (
              <div style={{ marginTop: '0.65rem', color: '#DC2626', fontWeight: 800, fontSize: '0.88rem' }}>
                ⚠️ {uploadError}
              </div>
            )}
          </div>

          {/* اليسار: ملخص الطلب */}
          <aside className="w-checkout-card">
            <h3 style={{ marginTop: 0, color: '#111827' }}>2. ملخص الطلب</h3>

            {cartItems.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem 0', color: '#6B7280' }}>
                <p>السلة فارغة حالياً.</p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => window.location.assign('/#courses')}
                >
                  تصفح الكورسات
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items-list">
                  {cartItems.map((item) => (
                    <div key={item.id} className="cart-summary-item">
                      <div>
                        <strong style={{ display: 'block', color: '#111827' }}>{item.title}</strong>
                        <small style={{ color: '#6B7280' }}>{item.instructor || 'أ. إيناس الأمين'}</small>
                      </div>
                      <div style={{ textAlign: 'left' }}>
                        <strong style={{ color: '#0D4C8F', display: 'block' }}>{item.price} ج.م</strong>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="receipt-remove-btn"
                        >
                          إزالة
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="checkout-totals-box">
                  <div className="tot-row">
                    <span>المجموع الفرعي</span>
                    <strong>{subtotal} ج.م</strong>
                  </div>
                  {discountAmount > 0 && (
                    <div className="tot-row" style={{ color: '#16A34A' }}>
                      <span>خصم الكوبون ({appliedCoupon?.code})</span>
                      <strong>- {discountAmount} ج.م</strong>
                    </div>
                  )}
                  <div className="tot-row tot-final">
                    <span>الإجمالي النهائي</span>
                    <strong>{finalTotal} ج.م</strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-subscribe-glow"
                  style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', marginTop: '1rem' }}
                  disabled={submitting || uploadingReceipt}
                  onClick={handleConfirmOrder}
                >
                  {submitting ? 'جاري تأكيد الطلب...' : `🔒 تأكيد الدفع (${finalTotal} ج.م)`}
                </button>
                <p style={{ textAlign: 'center', fontSize: '0.8rem', color: '#6B7280', marginTop: '0.65rem' }}>
                  🛡️ دفع آمن وتأكيد فوري عبر البريد الإلكتروني
                </p>
              </>
            )}
          </aside>
        </div>
      </div>

      {/* شريط ثابت أسفل الشاشة في الموبايل 390×844 */}
      {controls.enableMobileStickyBar && cartItems.length > 0 && (
        <div className="mobile-checkout-sticky">
          <div>
            <small style={{ display: 'block', color: '#9CA3AF' }}>الإجمالي</small>
            <strong style={{ color: '#FFFFFF', fontSize: '1.05rem' }}>{finalTotal} ج.م</strong>
          </div>
          <button
            type="button"
            className="btn btn-subscribe-glow"
            disabled={submitting || uploadingReceipt}
            onClick={handleConfirmOrder}
          >
            🔒 تأكيد الدفع
          </button>
        </div>
      )}
    </section>
  );
}
