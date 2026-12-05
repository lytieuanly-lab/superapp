import React, { useState } from 'react';
import {
  KeyRound,
  CreditCard,
  ScanFace,
  ShieldCheck,
  ArrowLeft,
  ChevronRight,
  Youtube,
  CheckCircle2,
  Phone,
  MessageSquareOff,
  Home,
  ZoomIn,
  X,
} from 'lucide-react';
import { ContentData, FaqTopic } from '../types/app';
import { SafeImage } from './SafeImage';

interface FaqGuideViewProps {
  faq: ContentData['faq'];
  brand: ContentData['brand'];
  onGoHome: () => void;
}

const TOPIC_ICONS: Record<string, React.FC<{ className?: string }>> = {
  'forgot-password': KeyRound,
  'close-card': CreditCard,
  'cccd-chip': ShieldCheck,
  biometrics: ScanFace,
};

export const FaqGuideView: React.FC<FaqGuideViewProps> = ({ faq, brand, onGoHome }) => {
  const [selectedTopic, setSelectedTopic] = useState<FaqTopic | null>(null);
  const [feedbackState, setFeedbackState] = useState<'idle' | 'not_ok' | 'ended'>('idle');
  const [zoomImage, setZoomImage] = useState<{ src: string; alt: string } | null>(null);

  const handleSelectTopic = (topic: FaqTopic) => {
    setSelectedTopic(topic);
    setFeedbackState('idle');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFeedbackOk = () => {
    setSelectedTopic(null);
    setFeedbackState('idle');
    onGoHome();
  };

  if (feedbackState === 'ended') {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 pt-8">
        <div className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-10 text-center space-y-5 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#003366]">
            Cảm ơn Quý khách
          </h2>
          <p className="text-base text-slate-700 leading-relaxed max-w-xl mx-auto">
            {faq.endChatMessage}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedTopic(null);
                setFeedbackState('idle');
                onGoHome();
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#005993] hover:bg-[#004473] px-5 py-3 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Home className="h-4 w-4" />
              <span>{faq.backToMenuLabel}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 md:pt-8">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-semibold text-[#005993]">Hỗ trợ giao dịch số</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            {selectedTopic ? selectedTopic.title : faq.title}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">
            {selectedTopic ? selectedTopic.summary : faq.promptQuestion}
          </p>
        </div>

        {selectedTopic && (
          <button
            type="button"
            onClick={() => {
              setSelectedTopic(null);
              setFeedbackState('idle');
            }}
            className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-sm font-semibold text-[#003366] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{faq.backToListLabel}</span>
          </button>
        )}
      </div>

      {/* Topic Selection View (4 cards) */}
      {!selectedTopic && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {faq.topics.map((topic, idx) => {
              const Icon = TOPIC_ICONS[topic.id] || ShieldCheck;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => handleSelectTopic(topic)}
                  className="group flex flex-col justify-between rounded-2xl bg-white border border-slate-200 hover:border-[#005993] hover:shadow-sm p-6 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005993]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF5FB] text-[#005993] group-hover:bg-[#005993] group-hover:text-white transition-colors">
                        <Icon className="h-6 w-6" />
                      </span>
                      <span className="font-mono text-xs font-semibold text-slate-400">
                        0{idx + 1} · {topic.steps.length} bước
                      </span>
                    </div>
                    <h2 className="mt-4 text-lg font-bold text-[#0F172A] group-hover:text-[#005993] transition-colors">
                      {topic.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {topic.summary}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-[#005993]">
                    <span>Xem chi tiết từng bước</span>
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom quick exit controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200 p-5">
            <span className="text-sm text-slate-600">
              Quý khách đã hoàn tất tra cứu hoặc cần hỗ trợ thêm?
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-sm font-semibold text-[#003366] transition-colors whitespace-nowrap shrink-0"
              >
                <Home className="h-4 w-4" />
                <span>{faq.backToMenuLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => setFeedbackState('ended')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#003366] hover:bg-[#002447] px-4 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
              >
                <MessageSquareOff className="h-4 w-4" />
                <span>{faq.endChatLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Selected Guide Step-by-Step View */}
      {selectedTopic && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {selectedTopic.steps.map((step) => (
              <div
                key={step.stepNumber}
                className="flex flex-col rounded-2xl bg-white border border-slate-200 overflow-hidden"
              >
                <div className="p-5 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#005993] text-xs font-bold text-white tabular-nums">
                      {step.stepNumber}
                    </span>
                    <h3 className="text-base font-bold text-[#0F172A]">
                      Bước {step.stepNumber}: {step.title}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {step.imageUrl && (
                  <div className="relative bg-slate-50 p-4 flex items-center justify-center flex-1">
                    <SafeImage
                      src={step.imageUrl}
                      alt={`${selectedTopic.title} - Bước ${step.stepNumber}`}
                      fallbackTitle={`Minh họa Bước ${step.stepNumber}`}
                      onClick={() =>
                        setZoomImage({
                          src: step.imageUrl!,
                          alt: `${selectedTopic.title} - Bước ${step.stepNumber}: ${step.description}`,
                        })
                      }
                      className="max-h-72 w-auto rounded-xl object-contain border border-slate-200/80 shadow-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setZoomImage({
                          src: step.imageUrl!,
                          alt: `${selectedTopic.title} - Bước ${step.stepNumber}`,
                        })
                      }
                      aria-label="Phóng to hình ảnh"
                      className="absolute bottom-6 right-6 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 hover:bg-white border border-slate-200 text-slate-700 shadow-xs"
                    >
                      <ZoomIn className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* YouTube Video Link */}
          <div className="rounded-2xl bg-[#EEF5FB] border border-[#005993]/20 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D91E2A] text-white">
                <Youtube className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#003366]">
                  Video hướng dẫn trực quan trên YouTube
                </h3>
                <p className="mt-0.5 text-sm text-slate-600">
                  Mở ứng dụng YouTube để xem video thao tác từng bước cho mục “{selectedTopic.title}”.
                </p>
              </div>
            </div>
            <a
              href={selectedTopic.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D91E2A] hover:bg-[#B81620] px-5 py-3 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Youtube className="h-4 w-4" />
              <span>{selectedTopic.youtubeLabel}</span>
            </a>
          </div>

          {/* Feedback & Conversation Controls */}
          <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
            <div>
              <h3 className="text-lg font-bold text-[#0F172A]">{faq.feedbackQuestion}</h3>
              <p className="mt-1 text-sm text-slate-600">
                Chọn phản hồi bên dưới để hệ thống hỗ trợ Quý khách nhanh nhất.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleFeedbackOk}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{faq.feedbackOkLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => setFeedbackState('not_ok')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#D91E2A]/40 bg-red-50/70 hover:bg-red-100/70 px-5 py-3 text-sm font-semibold text-[#D91E2A] transition-colors whitespace-nowrap shrink-0"
              >
                <Phone className="h-4 w-4" />
                <span>{faq.feedbackNotOkLabel}</span>
              </button>
            </div>

            {feedbackState === 'not_ok' && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-5 space-y-3">
                <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-medium">
                  {faq.feedbackNotOkMessage}
                </p>
                <a
                  href={`tel:${brand.advisorPhoneRaw}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#005993] hover:bg-[#004473] px-4 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <Phone className="h-4 w-4" />
                  <span>Gọi ngay: {brand.advisorPhoneDisplay} ({brand.advisorName})</span>
                </a>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-sm font-semibold text-[#003366] transition-colors whitespace-nowrap shrink-0"
              >
                <Home className="h-4 w-4" />
                <span>{faq.backToMenuLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => setFeedbackState('ended')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#003366] hover:bg-[#002447] px-4 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
              >
                <MessageSquareOff className="h-4 w-4" />
                <span>{faq.endChatLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Image Zoom Modal */}
      {zoomImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
          onClick={() => setZoomImage(null)}
        >
          <div
            className="relative max-w-xl w-full rounded-2xl bg-white p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomImage(null)}
              aria-label="Đóng ảnh phóng to"
              className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/80 text-white hover:bg-slate-900"
            >
              <X className="h-5 w-5" />
            </button>
            <SafeImage
              src={zoomImage.src}
              alt={zoomImage.alt}
              className="w-full max-h-[80vh] object-contain rounded-xl"
            />
            <p className="mt-2 px-2 pb-1 text-xs text-slate-600 text-center">
              {zoomImage.alt}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
