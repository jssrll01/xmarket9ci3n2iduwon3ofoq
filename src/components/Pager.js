import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const box = (active, off) => ({
  minWidth: 44, height: 44, padding: '0 6px', borderRadius: 12, flexShrink: 0,
  border: '1px solid ' + (active ? 'var(--primary)' : 'var(--border)'),
  background: active ? 'var(--primary)' : 'var(--card)',
  color: active ? '#fff' : 'var(--text)',
  fontSize: 14, fontWeight: 700,
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  cursor: off ? 'not-allowed' : 'pointer', opacity: off ? 0.4 : 1,
});

export default function Pager({ page, pages, onChange, disabled }) {
  const scrollRef = useRef(null);
  const activeRef = useRef(null);

  useEffect(() => {
    const c = scrollRef.current;
    const a = activeRef.current;
    if (!c || !a) return;
    c.scrollTo({ left: a.offsetLeft - c.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' });
  }, [page, pages]);

  if (!pages || pages <= 1) return null;
  const go = (n) => { if (!disabled && n >= 1 && n <= pages && n !== page) onChange(n); };
  const nums = Array.from({ length: pages }, (_, i) => i + 1);

  return (
    <nav aria-label="Pagination" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '20px 12px 28px' }}>
      <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => go(page - 1)} style={box(false, page <= 1)}>
        <ChevronLeft size={18} />
      </button>
      <div
        ref={scrollRef}
        style={{
          flex: 1, minWidth: 0, display: 'flex', gap: 6, overflowX: 'auto',
          position: 'relative', padding: '2px', scrollbarWidth: 'none',
          WebkitOverflowScrolling: 'touch', overscrollBehaviorX: 'contain',
        }}
      >
        {nums.map(n => (
          <button
            key={n}
            ref={n === page ? activeRef : null}
            type="button"
            aria-label={'Page ' + n}
            aria-current={n === page ? 'page' : undefined}
            onClick={() => go(n)}
            style={box(n === page, false)}
          >
            {n}
          </button>
        ))}
      </div>
      <button type="button" aria-label="Next page" disabled={page >= pages} onClick={() => go(page + 1)} style={box(false, page >= pages)}>
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}
