import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ScanLine, BookOpen, History } from 'lucide-react';

const MOBILE_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/detect', label: 'Detect', icon: ScanLine },
  { to: '/library', label: 'Library', icon: BookOpen },
  { to: '/history', label: 'History', icon: History },
];

export default function MobileBottomNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-[#E5E7EB] px-2 py-1.5">
      <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
        {MOBILE_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
                isActive ? 'text-[#5B8DEF] bg-[#5B8DEF]/8' : 'text-[#6B7280]'
              }`
            }
          >
            <Icon className="w-4 h-4 mb-0.5" strokeWidth={2} />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
