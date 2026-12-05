import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  HelpCircle,
  Smartphone,
  Gamepad2,
  PiggyBank,
  FileSpreadsheet,
  Gift,
  MapPin,
  ArrowRight,
  Phone,
  Clock,
  Star,
} from 'lucide-react';
import { ContentData, ModuleId } from '../types/app';

interface HomeViewProps {
  data: ContentData;
  onNavigate: (moduleId: ModuleId) => void;
}

const FEATURE_ICONS: Record<Exclude<ModuleId, 'home'>, React.FC<{ className?: string }>> = {
  faq: HelpCircle,
  ipay: Smartphone,
  game: Gamepad2,
  deposit: PiggyBank,
  loan: FileSpreadsheet,
  products: Gift,
  branches: MapPin,
};

export const HomeView: React.FC<HomeViewProps> = ({ data, onNavigate }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.vb-hero-anim',
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
      gsap.fromTo(
        '.vb-feature-card',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.055,
          delay: 0.15,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 md:pt-10">
      {/* Hero section */}
      <section className="rounded-2xl bg-gradient-to-br from-[#003366] via-[#004A80] to-[#005993] text-white p-6 sm:p-8 lg:p-10 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="vb-hero-anim text-xs sm:text-sm font-medium text-sky-200 tracking-wide">
              {data.brand.branchLabel}
            </p>
            <h1 className="vb-hero-anim text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-balance">
              {data.home.heroTitle}
            </h1>
            <p className="vb-hero-anim text-sm sm:text-base text-sky-100/90 max-w-2xl leading-relaxed">
              {data.home.heroSubtitle}
            </p>
            <div className="vb-hero-anim pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('faq')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D91E2A] hover:bg-[#B81620] active:scale-[0.98] px-5 py-3 text-sm font-semibold text-white transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Bắt đầu giải đáp ngay</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('game')}
                className="inline-flex items-center gap-2 rounded-xl bg-white/12 hover:bg-white/20 active:scale-[0.98] border border-white/25 px-5 py-3 text-sm font-semibold text-white transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Gamepad2 className="h-4 w-4" />
                <span>Chơi game nhận quà</span>
              </button>
            </div>
          </div>

          {/* Right Quick Counter Info Strip */}
          <div className="lg:col-span-4 vb-hero-anim rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-sky-200 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm space-y-1">
                <p className="font-semibold text-white">Giờ giao dịch tại quầy</p>
                <p className="text-sky-100/90">{data.brand.tradingHours.weekdays}</p>
                <p className="text-sky-200/80">{data.brand.tradingHours.weekend}</p>
              </div>
            </div>
            <div className="border-t border-white/15 pt-4 flex items-start gap-3">
              <Phone className="h-5 w-5 text-sky-200 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm space-y-1">
                <p className="font-semibold text-white">
                  {data.brand.advisorRole}: {data.brand.advisorName}
                </p>
                <a
                  href={`tel:${data.brand.advisorPhoneRaw}`}
                  className="inline-flex items-center gap-1.5 font-mono text-base font-bold text-amber-300 hover:text-amber-200 transition-colors"
                >
                  {data.brand.advisorPhoneDisplay}
                </a>
                <p className="text-xs text-sky-200/80">Chạm vào số điện thoại để gọi ngay</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7-Feature Hub Grid */}
      <section className="mt-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
              {data.home.sectionTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Chọn một tính năng bên dưới để trải nghiệm ngay tại quầy hoặc trên điện thoại của Quý khách.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {data.home.features.map((feature) => {
            const Icon = FEATURE_ICONS[feature.id];
            const isFeatured = Boolean(feature.featured);

            return (
              <div
                key={feature.id}
                onClick={() => onNavigate(feature.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate(feature.id);
                  }
                }}
                className={`vb-feature-card group relative flex flex-col justify-between rounded-2xl p-6 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005993] ${
                  isFeatured
                    ? 'bg-gradient-to-br from-[#EDF5FC] via-[#F5F9FE] to-white border border-[#D91E2A]/45 shadow-sm hover:border-[#D91E2A] hover:-translate-y-0.5 md:col-span-2 lg:col-span-2'
                    : 'bg-white border border-slate-200 hover:border-[#005993]/50 hover:shadow-sm hover:-translate-y-0.5'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${
                        isFeatured
                          ? 'bg-[#D91E2A] text-white'
                          : 'bg-[#EEF5FB] text-[#005993] group-hover:bg-[#005993] group-hover:text-white'
                      }`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>

                    <div className="flex items-center gap-2 text-xs font-medium">
                      {isFeatured && feature.badgeText ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#D91E2A]/10 px-2.5 py-1 font-semibold text-[#D91E2A]">
                          <Star className="h-3.5 w-3.5 fill-current" />
                          <span>{feature.badgeText}</span>
                        </span>
                      ) : (
                        <span className="font-mono text-slate-400">{feature.index}</span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-[#0F172A] group-hover:text-[#005993] transition-colors">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap shrink-0 ${
                      isFeatured
                        ? 'text-[#D91E2A]'
                        : 'text-[#005993] group-hover:text-[#003366]'
                    }`}
                  >
                    <span>{feature.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
