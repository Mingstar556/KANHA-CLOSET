import { useEffect, useRef, useState } from 'react';

export default function LogoLoader({ onDone }) {
  const [exiting, setExiting] = useState(false);
  const onDoneRef = useRef(onDone);
  const skipTimerRef = useRef(null);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const holdMs = prefersReduced ? 320 : 1180;
    const exitMs = prefersReduced ? 180 : 460;

    const t1 = setTimeout(() => setExiting(true), holdMs);
    const t2 = setTimeout(() => onDoneRef.current?.(), holdMs + exitMs);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      if (skipTimerRef.current) clearTimeout(skipTimerRef.current);
    };
  }, []);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    skipTimerRef.current = setTimeout(() => onDoneRef.current?.(), 180);
  };

  return (
    <div
      role="status"
      aria-label="Loading KANHA Closet"
      onClick={handleSkip}
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#FAFAFA] px-6 cursor-pointer pt-safe pb-safe ${
        exiting ? 'loader-exit pointer-events-none' : ''
      }`}
    >
      <div className="relative flex flex-col items-center">
        {/* Soft blooming blush halo behind the lotus mark */}
        <span
          aria-hidden="true"
          className="loader-petal-ring absolute -top-3 h-36 w-36 rounded-full border border-[#E8B4B8]/80 bg-[#FBF2F3]/70"
        />
        <img
          src="/brand/kanha-mark.webp"
          alt="KANHA Closet lotus hanger mark"
          width="116"
          height="116"
          className="loader-mark relative z-10 h-28 w-28 object-contain"
          loading="eager"
          decoding="sync"
        />
        <div className="loader-wordmark mt-3 text-center">
          <p className="text-[26px] font-bold leading-[1.42] text-[#1F1F1F]">កញ្ញា ក្លូសិត</p>
          <p className="mt-1 text-[11px] font-medium tracking-[0.26em] text-[#595959] uppercase">
            KANHA CLOSET
          </p>
        </div>

        {/* Hairline loading bar */}
        <div className="mt-7 h-[2px] w-36 overflow-hidden rounded-full bg-[#EAE4DF]">
          <div className="loader-progress h-full w-full bg-gradient-to-r from-[#E8B4B8] via-[#9E4A53] to-[#1F1F1F]" />
        </div>
      </div>
    </div>
  );
}
