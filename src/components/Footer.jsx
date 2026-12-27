import { MapPin, Clock, Send, Truck, RefreshCw, MessageCircle, PackageCheck } from 'lucide-react';
import { STORE } from '../data/catalog';
import { UI } from '../data/translations';

const PERK_ICONS = [Truck, PackageCheck, RefreshCw, MessageCircle];

export default function Footer({ lang, currency, onToggleLang, onToggleCurrency }) {
  const t = UI[lang];

  return (
    <>
      {/* 4 Shop Perks Strip */}
      <section className="mx-auto max-w-[1280px] px-3 py-10 sm:px-6 sm:py-14 lg:px-8" aria-label="Store benefits">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {t.perks.map((perk, idx) => {
            const Icon = PERK_ICONS[idx] || Truck;
            return (
              <div
                key={perk.title}
                className="reveal-up flex flex-col gap-2.5 rounded-2xl border border-[#ECE8E3] bg-white p-4 sm:p-5"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBF2F3] text-[#8C3F48]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-[14px] font-bold leading-snug text-[#1F1F1F] sm:text-[15px]">
                  {perk.title}
                </h3>
                <p className="text-[12px] leading-relaxed text-[#595959] sm:text-[13px]">
                  {perk.sub}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Dark Footer */}
      <footer className="bg-[#1F1F1F] text-[#FAFAFA]">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-12 lg:px-8">
          <div className="md:col-span-5">
            <img
              src="/brand/kanha-logo-light.webp"
              alt="កញ្ញា ក្លូសិត KANHA Closet"
              width="176"
              height="200"
              className="h-24 w-auto object-contain"
            />
            <p className="mt-4 max-w-[36ch] text-[14px] leading-relaxed text-[#D4D0CB]">
              {t.footerTagline}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onToggleLang}
                className="btn-press min-h-[40px] rounded-full border border-white/20 px-4 text-[12px] font-semibold text-[#FAFAFA] hover:bg-white/10"
              >
                {lang === 'km' ? 'Switch to English' : 'ប្តូរទៅភាសាខ្មែរ'}
              </button>
              <button
                type="button"
                onClick={onToggleCurrency}
                className="btn-press min-h-[40px] rounded-full border border-white/20 px-4 text-[12px] font-semibold text-[#FAFAFA] tabular-nums hover:bg-white/10"
              >
                {currency === 'USD' ? '$ USD → ៛ KHR' : '៛ KHR → $ USD'}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 text-[14px] md:col-span-4">
            <h3 className="text-[12px] font-bold tracking-[0.14em] text-[#E8B4B8] uppercase">
              {lang === 'km' ? 'ទំនាក់ទំនង & ទីតាំង' : 'Visit & Contact'}
            </h3>
            <p className="flex items-start gap-2.5 text-[#D4D0CB]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E8B4B8]" aria-hidden="true" />
              <span>{lang === 'km' ? STORE.districtKm : STORE.districtEn}</span>
            </p>
            <p className="flex items-start gap-2.5 text-[#D4D0CB]">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#E8B4B8]" aria-hidden="true" />
              <span>{lang === 'km' ? STORE.hoursKm : STORE.hoursEn}</span>
            </p>
            <a
              href={`https://t.me/${STORE.telegramHandle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex w-fit items-center gap-2 rounded-full bg-[#126A9E] px-4 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-[#0E557F]"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Telegram {STORE.telegramDisplay}</span>
            </a>
          </div>

          <div className="flex flex-col gap-2.5 text-[14px] md:col-span-3">
            <h3 className="text-[12px] font-bold tracking-[0.14em] text-[#E8B4B8] uppercase">
              {lang === 'km' ? 'ការដឹកជញ្ជូន & បង់ប្រាក់' : 'Delivery & Pay'}
            </h3>
            <p className="text-[#D4D0CB]">
              {lang === 'km'
                ? 'ភ្នំពេញ Express: $1.50 (ឥតគិតថ្លៃ ≥ $30)'
                : 'Phnom Penh Express: $1.50 (Free ≥ $30)'}
            </p>
            <p className="text-[#D4D0CB]">
              {lang === 'km'
                ? 'តាមខេត្ត: Virak Buntham / J&T ($2–$2.50)'
                : 'Province: Virak Buntham / J&T ($2–$2.50)'}
            </p>
            <p className="text-[#D4D0CB]">
              {lang === 'km'
                ? 'ABA PayWay / KHQR · បង់ពេលទទួល (COD)'
                : 'ABA PayWay / KHQR · Cash on Delivery'}
            </p>
          </div>
        </div>

        {/* Bottom Copyright & CodeForge Attribution */}
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-4 pt-5 pb-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom,0px)+20px)] text-center text-[12px] text-[#B8B3AD] sm:flex-row sm:px-6 sm:text-left md:pb-5 lg:px-8">
            <p>© {new Date().getFullYear()} {STORE.nameKm} ({STORE.nameEn}).</p>
            <a
              href="https://codeforgestar.site"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-[#E8B4B8] transition-colors hover:text-white"
            >
              <span>{t.demoNotice}</span>
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
