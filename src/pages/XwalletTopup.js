import TopupBonusNote from '../components/fx/TopupBonusNote';
import { money } from '../lib/currency';
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Upload, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { supabase } from '../lib/supabase';
import { useCfg, loadPayments } from '../lib/cfg';
import { submitTopupBilling } from '../lib/xwallet';

const PAYMENTS_FALLBACK = [
  { id: 'gcash', label: 'GCash',
    note: 'Send payment to GCash number 09454408496 (JE*****L C.). Upload your receipt after payment. Scan the QR below.',
    qr: 'https://dmdjytkuwfudkqepkxkl.supabase.co/storage/v1/object/public/xmarket-images/admin/migrated/f1017545b5c8767a.jpg' },
  { id: 'maya', label: 'Maya',
    note: 'Send payment to Maya number 09454408496 (JE*****L C.). Upload your receipt after payment. Scan the QR below.',
    qr: 'https://dmdjytkuwfudkqepkxkl.supabase.co/storage/v1/object/public/xmarket-images/admin/migrated/4d095f25ac4fcbf9.jpg' },
  { id: 'gotyme', label: 'Bank Transfer [Gotyme]',
    note: 'Transfer to: Gotyme Bank | Account Name: Jessrell Custodio | Account No: 0152 4915 7462.',
    qr: 'https://dmdjytkuwfudkqepkxkl.supabase.co/storage/v1/object/public/xmarket-images/admin/migrated/671a43411c26cae4.jpg' },
];

const FEE_RATE = 0.01;

function InfoNote({ text }) {
  return (
    <div style={{
      marginTop: 10, padding: 10,
      background: 'var(--card)', border: '1px solid var(--border)',
      borderRadius: 10, fontSize: 12, lineHeight: 1.5,
      display: 'flex', gap: 8, alignItems: 'flex-start',
    }}>
      <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 2 }} />
      <span>{text}</span>
    </div>
  );
}

