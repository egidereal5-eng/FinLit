import React, { useState } from 'react';
import { CheckCircle2, HandCoins, Plus, User, Users } from 'lucide-react';
import { IOUItem } from '../types';
import { formatRWF, getTodayISO } from '../utils/finance';

interface IOUsTabProps {
  ious: IOUItem[];
  availableBalance: number;
  onAddIou: (data: {
    borrowerName: string;
    borrowerType: 'Individual' | 'Group';
    amount: number;
    reason: string;
    dateLent: string;
  }) => void;
  onMarkPaid: (iouId: string) => void;
}

const REASON_PRESETS = ['Shared lunch', 'Printing notes', 'Moto fare', 'Hostel groceries'];

export const IOUsTab: React.FC<IOUsTabProps> = ({
  ious,
  availableBalance,
  onAddIou,
  onMarkPaid,
}) => {
  const [borrowerName, setBorrowerName] = useState('');
  const [borrowerType, setBorrowerType] = useState<'Individual' | 'Group'>('Individual');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [dateLent, setDateLent] = useState(getTodayISO());

  const activeIous = ious.filter((i) => i.status === 'Active');
  const paidIous = ious.filter((i) => i.status === 'Paid');

  const totalOwed = activeIous.reduce((sum, i) => sum + i.amount, 0);
  const totalRecovered = paidIous.reduce((sum, i) => sum + i.amount, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = borrowerName.trim();
    const parsedAmount = Math.max(0, Number(amount) || 0);
    if (!cleanName || parsedAmount <= 0) return;

    onAddIou({
      borrowerName: cleanName,
      borrowerType,
      amount: parsedAmount,
      reason: reason.trim() || 'Shared expense',
      dateLent: dateLent || getTodayISO(),
    });

    setBorrowerName('');
    setAmount('');
    setReason('');
    setDateLent(getTodayISO());
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Summary Card + Active IOUs List */}
      <div className="lg:col-span-7 space-y-6">
        {/* Dominant Focal Anchor: Total Money Owed to You */}
        <section
          aria-label="Total money owed to you"
          className="rounded-3xl bg-slate-900 text-white p-5 sm:p-7 space-y-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-emerald-300">
                Who Owes Me · {activeIous.length} active {activeIous.length === 1 ? 'IOU' : 'IOUs'}
              </p>
              <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-white">
                {formatRWF(totalOwed)}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-300">
                Total Money Owed to You across individuals and campus groups
              </p>
            </div>
            <span className="w-11 h-11 rounded-2xl bg-white/10 text-emerald-400 flex items-center justify-center shrink-0">
              <HandCoins className="w-6 h-6" />
            </span>
          </div>

          <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-4 text-xs tabular-nums">
            <div>
              <p className="text-slate-400">Current Safe-to-Spend</p>
              <p className="mt-0.5 text-sm sm:text-base font-semibold text-white">
                {formatRWF(availableBalance)}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Recovered So Far</p>
              <p className="mt-0.5 text-sm sm:text-base font-semibold text-emerald-300">
                +{formatRWF(totalRecovered)}
              </p>
            </div>
          </div>
        </section>

        {/* Active IOUs List */}
        <section
          aria-label="Active IOUs"
          className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display font-bold text-base text-slate-900">
              Pending Paybacks
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {activeIous.length} waiting
            </span>
          </div>

          {activeIous.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center space-y-1.5">
              <p className="text-sm font-semibold text-slate-800">Nobody owes you right now</p>
              <p className="text-xs text-slate-500">
                Add an IOU whenever you cover a roommate’s lunch, moto fare, or group printing.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {activeIous.map((iou) => (
                <div
                  key={iou.id}
                  className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                      {iou.borrowerType === 'Group' ? (
                        <Users className="w-4 h-4" />
                      ) : (
                        <User className="w-4 h-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {iou.borrowerName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {iou.borrowerType} · {iou.reason} · Lent {iou.dateLent}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-13 sm:pl-0">
                    <span className="font-display font-bold text-base text-slate-900 tabular-nums">
                      {formatRWF(iou.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onMarkPaid(iou.id)}
                      className="min-h-[44px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Mark as Paid</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Paid Back History */}
        {paidIous.length > 0 && (
          <section
            aria-label="Paid back IOUs"
            className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-3"
          >
            <div className="flex items-baseline justify-between">
              <h2 className="font-display font-bold text-sm text-slate-900">
                Recovered &amp; Paid Back
              </h2>
              <span className="text-xs text-emerald-700 font-semibold tabular-nums">
                +{formatRWF(totalRecovered)} restored
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {paidIous.map((iou) => (
                <div
                  key={iou.id}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-slate-700 truncate">
                      {iou.borrowerName} · {iou.reason}
                    </p>
                    <p className="text-slate-400">
                      {iou.borrowerType} · Paid {iou.datePaid || iou.dateLent}
                    </p>
                  </div>
                  <span className="font-mono font-semibold text-emerald-700 tabular-nums shrink-0">
                    +{formatRWF(iou.amount)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Right Column: Add IOU Form */}
      <section
        aria-label="Add new IOU"
        className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 space-y-4"
      >
        <div>
          <h2 className="font-display font-bold text-lg text-slate-900">Add IOU</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track money lent out so nothing slips through the cracks. Marking as paid restores it
            straight to your Safe-to-Spend balance.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Segmented Toggle */}
          <div>
            <span className="block text-xs font-medium text-slate-600 mb-1.5">Borrower Type</span>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100">
              {(['Individual', 'Group'] as const).map((typeOption) => {
                const isSelected = borrowerType === typeOption;
                return (
                  <button
                    key={typeOption}
                    type="button"
                    onClick={() => setBorrowerType(typeOption)}
                    className={`min-h-[40px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {typeOption === 'Group' ? (
                      <Users className="w-3.5 h-3.5" />
                    ) : (
                      <User className="w-3.5 h-3.5" />
                    )}
                    <span>{typeOption}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="iou-borrower" className="block text-xs font-medium text-slate-600 mb-1">
              Person or Group Name
            </label>
            <input
              id="iou-borrower"
              type="text"
              required
              placeholder={
                borrowerType === 'Group'
                  ? 'e.g. Group 4 Project, Hostel Mates'
                  : 'e.g. Roommate Kevin, Alice K.'
              }
              value={borrowerName}
              onChange={(e) => setBorrowerName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="iou-amount" className="block text-xs font-medium text-slate-600 mb-1">
                Amount Owed (RWF)
              </label>
              <input
                id="iou-amount"
                type="number"
                min={100}
                step={100}
                required
                placeholder="3000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono font-semibold tabular-nums text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="iou-date" className="block text-xs font-medium text-slate-600 mb-1">
                Date Lent
              </label>
              <input
                id="iou-date"
                type="date"
                required
                value={dateLent}
                onChange={(e) => setDateLent(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="iou-reason" className="block text-xs font-medium text-slate-600 mb-1">
              Reason / Note
            </label>
            <input
              id="iou-reason"
              type="text"
              placeholder="e.g. Shared lunch, Printing notes, Moto fare"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {REASON_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setReason(preset)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!borrowerName.trim() || !amount || Number(amount) <= 0}
            className="w-full min-h-[46px] rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Save IOU</span>
          </button>
        </form>
      </section>
    </div>
  );
};
