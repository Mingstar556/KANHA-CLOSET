import { Heart, Plus, Check } from 'lucide-react';
import { formatPrice, formatDiscountPercent } from '../lib/format';
import { UI } from '../data/translations';

export default function ProductCard({
  product,
  lang,
  currency,
  isWished,
  justAdded,
  onToggleWish,
  onOpenDetail,
  onQuickAdd,
}) {
  const t = UI[lang];
  const discount = formatDiscountPercent(product.priceUsd, product.compareAtUsd);
  const isUrgent = product.stockLeft <= 4;
  const title = lang === 'km' ? product.nameKm : product.nameEn;
  const badge = lang === 'km' ? product.badgeKm : product.badgeEn;

  return (
    <article className="product-card card-lift group flex flex-col overflow-hidden rounded-2xl border border-[#ECE8E3] bg-white">
      {/* Image Frame — Strict 3:4 Portrait */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F2EFEC]">
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="block h-full w-full text-left focus-visible:outline-offset-[-2px]"
          aria-label={title}
        >
          <img
            src={product.image}
            alt={title}
            width="864"
            height="1152"
            loading="lazy"
            className="img-zoom h-full w-full object-cover object-top"
          />
        </button>

        {/* Top-left Status Badge */}
        <div className="pointer-events-none absolute top-2 left-2 flex flex-col gap-1 sm:top-2.5 sm:left-2.5">
          {discount > 0 ? (
            <span className="inline-flex w-fit items-center rounded-full bg-[#D92D20] px-2 py-0.5 text-[11px] font-bold text-white tabular-nums shadow-sm">
              -{discount}%
            </span>
          ) : (
            <span className="inline-flex w-fit items-center rounded-full bg-[#F3DCDE] px-2 py-0.5 text-[11px] font-semibold text-[#1F1F1F]">
              {badge}
            </span>
          )}
        </div>

        {/* Wishlist Heart — 44px Hit Box */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWish(product.id);
          }}
          aria-label={isWished ? `Remove ${title} from saved` : `Save ${title}`}
          aria-pressed={isWished}
          className="btn-press absolute top-0.5 right-0.5 flex h-11 w-11 items-center justify-center rounded-full"
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-full shadow-sm backdrop-blur-sm transition-colors ${
              isWished ? 'bg-[#D92D20] text-white' : 'bg-white/90 text-[#1F1F1F]'
            }`}
          >
            <Heart className={`h-4 w-4 ${isWished ? 'fill-white' : ''}`} />
          </span>
        </button>

        {/* Low-stock urgent chip on photo bottom edge */}
        {isUrgent && (
          <div className="pointer-events-none absolute bottom-1.5 left-1.5 right-1.5 sm:bottom-2 sm:left-2 sm:right-2">
            <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-[#FEF3F2]/95 px-2 py-0.5 text-[10px] font-bold text-[#B42318] shadow-sm backdrop-blur-sm min-[380px]:gap-1.5 min-[380px]:px-2.5 min-[380px]:text-[11px]">
              <span className="urgent-dot h-1.5 w-1.5 shrink-0 rounded-full bg-[#D92D20]" aria-hidden="true" />
              <span className="truncate">{t.stockUrgent(product.stockLeft)}</span>
            </span>
          </div>
        )}
      </div>

      {/* Card Body — Tight & Crisp for Mobile 2x2 */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-3.5">
        {/* Swatch Preview Dots */}
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1" aria-hidden="true">
            {product.colors.map((c) => (
              <span
                key={c.hex}
                className="h-3 w-3 rounded-full border border-[#1F1F1F]/15"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
          <span className="truncate text-[10px] font-medium text-[#595959] sm:text-[11px]">
            {lang === 'km' ? product.originKm : product.originEn}
          </span>
        </div>

        {/* Title (2-line clamp w/ generous Khmer leading so subscripts never clip) */}
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="line-clamp-2 min-h-[3em] text-left text-[13px] font-semibold leading-[1.48] text-[#1F1F1F] sm:text-[14px]"
        >
          {title}
        </button>

        {/* Price + Quick Add Row */}
        <div className="mt-auto flex items-center justify-between gap-1.5 pt-2.5">
          <div className="flex flex-col leading-snug">
            <span className="text-[15px] font-bold text-[#1F1F1F] tabular-nums sm:text-[16px]">
              {formatPrice(product.priceUsd, currency)}
            </span>
            {product.compareAtUsd ? (
              <span className="text-[11px] font-medium text-[#666666] line-through tabular-nums">
                {formatPrice(product.compareAtUsd, currency)}
              </span>
            ) : (
              <span className="text-[11px] font-medium text-[#595959] tabular-nums">
                {t.inStock(product.stockLeft)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onQuickAdd(product)}
            aria-label={`${t.addToBag} ${title}`}
            className={`btn-press flex h-10 shrink-0 items-center justify-center gap-1 rounded-full px-3 text-[12px] font-semibold transition-colors ${
              justAdded
                ? 'bg-[#067647] text-white'
                : 'bg-[#FBF2F3] text-[#1F1F1F] border border-[#E8B4B8]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden min-[380px]:inline">{t.added}</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5 text-[#8C3F48]" aria-hidden="true" />
                <span className="hidden min-[380px]:inline">{lang === 'km' ? 'កន្ត្រក' : 'Add'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
