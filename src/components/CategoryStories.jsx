import { CATEGORIES } from '../data/catalog';
import { UI } from '../data/translations';

export default function CategoryStories({ lang, activeCategory, onSelect }) {
  const t = UI[lang];

  return (
    <section
      id="categories"
      className="scroll-mt-safe mx-auto max-w-[1280px] px-3 pt-6 pb-2 sm:px-6 sm:pt-8 lg:px-8"
      aria-label={t.categoriesTitle}
    >
      <div className="mb-3 flex items-center justify-between px-0.5">
        <h2 className="text-[16px] font-bold text-[#1F1F1F] sm:text-[18px]">{t.categoriesTitle}</h2>
        <span className="text-[12px] font-medium text-[#595959]">
          {lang === 'km' ? 'អូសមើល →' : 'Swipe →'}
        </span>
      </div>

      <div className="snap-strip story-row -mx-3 flex gap-3.5 px-3 pb-2 sm:mx-0 sm:gap-5 sm:px-0 md:justify-start lg:gap-7">
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          const isSale = cat.ring === 'sale';
          const label = lang === 'km' ? cat.labelKm : cat.labelEn;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelect(cat.id)}
              aria-pressed={isActive}
              className="story-item btn-press flex shrink-0 snap-start flex-col items-center gap-2 focus-visible:rounded-2xl"
            >
              <span
                className={`relative flex h-[70px] w-[70px] items-center justify-center rounded-full p-[3px] transition-transform duration-200 sm:h-[80px] sm:w-[80px] ${
                  isActive
                    ? 'story-ring-active scale-105 shadow-[0_8px_20px_-8px_rgba(140,63,72,0.55)]'
                    : isSale
                      ? 'bg-[#D92D20]'
                      : 'story-ring'
                }`}
              >
                <span className="h-full w-full overflow-hidden rounded-full bg-[#FAFAFA] p-[2px]">
                  <img
                    src={cat.thumb}
                    alt={label}
                    width="74"
                    height="74"
                    className="h-full w-full rounded-full object-cover object-top"
                  />
                </span>
                {isSale && (
                  <span className="absolute -bottom-1 rounded-full bg-[#D92D20] px-1.5 py-0.5 text-[10px] font-bold text-white ring-2 ring-[#FAFAFA]">
                    {lang === 'km' ? 'បញ្ចុះ' : 'SALE'}
                  </span>
                )}
              </span>
              <span
                className={`max-w-[78px] text-center text-[12px] leading-snug sm:max-w-[88px] sm:text-[13px] ${
                  isActive
                    ? 'font-bold text-[#8C3F48]'
                    : isSale
                      ? 'font-semibold text-[#B42318]'
                      : 'font-medium text-[#1F1F1F]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
