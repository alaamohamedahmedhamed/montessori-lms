import { sendPlatformNotification } from '../services/notificationService';
import React, { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';

const CATEGORIES = [
  'مشاكل تسجيل الدخول',
  'الوصول للكورسات',
  'مشاكل الفيديو',
  'المدفوعات والإيصالات',
  'طلبات الاسترداد',
  'أسئلة المدربين',
  'محتوى الكورس',
  'مشاكل تقنية',
  'مشاكل الحساب',
  'أخرى',
];

const STATUSES = [
  { id: 'open', ar: 'مفتوحة' },
  { id: 'in_progress', ar: 'قيد المعالجة' },
  { id: 'waiting_for_user', ar: 'بانتظار المستخدم' },
  { id: 'resolved', ar: 'تم الحل' },
  { id: 'closed', ar: 'مغلقة' },
];

export default function SupportTicketsPage({ embeddedInAdmin = false }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(embeddedInAdmin);
  const [tickets, setTickets] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [newTicket, setNewTicket] = useState({ subject: '', category: CATEGORIES[0], message: '' });
  const [showNewForm, setShowNewForm] = useState(false);

  const loadTickets = async (u, adminFlag) => {
    try {
      let query = supabase.from('support_tickets').select('*').order('created_at', { ascending: false });
      if (!adminFlag && u?.id) query = query.eq('user_id', u.id);
      const { data } = await query;
      const list = Array.isArray(data) ? data : [];
      setTickets(list);
      if (list.length > 0 && !selectedId) setSelectedId(list[0].id);
    } catch {
      setTickets([]);
    }
  };

  useEffect(() => {
    let active = true;
    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      const u = session?.user || null;
      if (!active) return;
      setUser(u);
      const adminFlag = embeddedInAdmin || u?.email?.toLowerCase() === '3laadonkol@gmail.com';
      setIsAdmin(adminFlag);
      await loadTickets(u, adminFlag);
    }
    init();
    return () => { active = false; };
  }, [embeddedInAdmin]);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      return;
    }
    let active = true;
    async function loadMsgs() {
      try {
        const { data } = await supabase
          .from('ticket_messages')
          .select('*')
          .eq('ticket_id', selectedId)
          .order('created_at', { ascending: true });
        if (active && Array.isArray(data)) setMessages(data);
      } catch {
        if (active) setMessages([]);
      }
    }
    loadMsgs();
    return () => { active = false; };
  }, [selectedId]);

  const selectedTicket = tickets.find((t) => t.id === selectedId);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!newTicket.subject.trim() || !newTicket.message.trim()) return;
    try {
      const { data, error } = await supabase
        .from('support_tickets')
        .insert({
          user_id: user?.id || null,
          sender_name: user?.user_metadata?.full_name || user?.email || 'مستخدم المنصة',
          sender_role: isAdmin ? 'admin' : 'student',
          subject: newTicket.subject.trim(),
          category: newTicket.category,
          status: 'open',
        })
        .select()
        .single();
      if (!error && data) {
        await supabase.from('ticket_messages').insert({
          ticket_id: data.id,
          sender_id: user?.id || null,
          sender_name: data.sender_name,
          message: newTicket.message.trim(),
          is_internal: false,
        });
        setTickets((prev) => [data, ...prev]);
        setSelectedId(data.id);
        setNewTicket({ subject: '', category: CATEGORIES[0], message: '' });
        setShowNewForm(false);
      }
    } catch {
      // ignore
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!reply.trim() || !selectedId) return;
    const msgRow = {
      ticket_id: selectedId,
      sender_id: user?.id || null,
      sender_name: isAdmin ? 'فريق الدعم الفني' : (user?.user_metadata?.full_name || user?.email || 'مستخدم'),
      message: reply.trim(),
      is_internal: isAdmin ? isInternalNote : false,
    };
    try {
      const { data } = await supabase.from('ticket_messages').insert(msgRow).select().single();
      if (data) setMessages((prev) => [...prev, data]);
      if (!isInternalNote) sendPlatformNotification({ event: 'ticket_reply', subject: 'رد جديد على تذكرة: ' + (selectedTicket?.subject || ''), message: msgRow.message });
      setReply('');
      setIsInternalNote(false);
    } catch {
      // ignore
    }
  };

  const handleStatusChange = async (nextStatus) => {
    if (!selectedId || !isAdmin) return;
    setTickets((prev) => prev.map((t) => (t.id === selectedId ? { ...t, status: nextStatus } : t)));
    try {
      await supabase.from('support_tickets').update({ status: nextStatus, updated_at: new Date().toISOString() }).eq('id', selectedId);
    } catch {
      // ignore
    }
  };

  return (
    <div dir="rtl" style={{ maxWidth: embeddedInAdmin ? '100%' : '1240px', margin: embeddedInAdmin ? '0' : '24px auto', padding: embeddedInAdmin ? '0' : '0 16px 48px' }}>
      <div className="admin-ov-header" style={{ marginBottom: '16px' }}>
        <div>
          <h2>🎧 مركز الدعم الموحد (Split-Screen RTL)</h2>
          <p>تذاكر الطلاب والمدربين مع الملاحظات الداخلية السرية للفريق</p>
        </div>
        <button type="button" className="admin-quick-btn tone-gold" onClick={() => setShowNewForm((v) => !v)}>
          {showNewForm ? 'إغلاق النموذج' : '+ فتح تذكرة دعم جديدة'}
        </button>
      </div>

      {showNewForm && (
        <div className="admin-white-panel" style={{ marginBottom: '16px' }}>
          <form onSubmit={handleCreateTicket} style={{ display: 'grid', gap: '10px' }}>
            <input type="text" required value={newTicket.subject} onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })} placeholder="عنوان التذكرة..." style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
            <select value={newTicket.category} onChange={(e) => setNewTicket({ ...newTicket, category: e.target.value })} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <textarea rows="3" required value={newTicket.message} onChange={(e) => setNewTicket({ ...newTicket, message: e.target.value })} placeholder="اشرح المشكلة أو الاستفسار بالتفصيل..." style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
            <button type="submit" style={{ padding: '10px 18px', borderRadius: '10px', border: 'none', background: '#0D4C8F', color: '#fff', fontWeight: 800, cursor: 'pointer', justifySelf: 'start' }}>
              إرسال التذكرة
            </button>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 340px) minmax(0, 1fr)', gap: '16px', alignItems: 'start' }}>
        <div className="admin-white-panel" style={{ padding: '14px' }}>
          <div className="admin-white-head"><h3>📥 صندوق التذاكر ({tickets.length})</h3></div>
          {tickets.length === 0 ? (
            <p style={{ color: '#64748B', fontSize: '0.88rem' }}>لا توجد تذاكر حالياً — اضغط «+ فتح تذكرة دعم جديدة» للبدء.</p>
          ) : (
            tickets.map((t) => (
              <div
                key={t.id}
                onClick={() => setSelectedId(t.id)}
                style={{
                  padding: '12px',
                  borderRadius: '12px',
                  border: selectedId === t.id ? '2px solid #F5A623' : '1px solid #E2E8F0',
                  background: selectedId === t.id ? '#FFFBEB' : '#F8FAFC',
                  marginBottom: '8px',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
                  <strong>{t.sender_name || 'مستخدم'}</strong>
                  <span className="admin-pill-blue">{STATUSES.find((s) => s.id === t.status)?.ar || t.status}</span>
                </div>
                <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '0.9rem' }}>{t.subject}</div>
                <div style={{ fontSize: '0.76rem', color: '#64748B', marginTop: '4px' }}>{t.category}</div>
              </div>
            ))
          )}
        </div>

        <div className="admin-white-panel" style={{ minHeight: '420px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          {!selectedTicket ? (
            <p style={{ color: '#64748B' }}>اختر تذكرة من الصندوق لعرض المحادثة والرد عليها.</p>
          ) : (
            <>
              <div>
                <div className="admin-white-head" style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '12px' }}>
                  <div>
                    <h3 style={{ margin: 0 }}>{selectedTicket.subject}</h3>
                    <small style={{ color: '#64748B' }}>{selectedTicket.sender_name} • {selectedTicket.category}</small>
                  </div>
                  {isAdmin && (
                    <select
                      value={selectedTicket.status}
                      onChange={(e) => handleStatusChange(e.target.value)}
                      style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontWeight: 700 }}
                    >
                      {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.ar}</option>)}
                    </select>
                  )}
                </div>

                <div style={{ display: 'grid', gap: '10px', margin: '14px 0' }}>
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        padding: '11px 14px',
                        borderRadius: '12px',
                        background: m.is_internal ? '#FEF3C7' : (m.sender_id === user?.id ? '#0D4C8F' : '#F1F5F9'),
                        color: m.is_internal ? '#92400E' : (m.sender_id === user?.id ? '#FFFFFF' : '#0F172A'),
                        border: m.is_internal ? '1px dashed #F59E0B' : 'none',
                      }}
                    >
                      <div style={{ fontSize: '0.76rem', fontWeight: 800, opacity: 0.85, marginBottom: '4px' }}>
                        {m.is_internal ? '🔒 ملاحظة داخلية (غير مرئية للطالب/المدرب)' : m.sender_name}
                      </div>
                      <div style={{ fontSize: '0.92rem', lineHeight: 1.65 }}>{m.message}</div>
                    </div>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSendReply} style={{ borderTop: '1px solid #E2E8F0', paddingTop: '12px', display: 'grid', gap: '8px' }}>
                {isAdmin && (
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.84rem', fontWeight: 700, color: '#92400E', cursor: 'pointer' }}>
                    <input type="checkbox" checked={isInternalNote} onChange={(e) => setIsInternalNote(e.target.checked)} />
                    <span>🔒 إرسال كملاحظة داخلية للفريق فقط</span>
                  </label>
                )}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    required
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder={isInternalNote ? 'اكتب ملاحظة داخلية سرية...' : 'اكتب ردك هنا...'}
                    style={{ flex: 1, padding: '10px 12px', borderRadius: '10px', border: '1.5px solid #CBD5E1' }}
                  />
                  <button type="submit" style={{ padding: '10px 18px', borderRadius: '10px', border: 'none', background: isInternalNote ? '#F5A623' : '#0D4C8F', color: isInternalNote ? '#111827' : '#fff', fontWeight: 800, cursor: 'pointer' }}>
                    إرسال
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}