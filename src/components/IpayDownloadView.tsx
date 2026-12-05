import React, { useMemo, useState } from 'react';
import {
  Smartphone,
  ExternalLink,
  Copy,
  Check,
  ShieldCheck,
  Zap,
  PiggyBank,
} from 'lucide-react';
import { ContentData } from '../types/app';

interface IpayDownloadViewProps {
  ipay: ContentData['ipay'];
}

export const IpayDownloadView: React.FC<IpayDownloadViewProps> = ({ ipay }) => {
  const [copiedPlatform, setCopiedPlatform] = useState<'ios' | 'android' | null>(null);

  const detectedPlatform = useMemo<'ios' | 'android' | 'other'>(() => {
    if (typeof navigator === 'undefined') return 'other';
    const ua = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) return 'ios';
    if (/android/.test(ua)) return 'android';
    return 'other';
  }, []);

  const handleCopy = async (platform: 'ios' | 'android', url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedPlatform(platform);
      setTimeout(() => setCopiedPlatform(null), 2200);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const highlightIcons = [Zap, PiggyBank, ShieldCheck];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-semibold text-[#005993]">Ứng dụng Ngân hàng số chính thức</p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
          {ipay.title}
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-3xl">
          {ipay.subtitle}
        </p>
      </div>

      {/* Store Download Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* iOS Card */}
        <div
          className={`flex flex-col justify-between rounded-2xl bg-white p-6 sm:p-7 transition-all ${
            detectedPlatform === 'ios'
              ? 'border-2 border-[#005993] shadow-sm'
              : 'border border-slate-200'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white">
                <Smartphone className="h-6 w-6" />
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {detectedPlatform === 'ios' ? 'Phù hợp thiết bị hiện tại · iOS' : 'Hệ điều hành iOS'}
              </span>
            </div>

            <h2 className="mt-4 text-xl font-bold text-[#0F172A]">
              VietinBank iPay trên iPhone
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Tải trực tiếp từ Apple App Store chính thức của Ngân hàng TMCP Công Thương Việt Nam.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <a
              href={ipay.iosUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#003366] hover:bg-[#002447] px-5 py-3.5 text-sm font-semibold text-white transition-colors"
            >
              <span>{ipay.iosLabel}</span>
              <ExternalLink className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={() => handleCopy('ios', ipay.iosUrl)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors"
            >
              {copiedPlatform === 'ios' ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span className="text-emerald-700">{ipay.copiedLabel}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>{ipay.copyLinkLabel} App Store</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Android Card */}
        <div
          className={`flex flex-col justify-between rounded-2xl bg-white p-6 sm:p-7 transition-all ${
            detectedPlatform === 'android'
              ? 'border-2 border-[#005993] shadow-sm'
              : 'border border-slate-200'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#005993] text-white">
                <Smartphone className="h-6 w-6" />
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {detectedPlatform === 'android'
                  ? 'Phù hợp thiết bị hiện tại · Android'
                  : 'Hệ điều hành Android'}
              </span>
            </div>

            <h2 className="mt-4 text-xl font-bold text-[#0F172A]">
              VietinBank iPay trên điện thoại Android
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Tải trực tiếp từ Google Play Store chính thức cho Samsung, OPPO, Xiaomi, Vivo và các máy Android.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <a
              href={ipay.androidUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#005993] hover:bg-[#004473] px-5 py-3.5 text-sm font-semibold text-white transition-colors"
            >
              <span>{ipay.androidLabel}</span>
              <ExternalLink className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={() => handleCopy('android', ipay.androidUrl)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors"
            >
              {copiedPlatform === 'android' ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span className="text-emerald-700">{ipay.copiedLabel}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>{ipay.copyLinkLabel} Google Play</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {ipay.highlights.map((item, idx) => {
          const Icon = highlightIcons[idx % highlightIcons.length];
          return (
            <div
              key={item.title}
              className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2.5"
            >
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF5FB] text-[#005993]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#0F172A]">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.detail}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
