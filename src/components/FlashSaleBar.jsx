import { useEffect, useState } from 'react';
import { Flame, ArrowRight } from 'lucide-react';
import { UI } from '../data/translations';

function getRemainingSeconds() {
  // Always lands cleanly on tonight's live drop window so demo countdown stays urgent
  const now = new Date();
  const target = new Date(now);
  target.setHours(23, 59, 59, 999);
  const diff = Math.floor((target.getTime() - now.getTime()) / 1000);
  if (diff < 1800) {
    return 4 * 3600 + 28 * 60 + 45;
  }
  return diff;
}

export default function FlashSaleBar({ lang, onShopFlash }) {
  const t = UI[lang];
  const [secondsLeft, setSecondsLeft] = useState(getRemainingSeconds);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : getRemainingSeconds()));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section
      id="flash-sale"
      className="mx-auto max-w-[1280px] scroll-mt-[104px] px-3 pt-5 sm:px-6 sm:pt-7 lg:px-8"
      aria-label="Flash Sale Countdown"
    >
      <div className="reveal-up flex flex-col gap-4 rounded-2xl border border-[#E3CDD0] bg-[#FBF2F3] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
        <div className="flex flex-col gap-1">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#D92D20] px-2.5 py-0.5 text-[11px] font-bold text-white">
            <Flame className="h-3.5 w-3.5 fill-white" aria-hidden="true" />
            <span>{t.flashLabel}</span>
          </div>
          <h2 className="mt-1 text-[20px] font-bold leading-snug text-[#1F1F1F] sm:text-[24px]">
            {t.flashTitle}
          </h2>
          <p className="text-[13px] text-[#4A4744] sm:text-[14px]">{t.flashSub}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end sm:gap-5">
          {/* Live Countdown Timer */}
          <div className="flex items-center gap-1.5" aria-live="off">
            <span className="mr-1 text-[12px] font-semibold text-[#8C3F48]">{t.flashEnds}</span>
            {[hrs, mins, secs].map((val, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <span className="flex h-10 min-w-[40px] items-center justify-center rounded-xl bg-[#1F1F1F] px-2 text-[16px] font-bold text-[#FAFAFA] tabular-nums sm:h-11 sm:min-w-[44px] sm:text-[18px]">
                  {val}
                </span>
                {i < 2 && <span className="text-[16px] font-bold text-[#B42318]">:</span>}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onShopFlash}
            className="btn-press flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#D92D20] px-4 text-[13px] font-bold text-white transition-colors hover:bg-[#B42318] sm:px-5 sm:text-[14px]"
          >
            <span>{t.shopFlash}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
