import { money } from '../../lib/currency';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HubHead, XF_CSS } from './xfUi';
import { Download, FileText } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { rpcPin, showReceipt } from '../../lib/pinBus';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast';
import { CardListSkeleton } from '../../components/Skeleton';
import { dlLink } from '../../lib/dlProxy';

const peso = (n) => money(n, 'fixed');
const size = (b) => (!b ? '' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');

async function startDownload(itemId) {
  const g = await supabase.rpc('digital_get_download', { p_item: itemId });
  if (g.error) throw new Error(g.error.message || 'Could not prepare your download.');
  if (!g.data || !g.data.ok) { const e = new Error((g.data && g.data.error) || 'This download is no longer available.'); e.reload = true; throw e; }
  const name = g.data.name || '';
  let url = '';
  for (let k = 0; k < 2 && !url; k++) {
    const r = await supabase.storage.from('digital-files').createSignedUrl(g.data.path, 60, { download: name || true });
    if (r.data && r.data.signedUrl) url = r.data.signedUrl;
    else if (k === 0) await new Promise((res) => setTimeout(res, 400));
  }
  if (!url) { const e = new Error('Could not prepare your download. Tap Download to try again.'); e.reload = true; throw e; }
  const a = document.createElement('a');
  a.href = dlLink(url, name); a.rel = 'noopener'; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  return g.data.downloads_left;
}

export default function DigitalProducts() {
  const nav = useNavigate();
  const { user } = useAuth();
  const { show } = useToast();
  const [items, setItems] = useState(null);
  const [mine, setMine] = useState({});
  const [busy, setBusy] = useState('');
  const q = '';
  const hit = (s) => !q.trim() || String(s || '').toLowerCase().includes(q.trim().toLowerCase());
  const refs = useRef({});

  const load = useCallback(async () => {
    const r = await supabase.from('digital_products').select('id,title,price,file_name,file_size').eq('active', true).order('created_at', { ascending: false });
    setItems(r.data || []);
    if (user) {
      const m = await supabase.rpc('digital_my_files');
      const o = {}; (m.data || []).forEach((x) => { o[x.item_id] = x; });
      setMine(o);
    }
  }, [user]);
  useEffect(() => { load(); }, [load]);

  const dl = async (itemId) => {
    try {
      const left = await startDownload(itemId);
      show(left > 0 ? (left === 1 ? '1 download left' : left + ' downloads left') : 'Last download used');
      load();
    } catch (e) { show(e.message); if (e.reload) load(); }
  };

  const buy = async (it) => {
    if (!user) return nav('/signin');
    if (busy) return;
    if (!window.confirm('Buy "' + it.title + '" for ' + peso(it.price) + '?\n\nPaid from your Xwallet. Digital purchases are final and cannot be refunded.')) return;
    if (!refs.current[it.id]) refs.current[it.id] = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());
    setBusy(it.id);
    const { data, error } = await rpcPin('digital_buy', { p_item: it.id, p_ref: refs.current[it.id] });
    setBusy('');
    if (error) return show(error.message);
    if (!data || !data.ok) { if (!data || data.error !== 'Cancelled') show((data && data.error) || 'Purchase failed.'); return; }
    refs.current[it.id] = null;
    await load();
    if (data.receipt) showReceipt(data.receipt); else show(data.owned ? 'You already own this file. Tap Download to get it.' : 'Paid. Your download is starting.');
    if (!data.owned) dl(it.id);
  };

  return (
    <div className="page-enter xf">
      <style>{XF_CSS}</style>
      <HubHead title="Digital Products" sub="Pay with Xwallet. Download right after payment." />
      {items === null && <CardListSkeleton count={4} />}
      {items && items.length === 0 && <div className="card" style={{ padding: 28, textAlign: 'center', color: 'var(--muted)' }}>No digital products yet.</div>}
      {items && items.length > 0 && !items.some((it) => hit(it.title)) && <div className="card" style={{ padding: 28, textAlign: 'center', color: 'var(--muted)' }}>No matches.</div>}
      {items && items.filter((it) => hit(it.title)).map((it) => {
        const own = mine[it.id];
        return (
          <div className="card neu-row" key={it.id} style={{ padding: 12, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="neu-ic" style={{ width: 44, height: 44, minWidth: 44, borderRadius: 12, border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><FileText size={20} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div title={it.title} style={{ fontWeight: 800, fontSize: 13, lineHeight: 1.3, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', wordBreak: 'break-word' }}>{it.title}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>{size(it.file_size)}{own ? ' · Purchased' + (typeof own.downloads_left === 'number' ? ' · ' + (own.downloads_left === 1 ? '1 download left' : own.downloads_left + ' downloads left') : '') : ' · Final sale'}</div>
              {!own && <div style={{ fontWeight: 900, color: '#2563EB', marginTop: 2 }}>{it.price > 0 ? peso(it.price) : 'Free'}</div>}
            </div>
            {own
              ? <button className="btn-primary" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 6 }} onClick={() => dl(it.id)}><Download size={15} /> Download</button>
              : <button className="btn-primary" style={{ padding: '10px 16px', flexShrink: 0 }} disabled={!!busy} onClick={() => buy(it)}>{busy === it.id ? 'Paying…' : 'Buy'}</button>}
          </div>
        );
      })}
    </div>
  );
}
