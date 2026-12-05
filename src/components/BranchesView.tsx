import React, { useMemo, useState } from 'react';
import { Search, Phone, Clock, ExternalLink, MapPin } from 'lucide-react';
import { ContentData } from '../types/app';
import { SafeImage } from './SafeImage';

interface BranchesViewProps {
  branches: ContentData['branches'];
  brand: ContentData['brand'];
}

const GoogleMapsIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
      fill="#EA4335"
    />
    <path
      d="M12 2c-3.87 0-7 3.13-7 7 0 1.48.46 2.85 1.24 3.98L12 6.5V2z"
      fill="#4285F4"
    />
    <path
      d="M12 2v4.5l5.76 6.48C18.54 11.85 19 10.48 19 9c0-3.87-3.13-7-7-7z"
      fill="#FBBC04"
    />
    <path
      d="M6.24 12.98L12 22l5.76-9.02A6.96 6.96 0 0112 16a6.96 6.96 0 01-5.76-3.02z"
      fill="#34A853"
    />
    <circle cx="12" cy="9" r="2.6" fill="#FFFFFF" />
  </svg>
);

export const BranchesView: React.FC<BranchesViewProps> = ({ branches, brand }) => {
  const [query, setQuery] = useState('');

  const filteredLocations = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return branches.locations;
    return branches.locations.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) || loc.address.toLowerCase().includes(q)
    );
  }, [query, branches.locations]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-semibold text-[#005993]">Mạng lưới phục vụ khách hàng</p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
          {branches.title}
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-600">{branches.subtitle}</p>
      </div>

      {/* Trading Hours & Direct Clickable Hotline Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 flex items-start gap-3.5">
          <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FB] text-[#005993]">
            <Clock className="h-5 w-5" />
          </div>
          <div className="text-sm space-y-1">
            <p className="font-bold text-[#0F172A]">{branches.hoursLabel}</p>
            <p className="text-slate-700">{brand.tradingHours.weekdays}</p>
            <p className="text-slate-500">{brand.tradingHours.weekend}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#003366] text-white p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-sky-200">
              {brand.advisorRole}: {brand.advisorName}
            </p>
            <p className="text-base font-bold">Chạm để gọi hotline hỗ trợ ngay</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={`tel:${brand.advisorPhoneRaw}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D91E2A] hover:bg-[#B81620] px-4 py-2.5 text-sm font-bold text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Phone className="h-4 w-4" />
              <span className="font-mono">{brand.advisorPhoneDisplay}</span>
            </a>
            <a
              href={`tel:${brand.callCenterRaw}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{brand.callCenterDisplay}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={branches.searchPlaceholder}
          className="w-full rounded-xl border border-slate-300 bg-white pl-11 pr-4 py-3 text-sm text-[#0F172A] focus:border-[#005993] focus:outline-none focus:ring-2 focus:ring-[#005993]/20"
        />
      </div>

      {/* Empty Search Result */}
      {filteredLocations.length === 0 && (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-3">
          <MapPin className="mx-auto h-8 w-8 text-slate-400" />
          <p className="text-sm font-medium text-slate-600">
            Không tìm thấy điểm giao dịch phù hợp với từ khóa “{query}”.
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="rounded-xl bg-[#005993] px-4 py-2 text-xs font-semibold text-white"
          >
            Xem tất cả {branches.locations.length} điểm giao dịch
          </button>
        </div>
      )}

      {/* Locations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredLocations.map((loc) => (
          <article
            key={loc.id}
            className="flex flex-col rounded-2xl bg-white border border-slate-200 overflow-hidden hover:border-[#005993]/40 transition-colors"
          >
            <div className="relative h-48 sm:h-52 w-full bg-slate-100 overflow-hidden">
              <SafeImage
                src={loc.imageUrl}
                alt={loc.name}
                fallbackTitle={loc.name}
                variant="branch"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#005993]">
                    {loc.isHeadquarters ? 'Trụ sở chính · Chi nhánh Thái Nguyên' : 'Phòng giao dịch · Thái Nguyên'}
                  </span>
                  <span className="font-mono">#{String(loc.stt).padStart(2, '0')}</span>
                </div>

                <h2 className="text-lg font-bold text-[#0F172A] leading-snug">
                  {loc.name}
                </h2>

                {/* Address with Google Maps icon right next to it */}
                <div className="flex items-start justify-between gap-3 pt-1">
                  <p className="text-sm text-slate-600 leading-relaxed">{loc.address}</p>
                  <a
                    href={loc.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Mở bản đồ Google Maps"
                    aria-label={`Mở Google Maps cho ${loc.name}`}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 hover:bg-[#EEF5FB] hover:border-[#005993]/40 transition-colors"
                  >
                    <GoogleMapsIcon className="h-5 w-5" />
                  </a>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                <a
                  href={loc.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#005993] hover:bg-[#004473] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <GoogleMapsIcon className="h-4 w-4" />
                  <span>{branches.mapsButtonLabel}</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                </a>

                <a
                  href={`tel:${brand.advisorPhoneRaw}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#003366] transition-colors whitespace-nowrap shrink-0"
                >
                  <Phone className="h-3.5 w-3.5 text-[#D91E2A]" />
                  <span>{brand.advisorPhoneDisplay}</span>
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
