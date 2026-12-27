import { ShoppingBag, Search, X, Truck } from 'lucide-react';
import { UI } from '../data/translations';

export default function Header({
  lang,
  setLang,
  currency,
  setCurrency,
  bagCount,
  onOpenBag,
  searchOpen,
  setSearchOpen,
  searchQuery,
  setSearchQuery,
  scrolled,
  bagBump,
}) {
  const t = UI[lang];

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top Announcement Bar (paints safe-area notch charcoal cleanly) */}
      <div className="bg-[#1F1F1F] pt-safe text-[#FAFAFA]">
        <div className="mx-auto flex min-h-[34px] max-w-[1280px] items-center justify-center gap-2 px-3 py-1.5 text-center text-[11px] font-medium leading-[1.45] sm:text-[12px]">
          <Truck className="h-3.5 w-3.5 shrink-0 text-[#E8B4B8]" aria-hidden="true" />
          <span>{t.announcement}</span>
        </div>
      </div>

      {/* Main Translucent Nav */}
      <div
        className={`glass-header border-b transition-colors duration-200 ${
          scrolled ? 'border-[#E5E3E0] shadow-[0_6px_24px_-16px_rgba(31,31,31,0.18)]' : 'border-transparent'
        }`}
      >
        <div className="mx-auto flex h-[58px] max-w-[1280px] items-center justify-between gap-1.5 px-2.5 sm:h-[64px] sm:gap-2 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <a
            href="#top"
            className="flex min-h-[44px] min-w-0 shrink-0 items-center gap-2 focus-visible:rounded-xl"
            aria-label="KANHA Closet Home"
          >
            <img
              src="/brand/kanha-mark.webp"
              alt=""
              width="38"
              height="38"
              className="h-9 w-9 shrink-0 object-contain"
            />
            <div className="hidden flex-col gap-0.5 leading-[1.35] min-[430px]:flex">
              <span className="text-[14px] font-bold text-[#1F1F1F] whitespace-nowrap sm:text-[16px]">
                កញ្ញា ក្លូសិត
              </span>
              <span className="text-[9px] font-medium leading-none tracking-[0.2em] text-[#595959] uppercase sm:text-[10px]">
                KANHA CLOSET
              </span>
            </div>
          </a>

          {/* Desktop Quick Anchor Nav */}
          <nav className="hidden items-center gap-6 text-[14px] font-medium text-[#4A4744] lg:flex" aria-label="Primary">
            <a href="#categories" className="transition-colors hover:text-[#1F1F1F]">
              {t.categoriesTitle}
            </a>
            <a href="#catalog" className="transition-colors hover:text-[#1F1F1F]">
              {t.catalogTitle}
            </a>
            <a href="#reels" className="transition-colors hover:text-[#1F1F1F]">
              {t.reelsEyebrow}
            </a>
            <a href="#flash-sale" className="font-semibold text-[#B42318] transition-colors hover:text-[#D92D20]">
              {lang === 'km' ? 'ហ្វ្លាសសែល' : 'Flash Sale'}
            </a>
          </nav>

          {/* Compact Utility Controls */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {/* Search Toggle */}
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={searchOpen ? 'Close search' : 'Search products'}
              aria-expanded={searchOpen}
              className="btn-press flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5E3E0] bg-white text-[#1F1F1F]"
            >
              {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
            </button>

            {/* Language Toggle KH / EN */}
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'km' ? 'en' : 'km'))}
              aria-label={lang === 'km' ? 'Switch language to English' : 'ប្តូរភាសាទៅខ្មែរ'}
              className="btn-press flex h-10 shrink-0 items-center rounded-full border border-[#E5E3E0] bg-white px-2.5 text-[11px] font-semibold text-[#1F1F1F] tabular-nums sm:px-3 sm:text-[12px]"
            >
              <span className={lang === 'km' ? 'text-[#8C3F48]' : 'text-[#595959]'}>KH</span>
              <span className="mx-0.5 text-[#C6C1BC] sm:mx-1">/</span>
              <span className={lang === 'en' ? 'text-[#8C3F48]' : 'text-[#595959]'}>EN</span>
            </button>

            {/* Currency Toggle $ / ៛ */}
            <button
              type="button"
              onClick={() => setCurrency((c) => (c === 'USD' ? 'KHR' : 'USD'))}
              aria-label={currency === 'USD' ? 'Switch currency to KHR Riel' : 'Switch currency to USD Dollar'}
              className="btn-press flex h-10 min-w-[44px] shrink-0 items-center justify-center rounded-full border border-[#E5E3E0] bg-white px-2.5 text-[11px] font-bold text-[#1F1F1F] tabular-nums sm:px-3 sm:text-[12px]"
            >
              <span className="min-[390px]:hidden">{currency === 'USD' ? '$' : '៛'}</span>
              <span className="hidden min-[390px]:inline">{currency === 'USD' ? '$ USD' : '៛ KHR'}</span>
            </button>

            {/* Bag Button */}
            <button
              type="button"
              onClick={onOpenBag}
              aria-label={`${t.bag} (${bagCount})`}
              className="btn-press btn-hover-ink relative flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#1F1F1F] px-2.5 text-[13px] font-semibold text-[#FAFAFA] sm:px-4"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{t.bag}</span>
              <span
                className={`flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#E8B4B8] px-1 text-[11px] font-bold text-[#1F1F1F] tabular-nums transition-transform duration-300 ${
                  bagBump ? 'scale-125' : 'scale-100'
                }`}
              >
                {bagCount}
              </span>
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              document.activeElement?.blur?.();
            }}
            className="border-t border-[#E5E3E0] bg-[#FAFAFA]/98 px-3 py-2.5 sm:px-6 lg:px-8"
          >
            <div className="relative mx-auto max-w-[1280px]">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#595959]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                enterKeyHint="search"
                autoFocus
                className="h-11 w-full rounded-full border border-[#8A8A8A] bg-white pr-11 pl-10 text-[#1F1F1F] placeholder:text-[#666666] focus:border-[#1F1F1F] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#595959]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </header>
  );
}
