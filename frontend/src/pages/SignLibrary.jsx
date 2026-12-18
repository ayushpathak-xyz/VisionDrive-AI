import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { GTSRB_SIGNS } from '../data/gtsrbSigns';
import SignBadge from '../components/SignBadge';

const CATEGORIES = [
  'All',
  'Regulatory Sign',
  'Warning Sign',
  'Mandatory Sign',
  'Priority Sign',
  'End of Restriction',
];

export default function SignLibrary() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GTSRB_SIGNS.filter((sign) => {
      const matchesCat = category === 'All' || sign.category === category;
      const matchesQuery =
        !q ||
        sign.label.toLowerCase().includes(q) ||
        sign.meaning.toLowerCase().includes(q) ||
        String(sign.id) === q;
      return matchesCat && matchesQuery;
    });
  }, [query, category]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[22px] font-semibold tracking-tight text-[#111827]">
            GTSRB Sign Library
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Complete reference of all 43 traffic sign classes supported by VisionDrive AI
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name or ID..."
            className="w-full pl-9 pr-3 py-2 text-[13px] bg-white border border-[#E5E7EB] rounded-xl text-[#111827] placeholder-[#6B7280] focus:outline-none focus:border-[#5B8DEF]"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-xl text-[12px] font-medium border transition-colors ${
              category === cat
                ? 'bg-[#5B8DEF] text-white border-[#5B8DEF]'
                : 'bg-white text-[#6B7280] border-[#E5E7EB] hover:text-[#111827]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 43-Sign Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((sign) => (
          <div
            key={sign.id}
            className="bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 shadow-soft flex items-start gap-3.5"
          >
            <SignBadge
              label={sign.label}
              short={sign.short}
              category={sign.category}
              size="md"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium text-[#5B8DEF] bg-[#5B8DEF]/10 px-1.5 py-0.5 rounded-md">
                  #{sign.id}
                </span>
                <span className="text-[11px] text-[#6B7280]">{sign.category}</span>
              </div>
              <h3 className="text-[14px] font-semibold text-[#111827] mt-1">
                {sign.label}
              </h3>
              <p className="text-[12px] text-[#6B7280] mt-1 leading-relaxed">
                {sign.meaning}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
