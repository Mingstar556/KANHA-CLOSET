import { useRef, useState } from 'react';
import { Pause, Play, Eye, ShoppingBag } from 'lucide-react';
import { REELS } from '../data/catalog';
import { formatPrice } from '../lib/format';
import { UI } from '../data/translations';

function ReelCard({ reel, product, lang, currency, onQuickAdd, onOpenDetail }) {
  const t = UI[lang];
  const videoRef = useRef(null);
  const [prefersReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  const [playing, setPlaying] = useState(!prefersReduced);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setPlaying(true);
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  if (!product) return null;
  const label = lang === 'km' ? reel.titleKm : reel.titleEn;
  const name = lang === 'km' ? product.nameKm : product.nameEn;

  return (
    <article className="reel-card flex w-[68vw] max-w-[260px] shrink-0 snap-start flex-col sm:w-[235px] md:w-auto md:max-w-none">
      <div className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl bg-[#1F1F1F] shadow-[0_14px_30px_-18px_rgba(31,31,31,0.35)]">
        <video
          ref={videoRef}
          src={reel.video}
          poster={reel.poster}
          playsInline
          muted
          loop
          autoPlay={!prefersReduced}
          preload="metadata"
          aria-label={label}
          className="h-full w-full object-cover object-top"
        />

        {/* Subtle Bottom Readability Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/78 via-black/30 to-transparent"
        />

        {/* Top Row: Views + Pause/Play Accessibility Toggle */}
        <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md tabular-nums">
            <Eye className="h-3 w-3" aria-hidden="true" />
            {reel.views}
          </span>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? t.pauseReel : t.playReel}
            className="btn-press flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-white" />}
          </button>
        </div>

        {/* Bottom Caption Over Video */}
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="absolute inset-x-3 bottom-3 text-left text-white"
        >
          <p className="text-[12px] font-medium text-[#F3DCDE]">{label}</p>
          <p className="line-clamp-1 text-[14px] font-bold leading-snug">{name}</p>
          <p className="mt-0.5 text-[14px] font-bold text-white tabular-nums">
            {formatPrice(product.priceUsd, currency)}
          </p>
        </button>
      </div>

      {/* Direct Add to Bag button underneath every reel */}
      <button
        type="button"
        onClick={() => onQuickAdd(product)}
        className="btn-press btn-hover-ink mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1F1F1F] px-4 text-[13px] font-semibold text-[#FAFAFA]"
      >
        <ShoppingBag className="h-4 w-4 text-[#E8B4B8]" aria-hidden="true" />
        <span>{t.addToBag}</span>
      </button>
    </article>
  );
}

export default function ReelsSection({ lang, currency, products, onQuickAdd, onOpenDetail }) {
  const t = UI[lang];

  return (
    <section
      id="reels"
      className="mt-10 scroll-mt-[100px] bg-[#F5F2EE] py-10 sm:mt-14 sm:py-14"
      aria-label={t.reelsTitle}
    >
      <div className="mx-auto max-w-[1280px] px-3 sm:px-6 lg:px-8">
        <div className="reveal-up mb-5 flex flex-col gap-1 sm:mb-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[12px] font-bold tracking-[0.14em] text-[#8C3F48] uppercase">
              {t.reelsEyebrow}
            </p>
            <h2 className="mt-1 text-[22px] font-bold leading-snug text-[#1F1F1F] sm:text-[28px]">
              {t.reelsTitle}
            </h2>
            <p className="mt-1 max-w-[52ch] text-[14px] text-[#4A4744]">{t.reelsSub}</p>
          </div>
          <span className="text-[12px] font-medium text-[#595959] md:hidden">
            {lang === 'km' ? 'អូសមើល →' : 'Swipe →'}
          </span>
        </div>

        <div className="snap-strip -mx-3 flex gap-3 px-3 pb-2 sm:mx-0 sm:gap-4 sm:px-0 md:grid md:grid-cols-4 md:overflow-visible">
          {REELS.map((reel) => {
            const product = products.find((p) => p.id === reel.productId);
            return (
              <ReelCard
                key={reel.id}
                reel={reel}
                product={product}
                lang={lang}
                currency={currency}
                onQuickAdd={onQuickAdd}
                onOpenDetail={onOpenDetail}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
