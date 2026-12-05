import React from 'react';
import { Phone, Clock } from 'lucide-react';
import { ContentData } from '../types/app';

interface FooterProps {
  brand: ContentData['brand'];
}

export const Footer: React.FC<FooterProps> = ({ brand }) => {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white pb-20 lg:pb-10 pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:items-start">
          <div>
            <p className="text-sm font-bold text-[#003366]">{brand.name} · {brand.branchLabel}</p>
            <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
              Ứng dụng hỗ trợ tương tác trực tiếp cùng khách hàng tại quầy giao dịch.
            </p>
          </div>

          <div className="text-xs text-slate-600 space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800">
              <Clock className="h-3.5 w-3.5 text-[#005993]" />
              <span>Thời gian giao dịch</span>
            </div>
            <p>{brand.tradingHours.weekdays}</p>
            <p>{brand.tradingHours.weekend}</p>
          </div>

          <div className="text-xs text-slate-600 space-y-2 md:text-right">
            <p className="font-semibold text-slate-800">Hỗ trợ trực tiếp tại quầy</p>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <a
                href={`tel:${brand.advisorPhoneRaw}`}
                className="inline-flex items-center gap-1.5 font-semibold text-[#005993] hover:text-[#D91E2A] transition-colors"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>
                  {brand.advisorRole} {brand.advisorName}: {brand.advisorPhoneDisplay}
                </span>
              </a>
              <span className="text-slate-300 hidden sm:inline">|</span>
              <a
                href={`tel:${brand.callCenterRaw}`}
                className="inline-flex items-center gap-1.5 font-semibold text-slate-700 hover:text-[#005993] transition-colors"
              >
                <span>Tổng đài: {brand.callCenterDisplay}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} VietinBank Chi nhánh Thái Nguyên</span>
          <span>Phục vụ giao dịch an toàn · nhanh chóng · minh bạch</span>
        </div>
      </div>
    </footer>
  );
};
