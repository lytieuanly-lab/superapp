import React from 'react';
import { Home, HelpCircle, Calculator, Gamepad2, MapPin } from 'lucide-react';
import { ModuleId } from '../types/app';

interface MobileBottomNavProps {
  activeModule: ModuleId;
  onNavigate: (moduleId: ModuleId) => void;
}

const MOBILE_TABS: {
  id: ModuleId;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Trang chủ', icon: Home },
  { id: 'faq', label: 'Giải đáp', icon: HelpCircle },
  { id: 'deposit', label: 'Tính lãi', icon: Calculator },
  { id: 'game', label: 'Game quà', icon: Gamepad2 },
  { id: 'branches', label: 'Điểm GD', icon: MapPin },
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeModule,
  onNavigate,
}) => {
  return (
    <nav
      aria-label="Điều hướng nhanh"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 px-1"
    >
      <div className="grid h-full grid-cols-5 items-center">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeModule === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] px-1 transition-colors whitespace-nowrap shrink-0 ${
                active ? 'text-[#D91E2A]' : 'text-slate-500 hover:text-[#003366]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="mt-0.5 text-[10px] font-semibold tracking-tight leading-none">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
