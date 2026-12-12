import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCfg, loadSetting } from '../../lib/cfg';
import './auth.css';

const LOGO_FALLBACK = 'https://dmdjytkuwfudkqepkxkl.supabase.co/storage/v1/object/public/xmarket-images/admin/migrated/3f6d66e555a875a3.jpg';

export default function AuthShell({ title, subtitle, children, footer }) {
  const nav = useNavigate();
  const LOGO = useCfg(() => loadSetting('logo_url'), LOGO_FALLBACK);
  return (
    <div className="page-enter auth-page">
      <div className="auth-wrap">
        <button className="icon-btn auth-back" aria-label="Back" onClick={() => {
          const idx = window.history.state?.idx;
          if (typeof idx === 'number' && idx > 0) nav(-1);
          else nav('/', { replace: true });
        }}>
          <ArrowLeft size={20} />
        </button>

        <div className="auth-brand">
          <img className="auth-logo" src={LOGO} alt="XMARKET" decoding="async" fetchpriority="high" />
        </div>

        <div className="auth-card">
          <h2 className="auth-title">{title}</h2>
          {subtitle && <p className="auth-sub">{subtitle}</p>}
          {children}
        </div>

        {footer && <div className="auth-foot">{footer}</div>}
      </div>
    </div>
  );
}
