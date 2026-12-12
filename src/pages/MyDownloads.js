import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, FileText } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { money } from '../lib/currency';
import { CardListSkeleton } from '../components/Skeleton';
import { dlLink } from '../lib/dlProxy';

const peso = (n) => money(n, 'fixed');
const when = (d) => new Date(d).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });

export default function MyDownloads() {
  const nav = useNavigate();
  const { user, loading } = useAuth();
  const { show } = useToast();
  const [rows, setRows] = useState(null);
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('digital_my_files');
    setRows(error || !Array.isArray(data) ? [] : data);
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!user) { nav('/signin', { replace: true }); return; }
    load();
  }, [loading, user, nav, load]);

  const back = () => { const idx = window.history.state?.idx ?? 0; if (idx > 0) nav(-1); else nav('/'); };

  const dl = async (r) => {
    if (busy) return;
    setBusy(r.item_id);
    const g = await supabase.rpc('digital_get_download', { p_item: r.item_id });
    if (g.error || !g.data || !g.data.ok) { setBusy(''); show((g.data && g.data.error) || 'Could not prepare your download. Please try again.'); load(); return; }
    const { data, error } = await supabase.storage.from('digital-files').createSignedUrl(g.data.path, 60, { download: g.data.name || true });
    setBusy('');
    if (error || !data || !data.signedUrl) { show('Could not prepare your download. Please try again.'); return; }
    const a = document.createElement('a');
    a.href = dlLink(data.signedUrl, g.data.name); a.rel = 'noopener'; a.download = g.data.name || '';
    show(g.data.downloads_left > 0 ? g.data.downloads_left + ' downloads left' : 'Last download used'); load();
    document.body.appendChild(a); a.click(); a.remove();
  };

  return (
    <div className="page-enter" style={{ padding: 16, paddingBottom: 60 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <button className="icon-btn" aria-label="Back" onClick={back}><ArrowLeft size={20} /></button>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>My Downloads</h2>
          <div style={{ fontSize: 13, color: 'var(--muted)' }}>Each file can be downloaded 4 times within 3 days.</div>
        </div>
      </div>
      {rows === null && <CardListSkeleton count={3} />}
      {rows && rows.length === 0 && (
        <div className="card" style={{ padding: 28, textAlign: 'center', color: 'var(--muted)' }}>
          <div style={{ marginBottom: 14 }}>You have no downloads yet.</div>
          <button className="btn-primary" style={{ padding: '10px 22px' }} onClick={() => nav('/')}>Browse files</button>
        </div>
      )}
      {(rows || []).map((r) => (
        <div className="card" key={r.item_id} style={{ padding: 12, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 44, height: 44, minWidth: 44, borderRadius: 12, border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FileText size={20} /></span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 13, lineHeight: 1.3, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', wordBreak: 'break-word' }}>{r.title}</div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>Bought {when(r.bought_at)} · {Number(r.price) > 0 ? peso(r.price) : 'Free'}</div>
          </div>
          <button className="btn-primary" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 6 }} disabled={!!busy} onClick={() => dl(r)}>
            <Download size={15} /> {busy === r.item_id ? 'Preparing' : 'Download'}
          </button>
        </div>
      ))}
    </div>
  );
}
