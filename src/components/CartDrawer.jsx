import { X, Minus, Plus, Trash2, Truck, ArrowRight, ShoppingBag } from 'lucide-react';
import { FREE_PP_DELIVERY_THRESHOLD, formatPrice } from '../lib/format';
import { UI } from '../data/translations';

export default function CartDrawer({
  lang,
  currency,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
}) {
  const t = UI[lang];
  const subtotal = items.reduce((sum, it) => sum + it.priceUsd * it.qty, 0);
  const remaining = Math.max(0, FREE_PP_DELIVERY_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_PP_DELIVERY_THRESHOLD) * 100);

  return (
    <div
      className="fixed inset-0 z-[85] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.bagTitle}
    >
      <div
        className="backdrop-in absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <aside className="sheet-in-right relative flex h-[100dvh] w-full max-w-[420px] flex-col bg-[#FAFAFA] shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#E5E3E0] bg-white px-4 py-3.5 pt-safe">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#1F1F1F]" aria-hidden="true" />
            <h2 className="text-[17px] font-bold text-[#1F1F1F]">
              {t.bagTitle} ({items.reduce((s, i) => s + i.qty, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="btn-press flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F3F0] text-[#1F1F1F]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Delivery Progress Bar */}
        <div className="shrink-0 border-b border-[#ECE8E3] bg-[#FBF2F3] px-4 py-3">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#1F1F1F]">
            <Truck
              className={`h-4 w-4 shrink-0 ${remaining === 0 ? 'text-[#067647]' : 'text-[#8C3F48]'}`}
              aria-hidden="true"
            />
            <span>
              {remaining === 0
                ? t.freeShippingUnlocked
                : t.freeShippingAway(formatPrice(remaining, currency))}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                remaining === 0 ? 'bg-[#067647]' : 'bg-[#9E4A53]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items List */}
        <div className="sheet-scroll flex-1 p-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FBF2F3] text-[#8C3F48]">
                <ShoppingBag className="h-7 w-7" />
              </span>
              <p className="mt-4 text-[16px] font-bold text-[#1F1F1F]">{t.bagEmpty}</p>
              <p className="mt-1 max-w-[26ch] text-[13px] text-[#595959]">{t.bagEmptySub}</p>
              <button
                type="button"
                onClick={onClose}
                className="btn-press mt-5 min-h-[44px] rounded-full bg-[#1F1F1F] px-6 text-[14px] font-semibold text-white"
              >
                {t.browseCatalog}
              </button>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {items.map((item) => (
                <li
                  key={item.key}
                  className="flex gap-3 rounded-2xl border border-[#ECE8E3] bg-white p-2.5"
                >
                  <img
                    src={item.image}
                    alt={lang === 'km' ? item.nameKm : item.nameEn}
                    className="h-24 w-20 shrink-0 rounded-xl object-cover object-top"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-[#1F1F1F]">
                        {lang === 'km' ? item.nameKm : item.nameEn}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemove(item.key)}
                        aria-label="Remove item"
                        className="btn-press flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#595959] hover:text-[#B42318]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-[12px] text-[#595959]">
                      {item.size} · {lang === 'km' ? item.colorNameKm : item.colorNameEn}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="inline-flex items-center rounded-full border border-[#E5E3E0] bg-[#FAFAFA]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, item.qty - 1)}
                          aria-label="Decrease quantity"
                          className="btn-press flex h-9 w-9 items-center justify-center text-[#1F1F1F]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[22px] text-center text-[13px] font-bold tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, item.qty + 1)}
                          aria-label="Increase quantity"
                          className="btn-press flex h-9 w-9 items-center justify-center text-[#1F1F1F]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-[15px] font-bold text-[#1F1F1F] tabular-nums">
                        {formatPrice(item.priceUsd * item.qty, currency)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Checkout Summary */}
        {items.length > 0 && (
          <div className="shrink-0 border-t border-[#E5E3E0] bg-white px-4 pt-3.5 pb-[max(16px,env(safe-area-inset-bottom))]">
            <div className="mb-3 flex items-baseline justify-between">
              <span className="text-[14px] font-medium text-[#595959]">{t.subtotal}</span>
              <span className="text-[20px] font-bold text-[#1F1F1F] tabular-nums">
                {formatPrice(subtotal, currency)}
              </span>
            </div>
            <button
              type="button"
              onClick={onCheckout}
              className="btn-press btn-hover-ink flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1F1F1F] text-[15px] font-bold text-white"
            >
              <span>{t.checkoutBtn}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
