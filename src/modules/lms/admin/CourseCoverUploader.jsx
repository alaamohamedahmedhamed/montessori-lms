import React, { useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';

export default function CourseCoverUploader({ currentUrl = '', onUploaded }) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const handlePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) {
      setErr('يُسمح فقط بصور PNG / JPG / WEBP.');
      e.target.value = '';
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setErr('الحد الأقصى لحجم الصورة 4 ميجابايت.');
      e.target.value = '';
      return;
    }
    setUploading(true);
    try {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const path = `courses/cover_${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('public-media')
        .upload(path, file, { cacheControl: '3600', upsert: true, contentType: file.type });

      if (!upErr) {
        const { data: pub } = supabase.storage.from('public-media').getPublicUrl(path);
        if (pub?.publicUrl) {
          onUploaded(pub.publicUrl);
          return;
        }
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') onUploaded(reader.result);
      };
      reader.readAsDataURL(file);
    } catch (ex) {
      setErr(ex?.message || 'تعذر رفع الصورة.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 10, border: '1.5px solid #0D4C8F', background: '#EFF6FF', color: '#0D4C8F', fontWeight: 800, fontSize: '0.84rem', cursor: uploading ? 'wait' : 'pointer' }}>
        {uploading ? '⏳ جاري رفع الصورة...' : '📤 رفع صورة الغلاف من الجهاز'}
        <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={uploading} onChange={handlePick} style={{ display: 'none' }} />
      </label>
      {currentUrl && (
        <img src={currentUrl} alt="معاينة الغلاف" style={{ width: 64, height: 44, objectFit: 'cover', borderRadius: 8, border: '1.5px solid #CBD5E1' }} />
      )}
      {err && <span style={{ color: '#B91C1C', fontSize: '0.8rem', fontWeight: 700 }}>{err}</span>}
    </div>
  );
}
