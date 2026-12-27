import { ArrowDownRight, Play, Sparkles } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { formatDiscountPercent, formatPrice } from '../lib/format';
import { UI } from '../data/translations';

export default function HeroSection({ lang, currency = 'USD', onShopClick, onReelsClick }) {
  const t = UI[lang];
  const blushDress = PRODUCTS.find((p) => p.id === 'kc-02') || PRODUCTS[1];
  const ivoryDress = PRODUCTS.find((p) => p.id === 'kc-01') || PRODUCTS[0];
  const ivoryOff = formatDiscountPercent(ivoryDress.priceUsd, ivoryDress.compareAtUsd);

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#F4F1EC]"
      aria-label="KANHA Closet Hero"
    >
      {/* Dimensional Desktop Background Layer (Parallax target) */}
      <div className="hero-bg-layer absolute inset-0 hidden md:block">
        <img
          src="/images/hero-banner.webp"
          alt="Two young women in ivory linen and blush satin dresses beside minimalist clothing rack and lotus stem"
          className="h-full w-full object-cover object-[72%_25%]"
          fetchPriority="high"
        />
        {/* Soft alabaster directional scrim only behind the left copy pocket */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#FAFAFA]/96 via-[#FAFAFA]/78 via-45% to-transparent"
        />
      </div>

      {/* Subtle Lotus Watermark Depth Plane */}
      <img
        src="/brand/kanha-mark.webp"
        alt=""
        aria-hidden="true"
        className="hero-watermark pointer-events-none absolute -right-12 -bottom-12 hidden h-[280px] w-[280px] opacity-[0.06] lg:block"
      />

      <div className="hero-stage relative z-10 mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-6 px-4 pt-6 pb-8 sm:px-6 md:grid-cols-12 md:gap-8 md:py-14 lg:px-8">
        {/* Copy Column */}
        <div className="flex flex-col items-start md:col-span-6 lg:col-span-5">
          <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-[#E3CDD0] bg-[#FBF2F3] px-3.5 py-1.5 text-[12px] font-semibold text-[#8C3F48]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#9E4A53]" aria-hidden="true" />
            <span>{t.heroEyebrow}</span>
          </div>

          <h1
            className={`hero-stagger mt-4 font-bold tracking-tight text-[#1F1F1F] ${
              lang === 'km'
                ? 'text-[clamp(1.85rem,7vw,3.3rem)] leading-[1.36]'
                : 'text-[clamp(2rem,5.5vw,3.45rem)] leading-[1.12]'
            }`}
          >
            {t.heroTitle}
          </h1>

          <p className="hero-stagger mt-3.5 max-w-[46ch] text-[15px] leading-relaxed text-[#4A4744] sm:text-[16px]">
            {t.heroSub}
          </p>

          {/* Dual CTAs */}
          <div className="hero-stagger mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onShopClick}
              className="btn-press btn-hover-ink flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1F1F1F] px-6 text-[15px] font-semibold text-[#FAFAFA] sm:w-auto"
            >
              <span>{t.heroPrimaryCta}</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onReelsClick}
              className="btn-press btn-hover-soft flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#1F1F1F]/20 bg-white/90 px-5 text-[15px] font-semibold text-[#1F1F1F] sm:w-auto"
            >
              <Play className="h-4 w-4 fill-[#1F1F1F]" aria-hidden="true" />
              <span>{t.heroSecondaryCta}</span>
            </button>
          </div>

          {/* Single Hard Fact */}
          <p className="hero-stagger mt-4 flex items-center gap-2 text-[13px] font-medium text-[#595959]">
            <span className="h-2 w-2 rounded-full bg-[#E8B4B8] ring-2 ring-[#8C3F48]/25" aria-hidden="true" />
            <span>{t.heroFact}</span>
          </p>
        </div>

        {/* Mobile Editorial Dual-Portrait Lookbook Layer (crisp vertical frames!) */}
        <div className="hero-stagger grid grid-cols-12 items-end gap-2.5 md:hidden">
          <div className="relative col-span-7 overflow-hidden rounded-2xl border border-white/80 bg-[#ECE9E4] shadow-[0_14px_30px_-14px_rgba(31,31,31,0.25)]">
            <img
              src="/images/kc-02-blush-satin.webp"
              alt="Blush pleated satin midi dress"
              className="aspect-[3/4] w-full object-cover object-top"
              fetchPriority="high"
            />
            <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#1F1F1F]/90 px-2.5 py-1 text-[11px] font-semibold text-[#FAFAFA] tabular-nums backdrop-blur-sm">
              {formatPrice(blushDress.priceUsd, currency)} ·{' '}
              {lang === 'km' ? `សល់ ${blushDress.stockLeft}` : `${blushDress.stockLeft} left`}
            </span>
          </div>
          <div className="relative col-span-5 mb-5 overflow-hidden rounded-2xl border border-white/80 bg-[#ECE9E4] shadow-[0_12px_26px_-12px_rgba(31,31,31,0.22)]">
            <img
              src="/images/kc-01-ivory-wrap.webp"
              alt="Ivory linen wrap midi dress"
              className="aspect-[3/4] w-full object-cover object-top"
            />
            {ivoryOff > 0 && (
              <span className="absolute top-2 right-2 rounded-full bg-[#D92D20] px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
                -{ivoryOff}%
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
