import React from 'react';
import { ArrowLeft, Smartphone } from 'lucide-react';
import { ModuleId } from '../types/app';
import { SafeImage } from './SafeImage';

interface HeaderProps {
  brandName: string;
  logoUrl: string;
  activeModule: ModuleId;
  onNavigate: (moduleId: ModuleId) => void;
}

const NAV_ITEMS: { id: Exclude<ModuleId, 'home'>; label: string }[] = [
  { id: 'faq', label: 'Giải đáp' },
  { id: 'deposit', label: 'Tính lãi' },
  { id: 'loan', label: 'Trả nợ vay' },
  { id: 'products', label: 'Sản phẩm' },
  { id: 'branches', label: 'Điểm giao dịch' },
];

export const Header: React.FC<HeaderProps> = ({
  brandName,
  logoUrl,
  activeModule,
  onNavigate,
}) => {
  return (
    <header className="sticky top-0 z-40 h-14 md:h-16 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/90">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 md:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark & single-line wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005993] rounded-md py-1"
          aria-label="Về trang chủ VietinBank"
        >
          <SafeImage
            src={logoUrl}
            alt={brandName}
            variant="logo"
            className="h-7 md:h-8 w-auto object-contain"
          />
          <span className="text-base md:text-lg font-extrabold tracking-tight text-[#003366] whitespace-nowrap shrink-0">
            {brandName}
          </span>
        </button>

        {/* Zone 2: Concise single-line desktop nav links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
          {NAV_ITEMS.map((item) => {
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005993] rounded ${
                  isActive
                    ? 'text-[#005993] font-semibold'
                    : 'text-slate-600 hover:text-[#003366]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-[#D91E2A]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary contextual CTA */}
        <div className="flex items-center shrink-0">
          {activeModule === 'home' ? (
            <button
              type="button"
              onClick={() => onNavigate('ipay')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#005993] hover:bg-[#004473] active:scale-[0.98] px-3.5 py-2 text-xs md:text-sm font-semibold text-white transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005993] focus-visible:ring-offset-2"
            >
              <Smartphone className="h-4 w-4" />
              <span>Tải iPay</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.98] px-3.5 py-2 text-xs md:text-sm font-semibold text-[#003366] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005993]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Menu chính</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
