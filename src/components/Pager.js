import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function slots(page, pages) {
  const want = [1, page, pages];
  if (page === 1 && pages > 2) want.push(2);
  if (page === pages && pages > 2) want.push(pages - 1);
  const keep = Array.from(new Set(want)).sort((a, b) => a - b);
  const out = [];
  keep.forEach((n, i) => {
    if (i > 0) {
      const gap = n - keep[i - 1];
      if (gap === 2) out.push(n - 1);
      else if (gap > 2) out.push('gap-' + n);
    }
    out.push(n);
  });
  return out;
}

const box = (active, off) => ({
  minWidth: 44, height: 44, padding: '0 6px', borderRadius: 12,
  border: '1px solid ' + (active ? 'var(--primary)' : 'var(--border)'),
  background: active ? 'var(--primary)' : 'var(--card)',
  color: active ? '#fff' : 'var(--text)',
  fontSize: 14, fontWeight: 700,
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  cursor: off ? 'not-allowed' : 'pointer', opacity: off ? 0.4 : 1,
});

export default function Pager({ page, pages, onChange, disabled }) {
  if (!pages || pages <= 1) return null;
  const go = (n) => { if (!disabled && n >= 1 && n <= pages && n !== page) onChange(n); };
  return (
    <nav aria-label="Pagination" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 4, flexWrap: 'wrap', padding: '20px 12px 28px' }}>
      <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => go(page - 1)} style={box(false, page <= 1)}>
        <ChevronLeft size={18} />
      </button>
      {slots(page, pages).map(n => (typeof n === 'number' ? (
        <button key={n} type="button" aria-label={'Page ' + n} aria-current={n === page ? 'page' : undefined} onClick={() => go(n)} style={box(n === page, false)}>{n}</button>
      ) : (
        <span key={n} aria-hidden="true" style={{ width: 20, textAlign: 'center', color: 'var(--muted)', fontWeight: 700 }}>...</span>
      )))}
      <button type="button" aria-label="Next page" disabled={page >= pages} onClick={() => go(page + 1)} style={box(false, page >= pages)}>
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}
