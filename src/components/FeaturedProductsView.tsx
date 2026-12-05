import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Phone,
  CheckCircle2,
  X,
  Info,
} from 'lucide-react';
import { ContentData, ProductItem } from '../types/app';
import { SafeImage } from './SafeImage';

interface FeaturedProductsViewProps {
  products: ContentData['products'];
  brand: ContentData['brand'];
}

export const FeaturedProductsView: React.FC<FeaturedProductsViewProps> = ({
  products,
  brand,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [interestedProduct, setInterestedProduct] = useState<ProductItem | null>(null);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return products.items;
    return products.items.filter((item) => item.categoryId === activeCategory);
  }, [activeCategory, products.items]);

  const safeIndex =
    filteredItems.length > 0 ? Math.min(activeIndex, filteredItems.length - 1) : 0;
  const currentItem = filteredItems[safeIndex];

  const handleCategoryChange = (catId: string) => {
    setActiveCategory(catId);
    setActiveIndex(0);
  };

  const handlePrev = () => {
    if (filteredItems.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
  };

  const handleNext = () => {
    if (filteredItems.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % filteredItems.length);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-semibold text-[#D91E2A]">Ưu đãi & Giải pháp tại chi nhánh</p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
          {products.title}
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-600">{products.subtitle}</p>
      </div>

      {/* Interactive Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Lọc nhóm sản phẩm dịch vụ"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {products.categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleCategoryChange(cat.id)}
              className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 min-h-[44px] ${
                isActive
                  ? 'bg-[#005993] text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-[#005993]/50 hover:text-[#003366]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Empty Category State */}
      {filteredItems.length === 0 && (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-10 text-center space-y-4">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF5FB] text-[#005993]">
            <Info className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-[#0F172A]">Thông tin đang được cập nhật</h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
            {products.emptyCategoryMessage}
          </p>
          <a
            href={`tel:${brand.advisorPhoneRaw}`}
            className="inline-flex items-center gap-2 rounded-xl bg-[#005993] hover:bg-[#004473] px-5 py-3 text-sm font-semibold text-white transition-colors"
          >
            <Phone className="h-4 w-4" />
            <span>
              Liên hệ {brand.advisorName} – {brand.advisorPhoneDisplay}
            </span>
          </a>
        </div>
      )}

      {/* Poster Carousel Showcase */}
      {currentItem && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* Poster Media Area */}
              <div className="lg:col-span-7 relative bg-gradient-to-br from-[#F1F5F9] to-[#E2E8F0] flex items-center justify-center p-4 sm:p-6 min-h-[320px] sm:min-h-[420px]">
                <SafeImage
                  src={currentItem.imageUrl}
                  alt={currentItem.title}
                  fallbackTitle={currentItem.title}
                  variant="poster"
                  className="max-h-[440px] w-auto rounded-xl object-contain shadow-sm"
                />

                {filteredItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Poster trước"
                      className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 hover:bg-white border border-slate-200 text-[#003366] shadow-sm transition-transform active:scale-95"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Poster tiếp theo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 hover:bg-white border border-slate-200 text-[#003366] shadow-sm transition-transform active:scale-95"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Details & CTA Area */}
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-white">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#005993]">
                      {currentItem.categoryLabel}
                    </span>
                    <span className="font-mono tabular-nums">
                      {safeIndex + 1} / {filteredItems.length}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-snug">
                    {currentItem.title}
                  </h2>

                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {currentItem.description}
                  </p>
                </div>

                <div className="mt-8 space-y-4">
                  <button
                    type="button"
                    onClick={() => setInterestedProduct(currentItem)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D91E2A] hover:bg-[#B81620] active:scale-[0.98] px-5 py-3.5 text-sm sm:text-base font-semibold text-white transition-all"
                  >
                    <Heart className="h-4 w-4" />
                    <span>{products.interestedButton}</span>
                  </button>

                  {filteredItems.length > 1 && (
                    <div className="flex items-center justify-center gap-2 pt-1">
                      {filteredItems.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          aria-label={`Xem ${item.title}`}
                          className={`h-2.5 rounded-full transition-all ${
                            idx === safeIndex
                              ? 'w-7 bg-[#005993]'
                              : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Selector Strip for all visible posters */}
          {filteredItems.length > 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {filteredItems.map((item, idx) => {
                const selected = idx === safeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`flex items-center gap-3 rounded-xl p-3 text-left transition-all border ${
                      selected
                        ? 'bg-[#EEF5FB] border-[#005993] text-[#003366]'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-12 w-12 rounded-lg object-cover shrink-0 border border-slate-200"
                    />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 truncate">{item.categoryLabel}</p>
                      <p className="text-sm font-bold truncate">{item.title}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* "Tôi quan tâm" Confirmation Modal */}
      {interestedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setInterestedProduct(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl bg-white p-6 sm:p-7 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setInterestedProduct(null)}
              aria-label="Đóng thông báo"
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#005993]">
                {interestedProduct.title}
              </p>
              <h3 className="text-xl font-bold text-[#0F172A]">{products.modalTitle}</h3>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {products.modalBody}
              </p>
              <p className="text-sm sm:text-base font-semibold text-[#003366]">
                {products.modalAdvisorLine}
              </p>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={`tel:${brand.advisorPhoneRaw}`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#005993] hover:bg-[#004473] px-4 py-3 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
              >
                <Phone className="h-4 w-4" />
                <span>Gọi {brand.advisorPhoneDisplay}</span>
              </a>
              <button
                type="button"
                onClick={() => setInterestedProduct(null)}
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-700 transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
