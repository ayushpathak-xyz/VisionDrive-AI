import React from 'react';
import { AlertTriangle, CheckCircle2, Gauge } from 'lucide-react';
import SignBadge from './SignBadge';

export default function ResultCard({ prediction, currentSpeed, onSpeedChange }) {
  const confidencePct = (prediction.confidence * 100).toFixed(1);
  const speedLimit = prediction.speedLimit;
  const hasSpeedLimit = typeof speedLimit === 'number' && speedLimit > 0;
  const overBy = hasSpeedLimit ? currentSpeed - speedLimit : 0;
  const isOverLimit = hasSpeedLimit && overBy > 0;

  const shortBadge = hasSpeedLimit
    ? String(speedLimit)
    : prediction.label.slice(0, 3).toUpperCase();

  return (
    <section className="bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-6 shadow-soft flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-[15px] font-semibold text-[#111827]">Detected Result</h2>
            <p className="text-[12px] text-[#6B7280] mt-0.5">
              Real-time CNN classification output
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#5B8DEF]/10 text-[#5B8DEF]">
            {confidencePct}% Confidence
          </span>
        </div>

        {/* Sign Identity Block */}
        <div className="flex items-center gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB]">
          <SignBadge
            label={prediction.label}
            short={shortBadge}
            category={prediction.category}
            size="lg"
          />
          <div className="min-w-0">
            <h3 className="text-[17px] font-semibold text-[#111827] truncate">
              {prediction.label}
            </h3>
            <div className="flex flex-wrap items-center gap-2 mt-1.5">
              <span className="text-[11px] font-medium text-[#6B7280] bg-white border border-[#E5E7EB] px-2 py-0.5 rounded-md">
                Class ID: {prediction.class_id}
              </span>
              <span className="text-[11px] font-medium text-[#111827] bg-white border border-[#E5E7EB] px-2 py-0.5 rounded-md">
                {prediction.category}
              </span>
            </div>
          </div>
        </div>

        {/* Vehicle Speed & Limit Compliance */}
        <div className="mt-4 p-4 rounded-xl border border-[#E5E7EB] bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[12px] font-medium text-[#6B7280]">
              <Gauge className="w-4 h-4 text-[#5B8DEF]" />
              <span>Current Vehicle Speed</span>
            </div>
            <span className="text-[15px] font-semibold text-[#111827]">
              {currentSpeed} km/h
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={140}
            value={currentSpeed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            aria-label="Simulate current vehicle speed"
            className="w-full mt-2.5 accent-[#5B8DEF] cursor-pointer h-1.5 bg-[#E5E7EB] rounded-lg"
          />

          <div className="flex justify-between text-[10px] text-[#6B7280] mt-1">
            <span>0 km/h</span>
            <span>{hasSpeedLimit ? `Limit: ${speedLimit} km/h` : 'No numeric limit'}</span>
            <span>140 km/h</span>
          </div>
        </div>
      </div>

      {/* Warning or Safe Status */}
      <div className="mt-4">
        {isOverLimit ? (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#EF4444]/8 border border-[#EF4444]/25">
            <AlertTriangle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
            <div>
              <p className="text-[13px] font-semibold text-[#EF4444]">
                Over Speed Limit Warning
              </p>
              <p className="text-[12px] text-[#111827] mt-0.5">
                Reduce speed by <span className="font-semibold text-[#EF4444]">{overBy} km/h</span> to comply with {speedLimit} km/h limit.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB]">
            <CheckCircle2 className="w-4 h-4 text-[#5B8DEF] shrink-0 mt-0.5" />
            <div>
              <p className="text-[13px] font-medium text-[#111827]">
                {hasSpeedLimit ? 'Within Legal Speed Limit' : 'Advisory Sign Active'}
              </p>
              <p className="text-[12px] text-[#6B7280] mt-0.5">
                {hasSpeedLimit
                  ? `Driving ${currentSpeed} km/h in a ${speedLimit} km/h zone.`
                  : 'Follow road guidance shown in Sign Meaning.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
