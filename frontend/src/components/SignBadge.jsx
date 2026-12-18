import React from 'react';

/**
 * Minimal, clean geometric sign emblem matching the SaaS palette.
 * Uses crisp borders, #111827 ink, #5B8DEF accent for mandatory, and #EF4444 for regulatory/stop.
 */
export default function SignBadge({ label = '', short = '40', category = 'Regulatory Sign', size = 'md' }) {
  const dims =
    size === 'lg'
      ? 'w-16 h-16 text-lg'
      : size === 'sm'
      ? 'w-9 h-9 text-[11px]'
      : 'w-12 h-12 text-xs';

  const isWarning = category === 'Warning Sign';
  const isMandatory = category === 'Mandatory Sign';
  const isPriority = category === 'Priority Sign';
  const isStop = label.toLowerCase() === 'stop';

  if (isWarning) {
    return (
      <div
        className={`${dims} shrink-0 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/5 flex items-center justify-center font-semibold text-[#111827] tracking-tight`}
        title={label}
      >
        <span className="text-[#EF4444] font-bold">{short}</span>
      </div>
    );
  }

  if (isMandatory) {
    return (
      <div
        className={`${dims} shrink-0 rounded-full border-2 border-[#5B8DEF] bg-[#5B8DEF]/10 flex items-center justify-center font-semibold text-[#5B8DEF] tracking-tight`}
        title={label}
      >
        {short}
      </div>
    );
  }

  if (isPriority) {
    return (
      <div
        className={`${dims} shrink-0 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] flex items-center justify-center font-semibold text-[#111827] tracking-tight`}
        title={label}
      >
        {short}
      </div>
    );
  }

  return (
    <div
      className={`${dims} shrink-0 rounded-full border-[2.5px] ${
        isStop ? 'border-[#EF4444] bg-[#EF4444]/10 text-[#EF4444]' : 'border-[#EF4444]/80 bg-white text-[#111827]'
      } flex items-center justify-center font-bold tracking-tight`}
      title={label}
    >
      {short}
    </div>
  );
}
