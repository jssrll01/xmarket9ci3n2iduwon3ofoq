import React from 'react';

// Popup preview removed: this now only renders its children.
export default function LongPressPreview({ children }) {
  return (
    <div style={{ display: 'contents' }} onContextMenu={(e) => e.preventDefault()}>
      {children}
    </div>
  );
}
