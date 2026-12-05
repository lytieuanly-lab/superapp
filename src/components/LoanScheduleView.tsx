import React, { useMemo, useState } from 'react';
import {
  FileSpreadsheet,
  X,
  Download,
  AlertCircle,
  CalendarDays,
  ChevronRight,
} from 'lucide-react';
import { ContentData, LoanCycleOption } from '../types/app';

interface LoanScheduleViewProps {
  loan: ContentData['loan'];
}

interface ScheduleRow {
  stt: number;
  dateStr: string;
  remainingPrincipal: number;
  principal: number;
  interest: number;
  totalPayment: number;
}

const formatVnd = (value: number): string =>
  new Intl.NumberFormat('vi-VN').format(Math.round(value));

const formatDigitsInput = (digits: string): string => {
  if (!digits) return '';
  const num = Number(digits);
  if (Number.isNaN(num)) return '';
  return new Intl.NumberFormat('vi-VN').format(num);
};

const formatDateVn = (date: Date): string => {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const generateDueDate = (
  disbursementDateStr: string,
  periodIndex: number,
  monthsPerPeriod: number,
  preferredDay: number
): string => {
  const parts = disbursementDateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return '—';
  }
  const [year, month, day] = parts;
  if (periodIndex === 0) {
    return formatDateVn(new Date(year, month - 1, day));
  }
  const targetMonthIndex = month - 1 + periodIndex * monthsPerPeriod;
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
  const daysInTargetMonth = new Date(targetYear, normalizedMonth + 1, 0).getDate();
  const clampedDay = Math.min(preferredDay, daysInTargetMonth);
  return formatDateVn(new Date(targetYear, normalizedMonth, clampedDay));
};

