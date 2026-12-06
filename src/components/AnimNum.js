import React, { useEffect, useRef, useState } from 'react';

// Counts a number up or down when it changes. The first value shows at once.
export default function AnimNum({ value, format, ms = 400 }) {
  const [shown, setShown] = useState(Number(value));
  const from = useRef(Number(value));
  useEffect(() => {
    const to = Number(value);
    const start = Number(from.current);
    const reduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinite(to) || !isFinite(start) || start === to || reduced) { from.current = to; setShown(to); return undefined; }
    let raf = 0; let t0;
    const step = (t) => {
      if (t0 === undefined) t0 = t;
      const p = Math.min(1, (t - t0) / ms);
      const v = start + (to - start) * (1 - Math.pow(1 - p, 3));
      from.current = v; setShown(v);
      if (p < 1) raf = requestAnimationFrame(step);
      else { from.current = to; setShown(to); }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return <>{format ? format(shown) : shown}</>;
}
