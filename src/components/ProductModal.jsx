import { useEffect, useState } from 'react';
import { X, Send, ShoppingBag, Flame, ShieldCheck } from 'lucide-react';
import { SIZES, STORE } from '../data/catalog';
import { buildTelegramOrderUrl, formatPrice, formatDiscountPercent } from '../lib/format';
import { UI } from '../data/translations';
import SizeHelper from './SizeHelper';
import { DetailSkeleton } from './Skeletons';

export default function ProductModal({
  product,
  lang,
  currency,
  defaultSize = 'M',
  onClose,
  onAddToBag,
  onBuyNow,
}) {
  const t = UI[lang];
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(product.image);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [selectedSize, setSelectedSize] = useState(defaultSize);

  useEffect(() => {
    setLoading(true);
    setActiveImage(product.image);
    setSelectedColor(product.colors[0]);
    setSelectedSize(defaultSize);
    const id = setTimeout(() => setLoading(false), 240);
    return () => clearTimeout(id);
  }, [product, defaultSize]);

  const title = lang === 'km' ? product.nameKm : product.nameEn;
  const subTitle = lang === 'km' ? product.nameEn : product.nameKm;
  const discount = formatDiscountPercent(product.priceUsd, product.compareAtUsd);
  const stockPct = Math.min(100, Math.round((product.stockLeft / 12) * 100));
  const productUrl = `${window.location.origin}/#product=${product.slug}`;
  const telegramUrl = buildTelegramOrderUrl({
    handle: STORE.telegramHandle,
    lang,
    currency,
    product,
    size: selectedSize,
    color: selectedColor,
    url: productUrl,
  });

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Dimmed Backdrop */}
      <div
        className="backdrop-in absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Sheet / Dialog */}
      <div className="sheet-in-bottom relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-[#FAFAFA] shadow-2xl md:max-w-[940px] md:rounded-3xl">
        {/* Top Handle & Close */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#ECE8E3] bg-white px-4 py-3 md:px-6">
          <div className="flex items-center gap-2">
            <span className="h-1 w-8 rounded-full bg-[#D5CEC6] md:hidden" aria-hidden="true" />
            <span className="text-[13px] font-semibold text-[#595959]">
              {lang === 'km' ? product.originKm : product.originEn}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn-press flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F3F0] text-[#1F1F1F]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="sheet-scroll flex-1">
          {loading ? (
            <DetailSkeleton />
          ) : (
            <div className="grid grid-cols-1 gap-5 p-4 md:grid-cols-12 md:gap-7 md:p-6">
              {/* Gallery Column */}
              <div className="md:col-span-5">
                <div className="relative overflow-hidden rounded-2xl bg-[#F2EFEC]">
                  <img
                    src={activeImage}
                    alt={title}
                    className="aspect-[3/4] w-full object-cover object-top"
                  />
                  {discount > 0 && (
                    <span className="absolute top-3 left-3 rounded-full bg-[#D92D20] px-3 py-1 text-[12px] font-bold text-white tabular-nums">
                      -{discount}%
                    </span>
                  )}
                </div>
                {product.gallery.length > 1 && (
                  <div className="mt-2.5 flex gap-2">
                    {product.gallery.map((imgUrl, idx) => (
                      <button
                        key={imgUrl}
                        type="button"
                        onClick={() => setActiveImage(imgUrl)}
                        aria-label={`View photo ${idx + 1}`}
                        className={`h-16 w-14 overflow-hidden rounded-xl border-2 transition-colors ${
                          activeImage === imgUrl ? 'border-[#1F1F1F]' : 'border-transparent opacity-75'
                        }`}
                      >
                        <img src={imgUrl} alt="" className="h-full w-full object-cover object-top" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Details Column */}
              <div className="flex flex-col gap-4 md:col-span-7">
                <div>
                  <h2 className="text-[22px] font-bold leading-snug text-[#1F1F1F] sm:text-[26px]">
                    {title}
                  </h2>
                  <p className="mt-0.5 text-[13px] font-medium text-[#595959]">{subTitle}</p>

                  {/* Price Row */}
                  <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
                    <span className="text-[26px] font-bold text-[#1F1F1F] tabular-nums">
                      {formatPrice(product.priceUsd, currency)}
                    </span>
                    {product.compareAtUsd && (
                      <span className="text-[16px] font-medium text-[#666666] line-through tabular-nums">
                        {formatPrice(product.compareAtUsd, currency)}
                      </span>
                    )}
                    <span className="rounded-full bg-[#FBF2F3] px-2.5 py-0.5 text-[11px] font-semibold text-[#8C3F48]">
                      {currency === 'USD'
                        ? `≈ ${formatPrice(product.priceUsd, 'KHR')}`
                        : `≈ ${formatPrice(product.priceUsd, 'USD')}`}
                    </span>
                  </div>
                </div>

                {/* Live Urgent Stock Indicator */}
                <div className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-3.5 py-2.5">
                  <div className="flex items-center justify-between text-[13px] font-bold text-[#B42318]">
                    <span className="inline-flex items-center gap-1.5">
                      <Flame className="h-4 w-4 fill-[#D92D20] text-[#D92D20]" aria-hidden="true" />
                      {product.stockLeft <= 4
                        ? t.stockUrgent(product.stockLeft)
                        : t.inStock(product.stockLeft)}
                    </span>
                    <span className="text-[11px] font-semibold text-[#7A271A] tabular-nums">
                      {lang === 'km' ? `បានលក់ ${product.soldCount}` : `${product.soldCount} sold`}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-[#D92D20] transition-all duration-500"
                      style={{ width: `${Math.max(14, stockPct)}%` }}
                    />
                  </div>
                </div>

                {/* Color Selector */}
                <div>
                  <p className="text-[13px] font-bold text-[#1F1F1F]">
                    {t.selectColor}:{' '}
                    <span className="font-medium text-[#595959]">
                      {lang === 'km' ? selectedColor.nameKm : selectedColor.nameEn}
                    </span>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.colors.map((c) => {
                      const active = selectedColor.hex === c.hex;
                      return (
                        <button
                          key={c.hex}
                          type="button"
                          onClick={() => setSelectedColor(c)}
                          aria-pressed={active}
                          className={`btn-press flex min-h-[44px] items-center gap-2 rounded-full border px-3 text-[13px] font-medium transition-colors ${
                            active
                              ? 'border-[#1F1F1F] bg-[#1F1F1F] text-white'
                              : 'border-[#E5E3E0] bg-white text-[#1F1F1F]'
                          }`}
                        >
                          <span
                            className="h-4 w-4 rounded-full border border-black/15"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span>{lang === 'km' ? c.nameKm : c.nameEn}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Size Chips */}
                <div>
                  <p className="text-[13px] font-bold text-[#1F1F1F]">
                    {t.selectSize}:{' '}
                    <span className="font-semibold text-[#8C3F48]">{selectedSize}</span>
                  </p>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        aria-pressed={selectedSize === sz}
                        className={`btn-press flex h-12 items-center justify-center rounded-xl border text-[14px] font-bold transition-colors ${
                          selectedSize === sz
                            ? 'border-[#1F1F1F] bg-[#1F1F1F] text-[#FAFAFA]'
                            : 'border-[#D4CFC9] bg-white text-[#1F1F1F]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-[12px] text-[#595959]">
                    {lang === 'km' ? product.modelKm : product.modelEn}
                  </p>
                </div>

                {/* Interactive Weight & Height Size Helper Chart */}
                <SizeHelper lang={lang} onApplySize={(sz) => setSelectedSize(sz)} />

                {/* Fabric & Care Details */}
                <div className="rounded-xl border border-[#ECE8E3] bg-white p-3.5 text-[13px] leading-relaxed text-[#4A4744]">
                  <p className="flex items-center gap-1.5 font-bold text-[#1F1F1F]">
                    <ShieldCheck className="h-4 w-4 text-[#067647]" aria-hidden="true" />
                    {t.fabricTitle}
                  </p>
                  <p className="mt-1.5">{lang === 'km' ? product.fabricKm : product.fabricEn}</p>
                  <p className="mt-1 text-[12px] text-[#595959]">
                    {lang === 'km' ? product.careKm : product.careEn}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Dual Action Footer Bar */}
        <div className="shrink-0 border-t border-[#E5E3E0] bg-white px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] md:px-6">
          <div className="grid grid-cols-12 gap-2">
            <button
              type="button"
              onClick={() => onAddToBag(product, selectedSize, selectedColor)}
              aria-label={t.addToBag}
              className="btn-press col-span-2 flex h-12 items-center justify-center rounded-full border border-[#D4CFC9] bg-[#FAFAFA] text-[#1F1F1F] sm:col-span-2"
            >
              <ShoppingBag className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => onBuyNow(product, selectedSize, selectedColor)}
              className="btn-press btn-hover-ink col-span-5 flex h-12 items-center justify-center rounded-full bg-[#1F1F1F] px-3 text-[13px] font-bold text-white sm:text-[14px]"
            >
              {t.buyNow}
            </button>
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press col-span-5 flex h-12 items-center justify-center gap-1.5 rounded-full bg-[#126A9E] px-3 text-[12px] font-bold text-white transition-colors hover:bg-[#0E557F] sm:text-[14px]"
            >
              <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.askTelegram}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
