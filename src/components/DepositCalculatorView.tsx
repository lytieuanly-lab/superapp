import React, { useMemo, useState } from 'react';
import { PlayCircle, AlertCircle, Calendar, RotateCcw } from 'lucide-react';
import { ContentData } from '../types/app';

interface DepositCalculatorViewProps {
  deposit: ContentData['deposit'];
}

const formatVnd = (value: number): string =>
  new Intl.NumberFormat('vi-VN').format(Math.round(value));

const formatDigitsInput = (digits: string): string => {
  if (!digits) return '';
  const num = Number(digits);
  if (Number.isNaN(num)) return '';
  return new Intl.NumberFormat('vi-VN').format(num);
};

export const DepositCalculatorView: React.FC<DepositCalculatorViewProps> = ({
  deposit,
}) => {
  const [amountDigits, setAmountDigits] = useState<string>('100000000');
  const [selectedTerm, setSelectedTerm] = useState<string>('12');
  const [rateInput, setRateInput] = useState<string>('4.7');
  const [touched, setTouched] = useState({
    amount: false,
    term: false,
    rate: false,
  });

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawDigits = e.target.value.replace(/\D/g, '');
    setAmountDigits(rawDigits);
    setTouched((prev) => ({ ...prev, amount: true }));
  };

  const handleTermChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSelectedTerm(value);
    setTouched((prev) => ({ ...prev, term: true }));
    const termObj = deposit.terms.find((t) => String(t.months) === value);
    if (termObj) {
      setRateInput(String(termObj.suggestedRate));
    }
  };

  const handleRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = e.target.value.replace(',', '.').replace(/[^0-9.]/g, '');
    const parts = sanitized.split('.');
    const clean = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;
    setRateInput(clean);
    setTouched((prev) => ({ ...prev, rate: true }));
  };

  const handleReset = () => {
    setAmountDigits('');
    setSelectedTerm('');
    setRateInput('');
    setTouched({ amount: true, term: true, rate: true });
  };

  const amountNum = amountDigits ? Number(amountDigits) : 0;
  const termMonths = selectedTerm ? Number(selectedTerm) : 0;
  const rateNum = rateInput === '' ? NaN : Number(rateInput);

  const validation = useMemo(() => {
    let amountError = '';
    if (!amountDigits || amountNum <= 0) {
      amountError = deposit.errors.invalidAmount;
    } else if (amountNum < deposit.minDepositAmount) {
      amountError = deposit.errors.belowMinimum;
    }

    let termError = '';
    const validTerm = deposit.terms.some((t) => t.months === termMonths);
    if (!selectedTerm || !validTerm) {
      termError = deposit.errors.missingTerm;
    }

    let rateError = '';
    if (rateInput === '' || Number.isNaN(rateNum) || rateNum < 0) {
      rateError = deposit.errors.invalidRate;
    } else if (rateNum > deposit.maxRate) {
      rateError = deposit.errors.exceedMaxRate;
    }

    const isValid =
      amountNum > 0 &&
      validTerm &&
      !Number.isNaN(rateNum) &&
      rateNum >= 0 &&
      rateNum <= deposit.maxRate;

    return { amountError, termError, rateError, isValid };
  }, [amountDigits, amountNum, selectedTerm, termMonths, rateInput, rateNum, deposit]);

  const calculation = useMemo(() => {
    if (!validation.isValid) {
      return { interest: 0, total: 0, monthlyAvg: 0, maturityDate: '' };
    }
    const interest = Math.round(amountNum * (rateNum / 100) * (termMonths / 12));
    const total = amountNum + interest;
    const monthlyAvg = termMonths > 0 ? Math.round(interest / termMonths) : 0;

    const now = new Date();
    const maturity = new Date(now.getFullYear(), now.getMonth() + termMonths, now.getDate());
    const maturityDate = maturity.toLocaleDateString('vi-VN');

    return { interest, total, monthlyAvg, maturityDate };
  }, [validation.isValid, amountNum, rateNum, termMonths]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#005993]">
            Tiền gửi thông thường trả lãi sau
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            {deposit.title}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">{deposit.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Nhập lại</span>
        </button>
      </div>

      {/* Main Two-Column Calculator */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel: Inputs */}
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
            <h2 className="text-base font-bold text-[#005993]">{deposit.leftHeader}</h2>

            {/* Số tiền gửi */}
            <div className="space-y-2">
              <label
                htmlFor="deposit-amount"
                className="block text-sm font-semibold text-slate-800"
              >
                {deposit.amountLabel}
              </label>
              <div className="relative">
                <input
                  id="deposit-amount"
                  type="text"
                  inputMode="numeric"
                  value={formatDigitsInput(amountDigits)}
                  onChange={handleAmountChange}
                  onBlur={() => setTouched((prev) => ({ ...prev, amount: true }))}
                  placeholder="0"
                  className={`w-full rounded-xl border bg-white px-4 py-3 pr-16 font-mono text-base font-semibold text-[#0F172A] tabular-nums focus:outline-none focus:ring-2 ${
                    touched.amount && validation.amountError
                      ? 'border-[#D91E2A] focus:ring-[#D91E2A]/25'
                      : 'border-slate-300 focus:border-[#005993] focus:ring-[#005993]/20'
                  }`}
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                  VND
                </span>
              </div>

              {touched.amount && validation.amountError && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#D91E2A]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{validation.amountError}</span>
                </p>
              )}

              {/* Quick preset chips */}
              <div className="flex flex-wrap gap-2 pt-1">
                {deposit.quickAmounts.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setAmountDigits(String(preset));
                      setTouched((prev) => ({ ...prev, amount: true }));
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
                      amountNum === preset
                        ? 'bg-[#005993] text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {preset >= 1000000000
                      ? `${preset / 1000000000} tỷ`
                      : `${preset / 1000000} triệu`}
                  </button>
                ))}
              </div>
            </div>

            {/* Kỳ hạn gửi */}
            <div className="space-y-2">
              <label
                htmlFor="deposit-term"
                className="block text-sm font-semibold text-slate-800"
              >
                {deposit.termLabel}
              </label>
              <select
                id="deposit-term"
                value={selectedTerm}
                onChange={handleTermChange}
                onBlur={() => setTouched((prev) => ({ ...prev, term: true }))}
                className={`w-full rounded-xl border bg-white px-4 py-3 text-sm sm:text-base font-medium text-[#0F172A] focus:outline-none focus:ring-2 ${
                  touched.term && validation.termError
                    ? 'border-[#D91E2A] focus:ring-[#D91E2A]/25'
                    : 'border-slate-300 focus:border-[#005993] focus:ring-[#005993]/20'
                }`}
              >
                <option value="">{deposit.termPlaceholder}</option>
                {deposit.terms.map((term) => (
                  <option key={term.months} value={String(term.months)}>
                    {term.label} (lãi suất tham khảo {term.suggestedRate}%/năm)
                  </option>
                ))}
              </select>

              {touched.term && validation.termError && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#D91E2A]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{validation.termError}</span>
                </p>
              )}
            </div>

            {/* Lãi suất */}
            <div className="space-y-2">
              <label
                htmlFor="deposit-rate"
                className="block text-sm font-semibold text-slate-800"
              >
                {deposit.rateLabel}
              </label>
              <div className="relative">
                <input
                  id="deposit-rate"
                  type="text"
                  inputMode="decimal"
                  value={rateInput}
                  onChange={handleRateChange}
                  onBlur={() => setTouched((prev) => ({ ...prev, rate: true }))}
                  placeholder="0"
                  className={`w-full rounded-xl border bg-white px-4 py-3 pr-20 font-mono text-base font-semibold text-[#0F172A] tabular-nums focus:outline-none focus:ring-2 ${
                    touched.rate && validation.rateError
                      ? 'border-[#D91E2A] focus:ring-[#D91E2A]/25'
                      : 'border-slate-300 focus:border-[#005993] focus:ring-[#005993]/20'
                  }`}
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                  %/năm
                </span>
              </div>

              {touched.rate && validation.rateError && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#D91E2A]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{validation.rateError}</span>
                </p>
              )}
            </div>
          </div>

          {/* Right Panel: Calculated Results */}
          <div className="lg:col-span-5 bg-[#EEF6FC] border-t lg:border-t-0 lg:border-l border-slate-200 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              <h2 className="text-base font-bold text-[#005993]">
                {deposit.rightHeader}
              </h2>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-700">
                  {deposit.interestResultLabel}
                </p>
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3.5">
                  <span className="font-mono text-xl sm:text-2xl font-extrabold text-[#005993] tabular-nums">
                    {formatVnd(calculation.interest)}
                  </span>
                  <span className="text-xs font-bold text-slate-500">VND</span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-700">
                  {deposit.totalResultLabel}
                </p>
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3.5">
                  <span className="font-mono text-xl sm:text-2xl font-extrabold text-[#003366] tabular-nums">
                    {formatVnd(calculation.total)}
                  </span>
                  <span className="text-xs font-bold text-slate-500">VND</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white/80 border border-slate-200/80 p-4 space-y-2 text-xs sm:text-sm text-slate-700">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Tiền lãi bình quân / tháng</span>
                <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                  {formatVnd(calculation.monthlyAvg)} VND
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Ngày đáo hạn dự kiến</span>
                </span>
                <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                  {calculation.maturityDate || '—'}
                </span>
              </div>
              <p className="pt-2 border-t border-slate-200/70 text-[11px] text-slate-500 leading-relaxed">
                Công thức: Tiền lãi = Số tiền gửi × Lãi suất (%/năm) × Số tháng gửi / 12. Kết quả mang tính chất tham khảo tại thời điểm tra cứu.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* TikTok Video Tutorial Card */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FB] text-[#005993]">
            <PlayCircle className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">{deposit.tutorialTitle}</h3>
            <p className="mt-0.5 text-sm text-slate-600">
              Xem video ngắn hướng dẫn các bước mở sổ và gửi tiết kiệm nhanh chóng.
            </p>
          </div>
        </div>
        <a
          href={deposit.tutorialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#003366] hover:bg-[#002447] px-5 py-3 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
        >
          <PlayCircle className="h-4 w-4" />
          <span>{deposit.tutorialLabel}</span>
        </a>
      </div>
    </div>
  );
};
