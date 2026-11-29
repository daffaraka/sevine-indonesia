import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface AdminTooltipProps {
  content: string;
  sublabel?: string;
  children: React.ReactNode;
}

interface TooltipCoords {
  top: number;
  left: number;
  placement: 'top' | 'bottom';
}

export const AdminTooltip: React.FC<AdminTooltipProps> = ({
  content,
  sublabel,
  children,
}) => {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [coords, setCoords] = useState<TooltipCoords | null>(null);

  const showTooltip = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const showBelow = rect.top < 72;
    setCoords({
      top: showBelow ? rect.bottom + 8 : rect.top - 8,
      left: rect.left + rect.width / 2,
      placement: showBelow ? 'bottom' : 'top',
    });
  };

  const hideTooltip = () => setCoords(null);

  useEffect(() => {
    if (!coords) return;
    const handleScrollOrResize = () => setCoords(null);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [coords]);

  return (
    <span
      ref={triggerRef}
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
      onFocus={showTooltip}
      onBlur={hideTooltip}
      className="inline-flex items-center"
    >
      {children}
      {coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="tooltip"
            style={{ top: coords.top, left: coords.left }}
            className={`fixed z-50 pointer-events-none -translate-x-1/2 ${
              coords.placement === 'top' ? '-translate-y-full' : ''
            }`}
          >
            <div className="relative bg-doff-navy text-white border border-doff-navydark rounded-md px-2.5 py-1.5 shadow-doff-lg text-[11px] font-sans font-medium leading-snug whitespace-nowrap">
              <span className="block">{content}</span>
              {sublabel && (
                <span className="block text-[10px] font-normal text-sky-200 mt-0.5">
                  {sublabel}
                </span>
              )}
              <span
                className={`absolute left-1/2 -translate-x-1/2 w-2 h-2 bg-doff-navy border-doff-navydark rotate-45 ${
                  coords.placement === 'top'
                    ? '-bottom-1 border-r border-b'
                    : '-top-1 border-l border-t'
                }`}
              />
            </div>
          </div>,
          document.body,
        )}
    </span>
  );
};
