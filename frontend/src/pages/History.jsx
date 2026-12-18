import React from 'react';
import { Trash2, Clock } from 'lucide-react';
import SignBadge from '../components/SignBadge';

export default function History({ history = [], onClearHistory }) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[22px] font-semibold tracking-tight text-[#111827]">
            Detection History
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Recent traffic sign classifications across uploads and live camera
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E5E7EB] text-[12px] font-medium text-[#6B7280] hover:text-[#EF4444] hover:border-[#EF4444]/40 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-2xl shadow-soft overflow-hidden">
        {history.length === 0 ? (
          <div className="p-10 text-center">
            <Clock className="w-7 h-7 text-[#6B7280] mx-auto mb-2" />
            <p className="text-[14px] font-medium text-[#111827]">No detections recorded</p>
            <p className="text-[12px] text-[#6B7280] mt-1">
              Upload an image on the Dashboard or Detect page to log predictions here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  <th className="py-3 px-4 sm:px-6">Sign</th>
                  <th className="py-3 px-4">Class ID</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4 sm:px-6 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] text-[13px]">
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F8FAFC]/70 transition-colors">
                    <td className="py-3.5 px-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <SignBadge
                          label={item.label}
                          short={item.label.slice(0, 3).toUpperCase()}
                          category={item.category}
                          size="sm"
                        />
                        <div>
                          <p className="font-medium text-[#111827]">{item.label}</p>
                          <p className="text-[11px] text-[#6B7280]">{item.imageName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[#6B7280]">#{item.class_id}</td>
                    <td className="py-3.5 px-4 text-[#6B7280]">{item.category}</td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-[#5B8DEF]">
                        {(item.confidence * 100).toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#F8FAFC] border border-[#E5E7EB] text-[#111827]">
                        {item.source}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right text-[#6B7280]">
                      {item.time}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
