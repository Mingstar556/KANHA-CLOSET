import { Home, Grid2x2, PlaySquare, ShoppingBag, Send } from 'lucide-react';
import { STORE } from '../data/catalog';
import { UI } from '../data/translations';

export default function MobileBottomNav({ lang, bagCount, onOpenBag }) {
  const t = UI[lang];

  return (
    <nav
      aria-label="Mobile navigation"
      className="glass-bottom-bar fixed inset-x-0 bottom-0 z-30 border-t border-[#E5E3E0] pb-safe md:hidden"
    >
      <div className="grid h-[64px] grid-cols-5 items-center px-1">
        <a
          href="#top"
          className="btn-press no-select-control flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[#1F1F1F]"
        >
          <Home className="h-5 w-5" />
          <span className="text-[10px] font-semibold">{t.navHome}</span>
        </a>
        <a
          href="#catalog"
          className="btn-press no-select-control flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[#4A4744]"
        >
          <Grid2x2 className="h-5 w-5" />
          <span className="text-[10px] font-medium">{t.navShop}</span>
        </a>
        <a
          href="#reels"
          className="btn-press no-select-control flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[#4A4744]"
        >
          <PlaySquare className="h-5 w-5" />
          <span className="text-[10px] font-medium">{t.navReels}</span>
        </a>
        <button
          type="button"
          onClick={onOpenBag}
          className="btn-press no-select-control relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[#1F1F1F]"
        >
          <span className="relative">
            <ShoppingBag className="h-5 w-5" />
            {bagCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D92D20] px-1 text-[10px] font-bold text-white tabular-nums">
                {bagCount}
              </span>
            )}
          </span>
          <span className="text-[10px] font-semibold">{t.navBag}</span>
        </button>
        <a
          href={`https://t.me/${STORE.telegramHandle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-press no-select-control flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[#126A9E]"
        >
          <Send className="h-5 w-5" />
          <span className="text-[10px] font-semibold">Telegram</span>
        </a>
      </div>
    </nav>
  );
}