export default function XwalletTopup() {
  const PAYMENTS = useCfg(() => loadPayments('topup'), PAYMENTS_FALLBACK);
  const nav = useNavigate();
  const [params] = useSearchParams();
  const loc = useLocation();
  const backTo = loc.state && loc.state.from;
  const { user } = useAuth();
  const { show: showToast } = useToast();

  const [amountText, setAmountText] = useState(() => { const a = Number(params.get('amount')) || 0; return a ? String(a) : ''; });
  const amount = Math.round((Number(amountText) || 0) * 100) / 100;
  const [payment, setPayment] = useState('gcash');
  const [receipt, setReceipt] = useState(null);
  const [sending, setSending] = useState(false);

  const subtotal = amount;
  const fee = 0; // transaction fee removed
  const total = +(subtotal + fee).toFixed(2);
  const selected = PAYMENTS.find(p => p.id === payment);

  useEffect(() => {
    if (!user) nav('/signin', { replace: true });
  }, [user, nav]);

  const handleReceipt = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setReceipt({ name: file.name, dataUrl: reader.result });
    reader.readAsDataURL(file);
  };

  const confirm = async () => {
    if (!user) return;
    if (!receipt) { showToast('Please upload your payment receipt'); return; }
    setSending(true);
    let receiptToSend;
    try {
      const fd = new FormData();
      fd.append('file', receipt.dataUrl);
      fd.append('upload_preset', 'xmarket_topup');
      const up = await fetch('https://api.cloudinary.com/v1_1/bvw3okdf/image/upload', { method: 'POST', body: fd });
      const j = await up.json();
      if (!j.secure_url) throw new Error('upload failed');
      receiptToSend = { name: receipt.name, url: j.secure_url };
    } catch (e) {
      setSending(false);
      showToast('Receipt upload failed. Please try again.');
      return;
    }
    const { data, error } = await submitTopupBilling({
      userId: user.id,
      email: user.email,
      amount: subtotal,
      payment: selected.label,
      fee,
      total,
      receipt: receiptToSend,
    });
    setSending(false);
    if (error) { showToast(error.message); return; }
    showToast('Top-up request submitted. Awaiting admin verification.');
    nav('/xwallet');
  };

  return (
    <div className="page-enter" style={{ padding: 16, paddingBottom: 60 }}>
      <button onClick={() => (backTo ? nav(backTo, { replace: true }) : nav(-1))} className="icon-btn" style={{ marginBottom: 12 }}>
        <ArrowLeft size={20} />
      </button>

      <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Top-up billing</h2>
      <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 20, lineHeight: 1.6 }}>
        Complete your top-up request. Once paid, upload your receipt and confirm.
      </p>

      {/* Email — locked */}
      <div className="card" style={{ padding: 16, marginBottom: 12 }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>Email address</label>
        <input value={user?.email || ''} readOnly
          style={{ width: '100%', padding: 12, marginTop: 6, borderRadius: 10, border: '1px solid var(--border)', fontSize: 14, background: 'var(--bg)', color: 'var(--muted)' }} />
      </div>

      {/* Amount */}
      <div className="card" style={{ padding: 16, marginBottom: 12 }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>Amount (₱)</label>
        <input type="number" inputMode="decimal" min="100" step="1" placeholder="Minimum 100" value={amountText} onChange={e => setAmountText(e.target.value)}
          style={{ width: '100%', padding: 12, marginTop: 6, borderRadius: 10, border: '1px solid var(--border)', fontSize: 14, background: 'var(--bg)', color: 'var(--muted)' }} />
      </div>

      <TopupBonusNote payment={payment} amount={amount} />
      {/* Payment method */}
      <div className="card" style={{ padding: 16, marginBottom: 12 }}>
        <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 10 }}>Payment method</h3>
        {PAYMENTS.map(p => (
          <label key={p.id} style={{ display: 'block', marginBottom: 6, fontSize: 14, cursor: 'pointer' }}>
            <input type="radio" checked={payment === p.id} onChange={() => setPayment(p.id)} style={{ marginRight: 8 }} />
            {p.label}
          </label>
        ))}
        {selected && <InfoNote text={selected.note} />}
        {selected?.qr && (
          <div style={{ marginTop: 10, padding: 16, textAlign: 'center', background: 'var(--card)', borderRadius: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>SCAN TO PAY</div>
            <img decoding="async" src={selected.qr} alt="QR" style={{ width: 200, height: 200, objectFit: 'contain', borderRadius: 8 }} />
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="card" style={{ padding: 16, marginBottom: 12 }}>
        <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 12 }}>Summary</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
          <span>Subtotal</span><span>{money(subtotal, 'tofixed')}</span>
        </div>
        
        <hr style={{ margin: '10px 0', border: 'none', borderTop: '1px solid var(--border)' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 16 }}>
          <span>Total</span><span>{money(total, 'tofixed')}</span>
        </div>
      </div>

      {/* Receipt upload */}
      <div className="card" style={{ padding: 16, marginBottom: 12 }}>
        <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 10 }}>Upload payment receipt</h3>
        <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 10 }}>
          Upload your payment receipt so we can verify and process your top-up.
        </div>
        <label className="btn-outline" style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          padding: 12, cursor: 'pointer', width: '100%', borderRadius: 10,
          border: '1px dashed var(--border)',
        }}>
          <Upload size={16} />
          {receipt ? receipt.name : 'Upload Payment Receipt'}
          <input type="file" accept="image/*" onChange={handleReceipt} style={{ display: 'none' }} />
        </label>
        {receipt && (
          <button onClick={() => setReceipt(null)}
            style={{ marginTop: 8, fontSize: 12, color: '#DC2626', background: 'none', border: 'none', cursor: 'pointer' }}>
            Remove Receipt
          </button>
        )}
      </div>

      <button onClick={confirm} disabled={sending || !receipt || amount < 100} className="btn-primary"
        style={{
          width: '100%', padding: 14, fontSize: 15, fontWeight: 700,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          opacity: (sending || !receipt) ? 0.5 : 1,
        }}>
        <CheckCircle2 size={16} />
        {sending ? 'Submitting…' : 'Confirm payment'}
      </button>
      {!receipt && (
        <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 10, textAlign: 'center' }}>
          Upload your payment receipt to enable the confirm button.
        </p>
      )}
    </div>
  );
}

// fx-patched