export const LoanScheduleView: React.FC<LoanScheduleViewProps> = ({ loan }) => {
  const todayIso = useMemo(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }, []);

  // Direct numeric text input (NO slider per PDF requirement)
  const [amountDigits, setAmountDigits] = useState<string>('2000000000');
  const [durationMonths, setDurationMonths] = useState<string>('120');
  const [annualRateStr, setAnnualRateStr] = useState<string>('8.0');
  const [cycleId, setCycleId] = useState<LoanCycleOption['id']>('monthly');
  const [disbursementDate, setDisbursementDate] = useState<string>(todayIso);
  const [repaymentDay, setRepaymentDay] = useState<number>(25);
  const [roundingMode, setRoundingMode] = useState<'unit' | 'thousand'>('unit');
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);

  const selectedCycle = useMemo(
    () => loan.cycles.find((c) => c.id === cycleId) || loan.cycles[0],
    [cycleId, loan.cycles]
  );

  const amountNum = amountDigits ? Number(amountDigits) : 0;
  const monthsNum = durationMonths ? Number(durationMonths) : 0;
  const annualRateNum = annualRateStr === '' ? NaN : Number(annualRateStr);

  const validationError = useMemo(() => {
    if (!amountDigits || amountNum <= 0) {
      return 'Vui lòng nhập số tiền vay lớn hơn 0.';
    }
    if (!durationMonths || monthsNum <= 0 || monthsNum > 600) {
      return 'Vui lòng nhập thời gian vay hợp lệ (1 – 600 tháng).';
    }
    if (
      annualRateStr === '' ||
      Number.isNaN(annualRateNum) ||
      annualRateNum < 0 ||
      annualRateNum > 50
    ) {
      return 'Vui lòng nhập lãi suất năm hợp lệ (0 – 50%/năm).';
    }
    return '';
  }, [amountDigits, amountNum, durationMonths, monthsNum, annualRateStr, annualRateNum]);

  const scheduleData = useMemo(() => {
    if (validationError) {
      return {
        rows: [] as ScheduleRow[],
        minMonthly: 0,
        maxMonthly: 0,
        totalPrincipal: 0,
        totalInterest: 0,
        totalPayment: 0,
        periodRatePercent: 0,
        totalPeriods: 0,
      };
    }

    const roundFn = (val: number) =>
      roundingMode === 'thousand' ? Math.round(val / 1000) * 1000 : Math.round(val);

    const totalPeriods = Math.max(
      1,
      Math.ceil(monthsNum / selectedCycle.monthsPerPeriod)
    );
    const periodRate = annualRateNum / 100 / selectedCycle.divisor;
    const basePrincipalPerPeriod = roundFn(amountNum / totalPeriods);

    const rows: ScheduleRow[] = [
      {
        stt: 0,
        dateStr: generateDueDate(disbursementDate, 0, selectedCycle.monthsPerPeriod, repaymentDay),
        remainingPrincipal: amountNum,
        principal: 0,
        interest: 0,
        totalPayment: 0,
      },
    ];

    let remaining = amountNum;
    let totalInterest = 0;
    let totalPrincipal = 0;
    let minPayment = Infinity;
    let maxPayment = 0;

    for (let i = 1; i <= totalPeriods; i++) {
      const openingBalance = remaining;
      const interest = roundFn(openingBalance * periodRate);
      // Adjust rounding remainder into the final period so principal repays exactly
      const principal =
        i === totalPeriods ? openingBalance : Math.min(openingBalance, basePrincipalPerPeriod);
      const closingBalance = Math.max(0, openingBalance - principal);
      const totalPayment = principal + interest;

      rows.push({
        stt: i,
        dateStr: generateDueDate(
          disbursementDate,
          i,
          selectedCycle.monthsPerPeriod,
          repaymentDay
        ),
        remainingPrincipal: closingBalance,
        principal,
        interest,
        totalPayment,
      });

      remaining = closingBalance;
      totalInterest += interest;
      totalPrincipal += principal;
      if (totalPayment < minPayment) minPayment = totalPayment;
      if (totalPayment > maxPayment) maxPayment = totalPayment;
    }

    return {
      rows,
      minMonthly: minPayment === Infinity ? 0 : minPayment,
      maxMonthly: maxPayment,
      totalPrincipal,
      totalInterest,
      totalPayment: totalPrincipal + totalInterest,
      periodRatePercent: annualRateNum / selectedCycle.divisor,
      totalPeriods,
    };
  }, [
    validationError,
    roundingMode,
    monthsNum,
    selectedCycle,
    annualRateNum,
    amountNum,
    disbursementDate,
    repaymentDay,
  ]);

  const handleExportCsv = () => {
    if (scheduleData.rows.length === 0) return;
    const header = ['STT', 'Kỳ trả nợ', 'Số gốc còn lại', 'Gốc', 'Lãi', 'Tổng gốc + lãi'];
    const csvRows = [
      header.join(','),
      ...scheduleData.rows.map((r) =>
        [
          r.stt,
          r.dateStr,
          r.remainingPrincipal,
          r.principal,
          r.interest,
          r.totalPayment,
        ].join(',')
      ),
      [
        'TỔNG',
        '',
        '',
        scheduleData.totalPrincipal,
        scheduleData.totalInterest,
        scheduleData.totalPayment,
      ].join(','),
    ];
    const blob = new Blob(['\uFEFF' + csvRows.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'lich-tra-no-vietinbank.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-semibold text-[#005993]">
          Dư nợ giảm dần · Trả gốc đều
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
          {loan.title}
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-600">{loan.subtitle}</p>
      </div>

      {/* Main Split Card */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Form Inputs (NO slider for Số tiền vay) */}
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-5">
            {/* Số tiền vay */}
            <div className="space-y-1.5">
              <label
                htmlFor="loan-amount"
                className="block text-sm font-semibold text-slate-800"
              >
                {loan.amountLabel}
              </label>
              <div className="relative">
                <input
                  id="loan-amount"
                  type="text"
                  inputMode="numeric"
                  value={formatDigitsInput(amountDigits)}
                  onChange={(e) => setAmountDigits(e.target.value.replace(/\D/g, ''))}
                  placeholder="Nhập số tiền muốn vay"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-16 font-mono text-base font-semibold text-[#0F172A] tabular-nums focus:border-[#005993] focus:outline-none focus:ring-2 focus:ring-[#005993]/20"
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                  VND
                </span>
              </div>
            </div>

            {/* Thời gian vay & Lãi suất */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="loan-duration"
                  className="block text-sm font-semibold text-slate-800"
                >
                  {loan.durationLabel}
                </label>
                <div className="relative">
                  <input
                    id="loan-duration"
                    type="text"
                    inputMode="numeric"
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(e.target.value.replace(/\D/g, ''))}
                    placeholder="120"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-16 font-mono text-base font-semibold text-[#0F172A] tabular-nums focus:border-[#005993] focus:outline-none focus:ring-2 focus:ring-[#005993]/20"
                  />
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                    Tháng
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="loan-rate"
                  className="block text-sm font-semibold text-slate-800"
                >
                  {loan.rateLabel}
                </label>
                <div className="relative">
                  <input
                    id="loan-rate"
                    type="text"
                    inputMode="decimal"
                    value={annualRateStr}
                    onChange={(e) => {
                      const clean = e.target.value
                        .replace(',', '.')
                        .replace(/[^0-9.]/g, '');
                      const parts = clean.split('.');
                      setAnnualRateStr(
                        parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : clean
                      );
                    }}
                    placeholder="8.0"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-20 font-mono text-base font-semibold text-[#0F172A] tabular-nums focus:border-[#005993] focus:outline-none focus:ring-2 focus:ring-[#005993]/20"
                  />
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                    %/Năm
                  </span>
                </div>
              </div>
            </div>

            {/* Chu kỳ trả nợ & Quy tắc làm tròn */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="loan-cycle"
                  className="block text-sm font-semibold text-slate-800"
                >
                  {loan.cycleLabel}
                </label>
                <select
                  id="loan-cycle"
                  value={cycleId}
                  onChange={(e) => setCycleId(e.target.value as LoanCycleOption['id'])}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm font-medium text-[#0F172A] focus:border-[#005993] focus:outline-none focus:ring-2 focus:ring-[#005993]/20"
                >
                  {loan.cycles.map((cycle) => (
                    <option key={cycle.id} value={cycle.id}>
                      {cycle.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="loan-rounding"
                  className="block text-sm font-semibold text-slate-800"
                >
                  {loan.roundingLabel}
                </label>
                <select
                  id="loan-rounding"
                  value={roundingMode}
                  onChange={(e) => setRoundingMode(e.target.value as 'unit' | 'thousand')}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm font-medium text-[#0F172A] focus:border-[#005993] focus:outline-none focus:ring-2 focus:ring-[#005993]/20"
                >
                  {loan.roundingOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Ngày giải ngân & Ngày trả nợ định kỳ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="loan-disbursement"
                  className="block text-sm font-semibold text-slate-800"
                >
                  {loan.disbursementDateLabel}
                </label>
                <input
                  id="loan-disbursement"
                  type="date"
                  value={disbursementDate}
                  onChange={(e) => setDisbursementDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-[#0F172A] tabular-nums focus:border-[#005993] focus:outline-none focus:ring-2 focus:ring-[#005993]/20"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="loan-repayment-day"
                  className="block text-sm font-semibold text-slate-800"
                >
                  {loan.repaymentDayLabel}
                </label>
                <select
                  id="loan-repayment-day"
                  value={repaymentDay}
                  onChange={(e) => setRepaymentDay(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm font-medium text-[#0F172A] tabular-nums focus:border-[#005993] focus:outline-none focus:ring-2 focus:ring-[#005993]/20"
                >
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                    <option key={day} value={day}>
                      Ngày {day} định kỳ
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {validationError && (
              <p className="flex items-center gap-2 rounded-xl bg-red-50 border border-[#D91E2A]/30 px-4 py-3 text-xs sm:text-sm font-medium text-[#D91E2A]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{validationError}</span>
              </p>
            )}
          </div>

          {/* Right Panel: Summary */}
          <div className="lg:col-span-5 bg-[#003366] text-white p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/12 text-amber-300">
                <FileSpreadsheet className="h-6 w-6" />
              </div>

              <div>
                <p className="text-xs font-medium text-sky-200">
                  Số tiền trả mỗi kỳ ({selectedCycle.label.split(' ')[0].toLowerCase()})
                </p>
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-xs text-sky-200/80 block">từ</span>
                    <span className="font-mono text-lg sm:text-xl font-extrabold tabular-nums">
                      {formatVnd(scheduleData.minMonthly)} VND
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-sky-200/80 block">đến</span>
                    <span className="font-mono text-lg sm:text-xl font-extrabold tabular-nums text-amber-300">
                      {formatVnd(scheduleData.maxMonthly)} VND
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t border-white/15 pt-4 space-y-3">
                <div>
                  <span className="text-xs text-sky-200 block">Tổng lãi phải trả</span>
                  <span className="font-mono text-2xl font-extrabold tabular-nums">
                    {formatVnd(scheduleData.totalInterest)} VND
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-sky-100/90 pt-1">
                  <span>Tổng gốc + lãi</span>
                  <span className="font-mono font-bold tabular-nums">
                    {formatVnd(scheduleData.totalPayment)} VND
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-sky-100/90">
                  <span>Số kỳ trả nợ · Lãi suất kỳ</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {scheduleData.totalPeriods} kỳ · {scheduleData.periodRatePercent.toFixed(2)}%/kỳ
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <button
                type="button"
                disabled={Boolean(validationError)}
                onClick={() => setShowDetailModal(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D91E2A] hover:bg-[#B81620] disabled:opacity-50 disabled:cursor-not-allowed px-5 py-3.5 text-sm sm:text-base font-bold text-white transition-colors"
              >
                <span>{loan.viewDetailLabel}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
              <p className="text-[11px] text-sky-200/80 leading-relaxed">
                Nhấn “{loan.viewDetailLabel}” để mở bảng kê chi tiết gốc, lãi và ngày trả nợ cho từng kỳ.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Business Principles Note */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3">
        <h2 className="text-base font-bold text-[#0F172A]">
          Nguyên tắc tính toán: Trả gốc đều, lãi tính trên dư nợ giảm dần
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-sm text-slate-600">
          {loan.principles.map((p) => (
            <li key={p} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#005993] shrink-0" />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Detail Repayment Schedule Modal */}
      {showDetailModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-6"
          onClick={() => setShowDetailModal(false)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-5xl flex-col rounded-2xl bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#003366]">
                  {loan.modalTitle}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5" />
                  <span>
                    Khoản vay {formatVnd(amountNum)} VND · {scheduleData.totalPeriods} kỳ · Ngày {repaymentDay} định kỳ
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-semibold text-[#003366] transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Tải CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowDetailModal(false)}
                  aria-label="Đóng bảng chi tiết"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Table */}
            <div className="flex-1 overflow-auto">
              <table className="w-full min-w-[680px] border-collapse text-sm">
                <thead className="sticky top-0 z-10 bg-[#003366] text-white text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3 text-center font-semibold">STT</th>
                    <th className="px-4 py-3 text-left font-semibold">Kỳ trả nợ</th>
                    <th className="px-4 py-3 text-right font-semibold">Số gốc còn lại</th>
                    <th className="px-4 py-3 text-right font-semibold">Gốc</th>
                    <th className="px-4 py-3 text-right font-semibold">Lãi</th>
                    <th className="px-4 py-3 text-right font-semibold">Tổng gốc + lãi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {scheduleData.rows.map((row) => (
                    <tr
                      key={row.stt}
                      className={
                        row.stt === 0
                          ? 'bg-sky-50/60 font-semibold'
                          : 'hover:bg-slate-50 transition-colors'
                      }
                    >
                      <td className="px-4 py-2.5 text-center font-mono text-xs text-slate-600 tabular-nums">
                        {row.stt}
                      </td>
                      <td className="px-4 py-2.5 text-left font-mono text-xs sm:text-sm text-slate-800 tabular-nums">
                        {row.dateStr}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate-800 tabular-nums">
                        {formatVnd(row.remainingPrincipal)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate-800 tabular-nums">
                        {row.stt === 0 ? '—' : formatVnd(row.principal)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate-700 tabular-nums">
                        {row.stt === 0 ? '—' : formatVnd(row.interest)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-semibold text-[#003366] tabular-nums">
                        {row.stt === 0 ? '—' : formatVnd(row.totalPayment)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="sticky bottom-0 bg-[#0F172A] text-white font-bold text-sm">
                  <tr>
                    <td className="px-4 py-3 text-center" colSpan={3}>
                      TỔNG CỘNG ({scheduleData.totalPeriods} KỲ)
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">
                      {formatVnd(scheduleData.totalPrincipal)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-amber-300">
                      {formatVnd(scheduleData.totalInterest)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">
                      {formatVnd(scheduleData.totalPayment)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
