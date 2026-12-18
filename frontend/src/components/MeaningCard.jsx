import React from 'react';
import { Info, BarChart3 } from 'lucide-react';

export default function MeaningCard({ prediction }) {
  const top3 = prediction.top3 || [];

  return (
    <section className="bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-6 shadow-soft flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-[15px] font-semibold text-[#111827]">Sign Meaning &amp; Top 3</h2>
            <p className="text-[12px] text-[#6B7280] mt-0.5">
              Driver guidance &amp; softmax probabilities
            </p>
          </div>
          <Info className="w-4 h-4 text-[#6B7280]" />
        </div>

        {/* Driver Meaning */}
        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1.5">
            Driver Action
          </p>
          <p className="text-[13px] leading-relaxed text-[#111827]">
            {prediction.meaning}
          </p>
        </div>

        {/* Top 3 Predictions */}
        <div className="mt-5">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#111827] mb-3">
            <BarChart3 className="w-3.5 h-3.5 text-[#5B8DEF]" />
            <span>Top 3 Predictions</span>
          </div>

          <div className="space-y-3">
            {top3.map((item, idx) => {
              const pct = (item.confidence * 100).toFixed(1);
              return (
                <div key={`${item.label}-${idx}`}>
                  <div className="flex items-center justify-between text-[12px] mb-1">
                    <span className={idx === 0 ? 'font-medium text-[#111827]' : 'text-[#6B7280]'}>
                      {item.label}
                    </span>
                    <span className={idx === 0 ? 'font-semibold text-[#5B8DEF]' : 'text-[#6B7280]'}>
                      {pct}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#F8FAFC] border border-[#E5E7EB]/60 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        idx === 0 ? 'bg-[#5B8DEF]' : 'bg-[#CBD5E1]'
                      }`}
                      style={{ width: `${Math.max(2, Math.min(100, item.confidence * 100))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer note */}
      <div className="mt-4 pt-3.5 border-t border-[#E5E7EB] flex items-center justify-between text-[11px] text-[#6B7280]">
        <span>Dataset: GTSRB (43 classes)</span>
        <span>Latency: {prediction.responseTimeMs ?? 18} ms</span>
      </div>
    </section>
  );
}
