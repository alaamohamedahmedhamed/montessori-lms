import React, { useEffect, useRef, useState } from 'react';

export default function CourseActionsDropdown({ children, label = '⚙️ إجراءات ▾' }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  return (
    <div ref={wrapRef} className="course-actions-dd-wrap" style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        className="course-actions-dd-trigger"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        {label}
      </button>
      {open && (
        <div
          className="course-actions-dd-menu"
          onClick={() => setTimeout(() => setOpen(false), 60)}
        >
          {children}
        </div>
      )}
    </div>
  );
}
