import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SlidersHorizontal, Check, Sparkles, ChevronDown } from 'lucide-react';
import { PRODUCTS, CATEGORIES } from './data/catalog';
import { UI } from './data/translations';
import LogoLoader from './components/LogoLoader';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import FlashSaleBar from './components/FlashSaleBar';
import CategoryStories from './components/CategoryStories';
import ProductCard from './components/ProductCard';
import { ProductGridSkeleton } from './components/Skeletons';
import ReelsSection from './components/ReelsSection';
import SizeHelper from './components/SizeHelper';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import MobileBottomNav from './components/MobileBottomNav';
import Footer from './components/Footer';

gsap.registerPlugin(ScrollTrigger);

function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const pageRef = useRef(null);
  const filterTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const [showLoader, setShowLoader] = useState(true);
  const [lang, setLang] = useState(() => loadStorage('kanha_lang', 'km'));
  const [currency, setCurrency] = useState(() => loadStorage('kanha_currency', 'USD'));
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [gridLoading, setGridLoading] = useState(true);
  const [wishlist, setWishlist] = useState(() => loadStorage('kanha_wishlist', []));
  const [cart, setCart] = useState(() => loadStorage('kanha_cart', []));
  const [activeProduct, setActiveProduct] = useState(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [addedId, setAddedId] = useState(null);
  const [toast, setToast] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [bagBump, setBagBump] = useState(false);
  const [homeHelperSize, setHomeHelperSize] = useState('M');

  const t = UI[lang];

  // Persist user prefs
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('kanha_lang', JSON.stringify(lang));
    } catch {}
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem('kanha_currency', JSON.stringify(currency));
    } catch {}
  }, [currency]);

  useEffect(() => {
    try {
      localStorage.setItem('kanha_wishlist', JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('kanha_cart', JSON.stringify(cart));
    } catch {}
  }, [cart]);

  // Initial skeleton shimmer resolves smoothly after opening logo reveal
  useEffect(() => {
    const id = setTimeout(() => setGridLoading(false), 1650);
    return () => clearTimeout(id);
  }, []);

  // Scroll header elevation
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Deep link #product=slug
  useEffect(() => {
    const syncFromHash = () => {
      const m = window.location.hash.match(/product=([a-z0-9-]+)/i);
      if (m) {
        const found = PRODUCTS.find((p) => p.slug === m[1]);
        if (found) setActiveProduct(found);
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  // Lock body scroll whenever a sheet/drawer/modal is open
  useEffect(() => {
    const locked = Boolean(bagOpen || checkoutOpen || activeProduct);
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [bagOpen, checkoutOpen, activeProduct]);

  // Keep #product=slug synced on close
  const openProduct = useCallback((product) => {
    setActiveProduct(product);
    try {
      window.history.replaceState(null, '', `#product=${product.slug}`);
    } catch {}
  }, []);

  const closeProduct = useCallback(() => {
    setActiveProduct(null);
    if (window.location.hash.startsWith('#product=')) {
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch {}
    }
  }, []);

  // Close overlays with Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (checkoutOpen) setCheckoutOpen(false);
      else if (bagOpen) setBagOpen(false);
      else if (activeProduct) closeProduct();
      else if (searchOpen) setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [checkoutOpen, bagOpen, activeProduct, searchOpen, closeProduct]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  }, []);

  // Filtered + Sorted catalog
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      const catOk =
        activeCategory === 'all' ||
        (activeCategory === 'sale' ? Boolean(p.compareAtUsd) : p.category === activeCategory);
      const qOk =
        !q ||
        p.nameEn.toLowerCase().includes(q) ||
        p.nameKm.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.originEn.toLowerCase().includes(q);
      return catOk && qOk;
    });

    if (sortBy === 'low') list = [...list].sort((a, b) => a.priceUsd - b.priceUsd);
    else if (sortBy === 'high') list = [...list].sort((a, b) => b.priceUsd - a.priceUsd);
    else if (sortBy === 'sale')
      list = [...list].sort((a, b) => (b.compareAtUsd ? 1 : 0) - (a.compareAtUsd ? 1 : 0));

    return list;
  }, [activeCategory, searchQuery, sortBy]);

  // Trigger brief skeleton shimmer on category/sort change (cancels stale timers)
  const handleSelectCategory = (catId) => {
    setActiveCategory(catId);
    setGridLoading(true);
    if (filterTimerRef.current) clearTimeout(filterTimerRef.current);
    filterTimerRef.current = setTimeout(() => setGridLoading(false), 260);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSortChange = (nextSort) => {
    setSortBy(nextSort);
    setGridLoading(true);
    if (filterTimerRef.current) clearTimeout(filterTimerRef.current);
    filterTimerRef.current = setTimeout(() => setGridLoading(false), 220);
  };

  const handleToggleWish = (id) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addItemToCart = (product, size = 'M', color = product.colors[0]) => {
    const key = `${product.id}-${size}-${color.hex}`;
    setCart((prev) => {
      const existing = prev.find((it) => it.key === key);
      if (existing) {
        return prev.map((it) => (it.key === key ? { ...it, qty: it.qty + 1 } : it));
      }
      return [
        ...prev,
        {
          key,
          id: product.id,
          nameEn: product.nameEn,
          nameKm: product.nameKm,
          priceUsd: product.priceUsd,
          image: product.image,
          size,
          colorNameEn: color.nameEn,
          colorNameKm: color.nameKm,
          qty: 1,
        },
      ];
    });
    setAddedId(product.id);
    setBagBump(true);
    setTimeout(() => setAddedId((cur) => (cur === product.id ? null : cur)), 1100);
    setTimeout(() => setBagBump(false), 360);
    showToast(
      lang === 'km'
        ? `បានដាក់ «${product.nameKm}» (${size}) ក្នុងកន្ត្រក`
        : `Added ${product.nameEn} (${size}) to bag`
    );
  };

  const handleBuyNow = (product, size, color) => {
    addItemToCart(product, size, color);
    closeProduct();
    setBagOpen(false);
    setCheckoutOpen(true);
  };

  const handleUpdateQty = (key, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((it) => it.key !== key));
    } else {
      setCart((prev) => prev.map((it) => (it.key === key ? { ...it, qty: nextQty } : it)));
    }
  };

  const handleRemove = (key) => {
    setCart((prev) => prev.filter((it) => it.key !== key));
  };

  const handleOrderComplete = () => {
    setCart([]);
  };

  const bagCount = cart.reduce((sum, it) => sum + it.qty, 0);

  // Scoped GSAP + ScrollTrigger Motion Choreography
  useGSAP(
    () => {
      if (showLoader) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Hero entrance stagger
        gsap.from('.hero-stagger', {
          y: 22,
          opacity: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
        });

        // Story circles crisp entrance
        gsap.from('.story-item', {
          y: 16,
          scale: 0.92,
          opacity: 0,
          duration: 0.48,
          stagger: 0.055,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: '.story-row',
            start: 'top 92%',
            once: true,
          },
        });

        // Generic reveal-up sections
        gsap.utils.toArray('.reveal-up').forEach((el) => {
          gsap.from(el, {
            y: 22,
            opacity: 0,
            duration: 0.58,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              once: true,
            },
          });
        });

        // Reels stagger reveal
        gsap.from('.reel-card', {
          y: 28,
          scale: 0.96,
          opacity: 0,
          duration: 0.58,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: '#reels',
            start: 'top 86%',
            once: true,
          },
        });

        // Ensure accurate positions after webfont layout settles
        document.fonts?.ready?.then(() => ScrollTrigger.refresh());
      });

      // Desktop-only Hero depth parallax
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.to('.hero-bg-layer', {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: '#top',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
        gsap.to('.hero-watermark', {
          y: -48,
          rotation: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: '#top',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: pageRef, dependencies: [showLoader] }
  );

  // Batch reveal product cards & refresh ScrollTrigger after DOM commits
  useGSAP(
    () => {
      if (showLoader || gridLoading) return;
      const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (document.querySelectorAll('.product-card').length > 0) {
          gsap.from('.product-card', {
            y: 18,
            opacity: 0,
            duration: 0.42,
            stagger: { amount: 0.24, from: 'start' },
            ease: 'power2.out',
            clearProps: 'opacity,transform',
          });
        }
      });
      return () => {
        cancelAnimationFrame(raf);
        mm.revert();
      };
    },
    { scope: pageRef, dependencies: [showLoader, gridLoading, activeCategory, sortBy] }
  );

  const activeCategoryLabel = useMemo(() => {
    const found = CATEGORIES.find((c) => c.id === activeCategory);
    if (!found) return t.catalogTitle;
    return activeCategory === 'all' ? t.catalogTitle : lang === 'km' ? found.labelKm : found.labelEn;
  }, [activeCategory, lang, t.catalogTitle]);

  return (
    <div ref={pageRef} className="min-h-dvh bg-[#FAFAFA] text-[#1F1F1F]">
      {/* Opening Brand Logo Bloom Loader */}
      {showLoader && <LogoLoader onDone={() => setShowLoader(false)} />}

      <Header
        lang={lang}
        setLang={setLang}
        currency={currency}
        setCurrency={setCurrency}
        bagCount={bagCount}
        onOpenBag={() => setBagOpen(true)}
        searchOpen={searchOpen}
        setSearchOpen={setSearchOpen}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        scrolled={scrolled}
        bagBump={bagBump}
      />

      <main id="main-content">
        <HeroSection
          lang={lang}
          currency={currency}
          onShopClick={() =>
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
          }
          onReelsClick={() =>
            document.getElementById('reels')?.scrollIntoView({ behavior: 'smooth' })
          }
        />

        <FlashSaleBar
          lang={lang}
          onShopFlash={() => handleSelectCategory('sale')}
        />

        <CategoryStories
          lang={lang}
          activeCategory={activeCategory}
          onSelect={handleSelectCategory}
        />

        {/* Subtle Editorial Marquee Ribbon */}
        <div className="marquee-wrap mt-4 overflow-hidden border-y border-[#E8E2DC] bg-white py-2.5">
          <div className="marquee-track flex items-center gap-8 text-[12px] font-semibold tracking-[0.12em] text-[#595959] uppercase">
            {Array.from({ length: 2 }).map((_, loopIdx) => (
              <div key={loopIdx} className="flex items-center gap-8 pr-8" aria-hidden={loopIdx === 1}>
                <span>{lang === 'km' ? '🇰🇷 ម៉ូតនាំចូលពីកូរ៉េ' : '🇰🇷 Korean Styles'}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#E8B4B8]" />
                <span>{lang === 'km' ? '🇹🇭 ម៉ូតបាងកកថ្មីៗ' : '🇹🇭 Bangkok Drops'}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#E8B4B8]" />
                <span>ABA PayWay · KHQR</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#E8B4B8]" />
                <span>{lang === 'km' ? 'ផ្ញើខេត្ត VET & J&T' : 'Virak Buntham & J&T Express'}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#E8B4B8]" />
                <span>{lang === 'km' ? 'ដឹកភ្នំពេញឥតគិតថ្លៃ ≥ $30' : 'Free PP Delivery ≥ $30'}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#E8B4B8]" />
              </div>
            ))}
          </div>
        </div>

        {/* Product Catalog Grid — STRICT 2x2 on Mobile */}
        <section
          id="catalog"
          className="scroll-mt-safe mx-auto max-w-[1280px] px-3 pt-8 sm:px-6 sm:pt-12 lg:px-8"
          aria-label={t.catalogTitle}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-6">
            <div>
              <h2 className="text-[20px] font-bold leading-snug text-[#1F1F1F] sm:text-[26px]">
                {activeCategoryLabel}
              </h2>
              <p className="text-[13px] font-medium text-[#595959] tabular-nums">
                {t.itemsCount(filteredProducts.length)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#595959]" aria-hidden="true" />
              <label htmlFor="sort-select" className="sr-only">
                {t.sortLabel}
              </label>
              <div className="relative">
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="h-10 appearance-none rounded-full border border-[#8A8A8A] bg-white pr-9 pl-4 text-[#1F1F1F] focus:border-[#1F1F1F] focus:outline-none sm:text-[13px]"
                >
                  <option value="featured">{t.sortFeatured}</option>
                  <option value="low">{t.sortLow}</option>
                  <option value="high">{t.sortHigh}</option>
                  <option value="sale">{t.sortSale}</option>
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#4A4744]"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {gridLoading ? (
            <ProductGridSkeleton count={8} />
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#ECE8E3] bg-white py-16 text-center">
              <p className="text-[16px] font-semibold text-[#1F1F1F]">{t.noResults}</p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="btn-press mt-4 min-h-[44px] rounded-full bg-[#1F1F1F] px-6 text-[14px] font-semibold text-white"
              >
                {t.clearFilter}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 md:gap-4 lg:grid-cols-4 lg:gap-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  lang={lang}
                  currency={currency}
                  isWished={wishlist.includes(product.id)}
                  justAdded={addedId === product.id}
                  onToggleWish={handleToggleWish}
                  onOpenDetail={openProduct}
                  onQuickAdd={(p) => addItemToCart(p, homeHelperSize, p.colors[0])}
                />
              ))}
            </div>
          )}
        </section>

        {/* Shop the Look Vertical Video Reels */}
        <ReelsSection
          lang={lang}
          currency={currency}
          products={PRODUCTS}
          onQuickAdd={(p) => addItemToCart(p, homeHelperSize, p.colors[0])}
          onOpenDetail={openProduct}
        />

        {/* Standalone Interactive Weight & Height Size Helper Showcase */}
        <section
          id="size-guide"
          className="scroll-mt-safe mx-auto max-w-[1280px] px-3 pt-10 sm:px-6 sm:pt-14 lg:px-8"
          aria-label={t.sizeHelperTitle}
        >
          <div className="reveal-up grid grid-cols-1 items-center gap-6 rounded-3xl border border-[#ECE8E3] bg-white p-4 sm:p-6 lg:grid-cols-12 lg:gap-8 lg:p-8">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF2F3] px-3 py-1 text-[11px] font-bold text-[#8C3F48]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'km' ? 'មិនបាច់ស្មាន size ទៀតទេ' : 'Built for Cambodian Shoppers'}
              </span>
              <h2 className="mt-3 text-[22px] font-bold leading-snug text-[#1F1F1F] sm:text-[28px]">
                {lang === 'km'
                  ? '«ខ្ញុំ 52kg ពាក់ size អី?» ដឹងចម្លើយភ្លាមៗ'
                  : 'Know your exact size before you order.'}
              </h2>
              <p className="mt-2.5 text-[14px] leading-relaxed text-[#4A4744] sm:text-[15px]">
                {lang === 'km'
                  ? 'ជ្រើសរើសទម្ងន់ និងកម្ពស់របស់អ្នក ដើម្បីឱ្យប្រព័ន្ធណែនាំទំហំដែលសមនឹងរាងអ្នកបំផុត។ រាល់ពេលចុចដាក់កន្ត្រក វានឹងជ្រើស size នេះជូនដោយស្វ័យប្រវត្តិ។'
                  : 'Every Cambodian boutique gets asked “I’m 52kg, what size?” Slide your weight and height to lock in your default fit across every quick-add button on the site.'}
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#E3CDD0] bg-[#FBF2F3] px-4 py-2 text-[13px] font-bold text-[#1F1F1F]">
                <Check className="h-4 w-4 text-[#067647]" aria-hidden="true" />
                <span>
                  {lang === 'km'
                    ? `ទំហំលំនាំដើមរបស់អ្នក: ${homeHelperSize}`
                    : `Your default quick-add size: ${homeHelperSize}`}
                </span>
              </div>
            </div>
            <div className="lg:col-span-7">
              <SizeHelper
                lang={lang}
                onApplySize={(sz) => {
                  setHomeHelperSize(sz);
                  showToast(
                    lang === 'km'
                      ? `បានកំណត់ size ${sz} ជាលំនាំដើម`
                      : `Default quick-add size set to ${sz}`
                  );
                }}
              />
            </div>
          </div>
        </section>

        <Footer
          lang={lang}
          currency={currency}
          onToggleLang={() => setLang((l) => (l === 'km' ? 'en' : 'km'))}
          onToggleCurrency={() => setCurrency((c) => (c === 'USD' ? 'KHR' : 'USD'))}
        />
      </main>

      {/* Mobile App-Like Bottom Nav */}
      <MobileBottomNav lang={lang} bagCount={bagCount} onOpenBag={() => setBagOpen(true)} />

      {/* Product Detail Modal / Bottom Sheet */}
      {activeProduct && (
        <ProductModal
          product={activeProduct}
          lang={lang}
          currency={currency}
          defaultSize={homeHelperSize}
          onClose={closeProduct}
          onAddToBag={addItemToCart}
          onBuyNow={handleBuyNow}
        />
      )}

      {/* Shopping Bag Drawer */}
      {bagOpen && (
        <CartDrawer
          lang={lang}
          currency={currency}
          items={cart}
          onClose={() => setBagOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemove}
          onCheckout={() => {
            setBagOpen(false);
            setCheckoutOpen(true);
          }}
        />
      )}

      {/* No-Account Guest Checkout + ABA KHQR Mockup */}
      {checkoutOpen && (
        <CheckoutModal
          lang={lang}
          currency={currency}
          items={cart}
          onClose={() => setCheckoutOpen(false)}
          onOrderComplete={handleOrderComplete}
        />
      )}

      {/* Non-blocking Confirmation Toast (hidden while modals/drawers/search are open) */}
      {toast && !bagOpen && !checkoutOpen && !activeProduct && !searchOpen && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed top-[calc(var(--announce-h)+var(--header-h)+env(safe-area-inset-top,0px)+12px)] left-1/2 z-[110] max-w-[92vw] -translate-x-1/2 truncate rounded-full bg-[#1F1F1F] px-4 py-2 text-[13px] font-semibold text-[#FAFAFA] shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
