import React from 'react';
import { Target, Layers, Activity, Clock } from 'lucide-react';

export default function StatsStrip({ responseTimeMs = 18 }) {
  const stats = [
    {
      label: 'Model Accuracy',
      value: '98.6%',
      sub: 'GTSRB Validation',
      icon: Target,
    },
    {
      label: 'Total Signs',
      value: '43',
      sub: 'Supported Classes',
      icon: Layers,
    },
    {
      label: 'Inference Speed',
      value: '48 FPS',
      sub: 'Real-time Stream',
      icon: Activity,
    },
    {
      label: 'Avg Response Time',
      value: `${responseTimeMs} ms`,
      sub: 'Per 32×32 Frame',
      icon: Clock,
    },
  ];

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
      {stats.map(({ label, value, sub, icon: Icon }) => (
        <div
          key={label}
          className="bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 shadow-soft flex items-center justify-between"
        >
          <div>
            <p className="text-[12px] font-medium text-[#6B7280]">{label}</p>
            <p className="text-[20px] sm:text-[22px] font-semibold text-[#111827] mt-1 tracking-tight">
              {value}
            </p>
            <p className="text-[11px] text-[#6B7280] mt-0.5">{sub}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4 text-[#5B8DEF]" />
          </div>
        </div>
      ))}
    </section>
  );
}
