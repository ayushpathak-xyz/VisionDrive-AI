import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Search, Radio, ShieldCheck } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard' },
  { to: '/detect', label: 'Detect' },
  { to: '/library', label: 'Sign Library' },
  { to: '/history', label: 'History' },
  { to: '/analytics', label: 'Analytics' },
];

export default function Navbar() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/library?q=${encodeURIComponent(q)}` : '/library');
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E5E7EB]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <NavLink to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-[#5B8DEF] flex items-center justify-center text-white shadow-soft">
            <ShieldCheck className="w-4 h-4" strokeWidth={2.2} />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[15px] font-semibold tracking-tight text-[#111827]">
              VisionDrive
            </span>
            <span className="text-[11px] font-medium px-1.5 py-0.5 rounded-md bg-[#F8FAFC] border border-[#E5E7EB] text-[#6B7280]">
              AI
            </span>
          </div>
        </NavLink>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[#5B8DEF]/10 text-[#5B8DEF]'
                    : 'text-[#6B7280] hover:text-[#111827] hover:bg-[#F8FAFC]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Search + Live Demo CTA */}
        <div className="flex items-center gap-2.5">
          <form onSubmit={handleSearch} className="hidden md:flex relative items-center">
            <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 43 signs..."
              className="w-48 lg:w-56 pl-8 pr-3 py-1.5 text-[13px] bg-[#F8FAFC] border border-[#E5E7EB] rounded-xl text-[#111827] placeholder-[#6B7280] focus:outline-none focus:border-[#5B8DEF] focus:bg-white transition-colors"
            />
          </form>

          <button
            type="button"
            onClick={() => navigate('/detect?mode=camera')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#5B8DEF] hover:bg-[#4A7CE0] text-white text-[13px] font-medium shadow-soft transition-colors shrink-0"
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Live Demo</span>
          </button>
        </div>
      </div>
    </header>
  );
}
