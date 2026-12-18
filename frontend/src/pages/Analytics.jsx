import React from 'react';
import { Cpu, Layers, CheckCircle2, Gauge } from 'lucide-react';

const CATEGORY_METRICS = [
  { name: 'Regulatory Signs (Speed, Stop, No Entry)', accuracy: 99.1, count: 16 },
  { name: 'Warning Signs (Curves, Pedestrians, Work)', accuracy: 98.2, count: 14 },
  { name: 'Mandatory Signs (Turn, Keep Left/Right)', accuracy: 98.7, count: 8 },
  { name: 'Priority & End of Restriction Signs', accuracy: 98.4, count: 5 },
];

export default function Analytics() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[20px] sm:text-[22px] font-semibold tracking-tight text-[#111827]">
          Model Analytics
        </h1>
        <p className="text-[13px] text-[#6B7280] mt-0.5">
          CNN architecture specifications and GTSRB validation metrics
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Architecture', value: '3-Block CNN', sub: 'Conv2D + BatchNorm', icon: Cpu },
          { label: 'Input Tensor', value: '32 × 32 × 3', sub: 'Normalized [0, 1]', icon: Layers },
          { label: 'Test Accuracy', value: '98.6%', sub: '12,630 Test Images', icon: CheckCircle2 },
          { label: 'Throughput', value: '48 FPS', sub: '~18 ms / frame', icon: Gauge },
        ].map(({ label, value, sub, icon: Icon }) => (
          <div
            key={label}
            className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-soft flex items-center justify-between"
          >
            <div>
              <p className="text-[12px] font-medium text-[#6B7280]">{label}</p>
              <p className="text-[20px] font-semibold text-[#111827] mt-1">{value}</p>
              <p className="text-[11px] text-[#6B7280] mt-0.5">{sub}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] flex items-center justify-center">
              <Icon className="w-4 h-4 text-[#5B8DEF]" />
            </div>
          </div>
        ))}
      </div>

      {/* Category Accuracy Breakdown */}
      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-6 shadow-soft">
        <h2 className="text-[15px] font-semibold text-[#111827]">
          Per-Category Validation Accuracy
        </h2>
        <p className="text-[12px] text-[#6B7280] mt-0.5 mb-5">
          Breakdown across all 43 GTSRB classes grouped by traffic sign type
        </p>

        <div className="space-y-4">
          {CATEGORY_METRICS.map((cat) => (
            <div key={cat.name}>
              <div className="flex items-center justify-between text-[13px] mb-1.5">
                <span className="font-medium text-[#111827]">
                  {cat.name}{' '}
                  <span className="text-[11px] text-[#6B7280] font-normal">
                    ({cat.count} classes)
                  </span>
                </span>
                <span className="font-semibold text-[#5B8DEF]">{cat.accuracy}%</span>
              </div>
              <div className="w-full h-2 bg-[#F8FAFC] border border-[#E5E7EB] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#5B8DEF] rounded-full"
                  style={{ width: `${cat.accuracy}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
