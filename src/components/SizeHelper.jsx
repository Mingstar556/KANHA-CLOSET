import { useState } from 'react';
import { Ruler, Check } from 'lucide-react';
import { HEIGHT_BANDS, SIZE_MATRIX, WEIGHT_BANDS, recommendSize } from '../lib/sizeChart';
import { UI } from '../data/translations';

export default function SizeHelper({ lang, onApplySize }) {
  const t = UI[lang];
  const [weight, setWeight] = useState(52);
  const [height, setHeight] = useState(160);

  const match = recommendSize(weight, height);

  return (
    <div className="rounded-2xl border border-[#E3CDD0] bg-[#FBF2F3]/80 p-3.5 sm:p-4">
      <div className="flex items-start gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#8C3F48] shadow-sm">
          <Ruler className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-[14px] font-bold text-[#1F1F1F] sm:text-[15px]">
            {t.sizeHelperTitle}
          </h3>
          <p className="mt-0.5 text-[12px] leading-relaxed text-[#4A4744]">
            {t.sizeHelperAsk}
          </p>
        </div>
      </div>

      {/* Interactive Sliders */}
      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[13px] font-semibold text-[#1F1F1F]">
            <span>{t.weightLabel}</span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[13px] font-bold text-[#8C3F48] tabular-nums">
              {weight} kg
            </span>
          </div>
          <input
            type="range"
            min="38"
            max="80"
            step="1"
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
            className="kc-slider w-full"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[13px] font-semibold text-[#1F1F1F]">
            <span>{t.heightLabel}</span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[13px] font-bold text-[#8C3F48] tabular-nums">
              {height} cm
            </span>
          </div>
          <input
            type="range"
            min="145"
            max="178"
            step="1"
            value={height}
            onChange={(e) => setHeight(Number(e.target.value))}
            className="kc-slider w-full"
          />
        </label>
      </div>

      {/* Result Banner */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2.5 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1F1F1F] text-[18px] font-bold text-[#E8B4B8]">
            {match.size}
          </span>
          <div className="leading-snug">
            <p className="text-[12px] font-medium text-[#595959]">{t.recommended}</p>
            <p className="text-[12px] font-semibold text-[#1F1F1F] tabular-nums">
              {t.chestLabel}: {match.bust} · {t.waistLabel}: {match.waist}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onApplySize(match.size)}
          className="btn-press flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1F1F1F] px-3.5 text-[12px] font-semibold text-white"
        >
          <Check className="h-3.5 w-3.5 text-[#E8B4B8]" aria-hidden="true" />
          <span>{lang === 'km' ? `រើស ${match.size}` : `Select ${match.size}`}</span>
        </button>
      </div>

      {/* Visual Weight × Height Matrix Chart */}
      <div className="mt-3.5 overflow-x-auto">
        <table className="w-full min-w-[270px] border-separate border-spacing-1 text-center text-[11px] tabular-nums">
          <thead>
            <tr>
              <th className="py-1 text-left font-semibold text-[#595959]">kg \ cm</th>
              {HEIGHT_BANDS.map((hb) => (
                <th key={hb.id} className="py-1 font-semibold text-[#595959]">
                  {hb.label.replace(' cm', '')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {WEIGHT_BANDS.map((wb, wi) => (
              <tr key={wb.id}>
                <th className="py-1 pr-1 text-left font-semibold text-[#4A4744] whitespace-nowrap">
                  {wb.label.replace(' kg', '')}
                </th>
                {HEIGHT_BANDS.map((hb, hi) => {
                  const isActive = match.weightIndex === wi && match.heightIndex === hi;
                  const cellSize = SIZE_MATRIX[wi][hi];
                  return (
                    <td
                      key={hb.id}
                      className={`rounded-lg py-1.5 font-bold transition-colors ${
                        isActive
                          ? 'bg-[#1F1F1F] text-[#E8B4B8] ring-2 ring-[#8C3F48]'
                          : 'bg-white/85 text-[#4A4744]'
                      }`}
                    >
                      {cellSize}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
