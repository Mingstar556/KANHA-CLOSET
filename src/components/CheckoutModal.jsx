import { useEffect, useState } from 'react';
import { X, QrCode, Banknote, Send, CheckCircle2, ShieldAlert } from 'lucide-react';
import { PHNOM_PENH_KHANS, PROVINCES, PROVINCE_CARRIERS, STORE } from '../data/catalog';
import {
  FREE_PP_DELIVERY_THRESHOLD,
  PP_DELIVERY_FEE,
  buildTelegramReceiptUrl,
  formatPrice,
} from '../lib/format';
import { UI } from '../data/translations';

// Crisp decorative geometric QR-style matrix (clearly marked Demo)
function DemoKhqrMatrix() {
  const cells = [
    1,1,1,1,1,1,1,0,1,0,1,1,1,1,1,1,1,
    1,0,0,0,0,0,1,0,0,1,1,0,0,0,0,0,1,
    1,0,1,1,1,0,1,0,1,0,1,0,1,1,1,0,1,
    1,0,1,1,1,0,1,0,1,1,1,0,1,1,1,0,1,
    1,0,1,1,1,0,1,0,0,0,1,0,1,1,1,0,1,
    1,0,0,0,0,0,1,0,1,0,1,0,0,0,0,0,1,
    1,1,1,1,1,1,1,0,1,0,1,1,1,1,1,1,1,
    0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,
    1,1,0,1,0,1,1,1,0,1,1,0,1,0,1,1,0,
    0,1,1,0,1,0,0,1,1,0,0,1,0,1,0,1,1,
    1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,0,1,
    1,1,1,1,1,1,1,0,0,1,0,0,1,1,0,1,0,
    1,0,0,0,0,0,1,0,1,0,1,1,0,1,1,0,1,
    1,0,1,1,1,0,1,0,0,1,1,0,1,0,1,1,0,
    1,0,1,1,1,0,1,0,1,1,0,1,0,1,0,0,1,
    1,0,0,0,0,0,1,0,1,0,1,0,1,1,1,1,0,
    1,1,1,1,1,1,1,0,0,1,0,1,0,1,0,1,1,
  ];
  return (
    <div className="relative mx-auto w-[184px] rounded-xl border border-[#ECE8E3] bg-white p-3 shadow-inner">
      <svg viewBox="0 0 17 17" className="h-full w-full" aria-hidden="true">
        {cells.map((v, idx) =>
          v ? (
            <rect
              key={idx}
              x={idx % 17}
              y={Math.floor(idx / 17)}
              width="0.92"
              height="0.92"
              rx="0.16"
              fill="#1F1F1F"
            />
          ) : null
        )}
      </svg>
      {/* Center USD/KHR Badge like Bakong KHQR */}
      <span className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#1F1F1F] text-[13px] font-bold text-[#FAFAFA] shadow">
        $
      </span>
    </div>
  );
}

export default function CheckoutModal({ lang, currency, items, onClose, onOrderComplete }) {
  const t = UI[lang];
  const [step, setStep] = useState('form'); // 'form' | 'khqr' | 'success'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [zone, setZone] = useState('pp'); // 'pp' | 'province'
  const [khan, setKhan] = useState(PHNOM_PENH_KHANS[0].value);
  const [province, setProvince] = useState(PROVINCES[0].value);
  const [carrierId, setCarrierId] = useState(PROVINCE_CARRIERS[0].id);
  const [note, setNote] = useState('');
  const [payment, setPayment] = useState('khqr'); // 'khqr' | 'cod'
  const [error, setError] = useState('');
  const [orderId, setOrderId] = useState('');
  const [confirmedSnap, setConfirmedSnap] = useState(null);
  const [qrSecs, setQrSecs] = useState(179);

  useEffect(() => {
    if (step !== 'khqr') return;
    const id = setInterval(() => setQrSecs((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [step]);

  const subtotal = items.reduce((s, it) => s + it.priceUsd * it.qty, 0);
  const selectedCarrier = PROVINCE_CARRIERS.find((c) => c.id === carrierId) || PROVINCE_CARRIERS[0];
  const deliveryFee =
    zone === 'pp'
      ? subtotal >= FREE_PP_DELIVERY_THRESHOLD
        ? 0
        : PP_DELIVERY_FEE
      : selectedCarrier.feeUsd;
  const totalUsd = subtotal + deliveryFee;

  const locationObj =
    zone === 'pp'
      ? PHNOM_PENH_KHANS.find((k) => k.value === khan)
      : PROVINCES.find((p) => p.value === province);
  const locationLabel = locationObj ? (lang === 'km' ? locationObj.km : locationObj.en) : '';
  const deliveryLabel =
    zone === 'pp'
      ? lang === 'km'
        ? `ភ្នំពេញ Express (${deliveryFee === 0 ? 'ឥតគិតថ្លៃ' : formatPrice(PP_DELIVERY_FEE, currency)})`
        : `Phnom Penh Express (${deliveryFee === 0 ? 'FREE' : formatPrice(PP_DELIVERY_FEE, currency)})`
      : `${selectedCarrier.name} (${formatPrice(selectedCarrier.feeUsd, currency)})`;

  const makeOrderId = () => `KC-${Math.floor(1000 + Math.random() * 9000)}`;

  const snapshotOrder = (id) => ({
    orderId: id,
    subtotal,
    deliveryFee,
    totalUsd,
    deliveryLabel,
    locationLabel,
    items: items.map((it) => ({
      nameEn: it.nameEn,
      nameKm: it.nameKm,
      size: it.size,
      colorName: lang === 'km' ? it.colorNameKm : it.colorNameEn,
      qty: it.qty,
      priceUsd: it.priceUsd,
    })),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || phone.replace(/\D/g, '').length < 8) {
      setError(t.validationError);
      return;
    }
    setError('');
    const newId = makeOrderId();
    setOrderId(newId);
    const snap = snapshotOrder(newId);
    setConfirmedSnap(snap);
    if (payment === 'khqr') {
      setQrSecs(179);
      setStep('khqr');
    } else {
      setStep('success');
      onOrderComplete?.();
    }
  };

  const handleSimulatePaid = () => {
    if (!confirmedSnap) setConfirmedSnap(snapshotOrder(orderId || makeOrderId()));
    setStep('success');
    onOrderComplete?.();
  };

  const activeTotalUsd = confirmedSnap ? confirmedSnap.totalUsd : totalUsd;
  const activeDeliveryLabel = confirmedSnap ? confirmedSnap.deliveryLabel : deliveryLabel;
  const activeLocationLabel = confirmedSnap ? confirmedSnap.locationLabel : locationLabel;
  const activeItems = confirmedSnap
    ? confirmedSnap.items
    : items.map((it) => ({
        nameEn: it.nameEn,
        nameKm: it.nameKm,
        size: it.size,
        colorName: lang === 'km' ? it.colorNameKm : it.colorNameEn,
        qty: it.qty,
        priceUsd: it.priceUsd,
      }));

  const receiptUrl = buildTelegramReceiptUrl({
    handle: STORE.telegramHandle,
    orderId: confirmedSnap?.orderId || orderId,
    lang,
    currency,
    customer: { name, phone, locationLabel: activeLocationLabel, note },
    deliveryLabel: activeDeliveryLabel,
    paymentMethod:
      payment === 'khqr'
        ? lang === 'km'
          ? 'ABA PayWay / KHQR (សាកល្បង)'
          : 'ABA PayWay / KHQR (Demo Paid)'
        : lang === 'km'
          ? 'បង់ប្រាក់ពេលទទួលទំនិញ (COD)'
          : 'COD',
    items: activeItems,
    totalUsd: activeTotalUsd,
  });

  const qrMins = String(Math.floor(qrSecs / 60)).padStart(2, '0');
  const qrRem = String(qrSecs % 60).padStart(2, '0');

  return (
    <div
      className="fixed inset-0 z-[95] flex items-end justify-center md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t.checkoutTitle}
    >
      <div
        className="backdrop-in absolute inset-0 bg-black/55 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="sheet-in-bottom relative flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-[#FAFAFA] shadow-2xl md:max-w-[540px] md:rounded-3xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#E5E3E0] bg-white px-4 py-3.5 md:px-6">
          <div>
            <h2 className="text-[17px] font-bold text-[#1F1F1F]">
              {step === 'form'
                ? t.checkoutTitle
                : step === 'khqr'
                  ? t.khqrTitle
                  : t.orderConfirmedTitle}
            </h2>
            {step === 'form' && (
              <p className="text-[12px] text-[#595959]">{t.checkoutSub}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="btn-press flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F3F0] text-[#1F1F1F]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div
          className={`sheet-scroll flex-1 p-4 md:p-6 ${
            step !== 'form' ? 'pb-[max(24px,env(safe-area-inset-bottom))]' : ''
          }`}
        >
          {step === 'form' && (
            <form id="guest-checkout-form" onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              {/* Name */}
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-bold text-[#1F1F1F]">{t.nameLabel} *</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  autoComplete="name"
                  className="h-12 w-full rounded-xl border border-[#8A8A8A] bg-white px-3.5 text-[#1F1F1F] placeholder:text-[#666666] focus:border-[#1F1F1F] focus:outline-none"
                />
              </label>

              {/* Phone */}
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-bold text-[#1F1F1F]">{t.phoneLabel} *</span>
                <input
                  type="tel"
                  inputMode="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t.phonePlaceholder}
                  autoComplete="tel"
                  className="h-12 w-full rounded-xl border border-[#8A8A8A] bg-white px-3.5 text-[#1F1F1F] placeholder:text-[#666666] tabular-nums focus:border-[#1F1F1F] focus:outline-none"
                />
              </label>

              {/* Delivery Zone Toggle */}
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#EFECE8] p-1">
                  <button
                    type="button"
                    onClick={() => setZone('pp')}
                    className={`btn-press min-h-[42px] rounded-lg px-2 text-[12px] font-bold transition-colors sm:text-[13px] ${
                      zone === 'pp' ? 'bg-white text-[#1F1F1F] shadow-sm' : 'text-[#595959]'
                    }`}
                  >
                    {t.areaTogglePP}
                  </button>
                  <button
                    type="button"
                    onClick={() => setZone('province')}
                    className={`btn-press min-h-[42px] rounded-lg px-2 text-[12px] font-bold transition-colors sm:text-[13px] ${
                      zone === 'province' ? 'bg-white text-[#1F1F1F] shadow-sm' : 'text-[#595959]'
                    }`}
                  >
                    {t.areaToggleProv}
                  </button>
                </div>

                {zone === 'pp' ? (
                  <label className="flex flex-col gap-1">
                    <span className="text-[13px] font-bold text-[#1F1F1F]">{t.khanLabel}</span>
                    <select
                      value={khan}
                      onChange={(e) => setKhan(e.target.value)}
                      className="h-12 w-full rounded-xl border border-[#8A8A8A] bg-white px-3 text-[#1F1F1F] focus:border-[#1F1F1F] focus:outline-none"
                    >
                      {PHNOM_PENH_KHANS.map((k) => (
                        <option key={k.value} value={k.value}>
                          {lang === 'km' ? k.km : k.en}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    <label className="flex flex-col gap-1">
                      <span className="text-[13px] font-bold text-[#1F1F1F]">{t.provinceLabel}</span>
                      <select
                        value={province}
                        onChange={(e) => setProvince(e.target.value)}
                        className="h-12 w-full rounded-xl border border-[#8A8A8A] bg-white px-3 text-[#1F1F1F] focus:border-[#1F1F1F] focus:outline-none"
                      >
                        {PROVINCES.map((p) => (
                          <option key={p.value} value={p.value}>
                            {lang === 'km' ? p.km : p.en}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="flex flex-col gap-1.5">
                      <span className="text-[13px] font-bold text-[#1F1F1F]">{t.carrierLabel}</span>
                      <div className="grid grid-cols-1 gap-2">
                        {PROVINCE_CARRIERS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setCarrierId(c.id)}
                            className={`btn-press flex min-h-[44px] items-center justify-between rounded-xl border px-3.5 text-left text-[13px] transition-colors ${
                              carrierId === c.id
                                ? 'border-[#1F1F1F] bg-[#FBF2F3] font-bold text-[#1F1F1F]'
                                : 'border-[#E5E3E0] bg-white font-medium text-[#4A4744]'
                            }`}
                          >
                            <span>
                              {c.name}{' '}
                              <span className="text-[11px] font-normal text-[#595959]">
                                · {lang === 'km' ? c.etaKm : c.etaEn}
                              </span>
                            </span>
                            <span className="tabular-nums">{formatPrice(c.feeUsd, currency)}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <label className="mt-1 flex flex-col gap-1">
                  <span className="text-[13px] font-semibold text-[#4A4744]">{t.noteLabel}</span>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={t.notePlaceholder}
                    className="h-11 w-full rounded-xl border border-[#8A8A8A] bg-white px-3.5 text-[#1F1F1F] placeholder:text-[#666666] focus:border-[#1F1F1F] focus:outline-none"
                  />
                </label>
              </div>

              {/* Payment Options */}
              <div className="flex flex-col gap-2">
                <span className="text-[13px] font-bold text-[#1F1F1F]">{t.paymentLabel}</span>
                <button
                  type="button"
                  onClick={() => setPayment('khqr')}
                  className={`btn-press flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors ${
                    payment === 'khqr'
                      ? 'border-[#005E7C] bg-[#F0F8FB] ring-1 ring-[#005E7C]'
                      : 'border-[#E5E3E0] bg-white'
                  }`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#005E7C] text-white">
                    <QrCode className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-bold text-[#1F1F1F]">{t.payKhqr}</p>
                    <p className="text-[12px] text-[#595959]">{t.payKhqrSub}</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPayment('cod')}
                  className={`btn-press flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors ${
                    payment === 'cod'
                      ? 'border-[#1F1F1F] bg-[#FBF2F3] ring-1 ring-[#1F1F1F]'
                      : 'border-[#E5E3E0] bg-white'
                  }`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1F1F1F] text-[#E8B4B8]">
                    <Banknote className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-bold text-[#1F1F1F]">{t.payCod}</p>
                    <p className="text-[12px] text-[#595959]">{t.payCodSub}</p>
                  </div>
                </button>
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-[#FEF3F2] px-3 py-2 text-[13px] font-semibold text-[#B42318]">
                  {error}
                </p>
              )}

              {/* Summary Box */}
              <div className="rounded-2xl border border-[#ECE8E3] bg-white p-3.5 text-[13px]">
                <div className="flex justify-between text-[#4A4744]">
                  <span>{t.subtotal}</span>
                  <span className="tabular-nums font-semibold">{formatPrice(subtotal, currency)}</span>
                </div>
                <div className="mt-1.5 flex justify-between text-[#4A4744]">
                  <span>{t.deliveryFee}</span>
                  <span className={`tabular-nums font-semibold ${deliveryFee === 0 ? 'text-[#067647]' : ''}`}>
                    {deliveryFee === 0 ? t.free : formatPrice(deliveryFee, currency)}
                  </span>
                </div>
                <div className="mt-2.5 flex justify-between border-t border-[#ECE8E3] pt-2.5 text-[16px] font-bold text-[#1F1F1F]">
                  <span>{t.total}</span>
                  <span className="tabular-nums">{formatPrice(totalUsd, currency)}</span>
                </div>
              </div>
            </form>
          )}

          {/* ABA PayWay / KHQR Interactive Mockup Screen */}
          {step === 'khqr' && (
            <div className="flex flex-col items-center">
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#FFFAEB] px-3 py-1 text-[11px] font-bold text-[#B54708]">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                <span>DEMO MOCKUP · {qrMins}:{qrRem}</span>
              </div>

              <div className="w-full max-w-[300px] overflow-hidden rounded-3xl border border-[#E5E3E0] bg-white shadow-[0_20px_50px_-24px_rgba(0,0,0,0.28)]">
                {/* Red KHQR Header Strip */}
                <div className="relative bg-[#E1232E] px-5 py-3.5 text-white">
                  <p className="text-[16px] font-extrabold tracking-wider">KHQR</p>
                  <p className="text-[10px] font-medium opacity-90">ABA PayWay · Demo Checkout</p>
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 h-5 w-8 bg-white"
                    style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
                  />
                </div>

                <div className="px-5 pt-4 pb-5 text-center">
                  <p className="text-[12px] font-semibold tracking-wider text-[#595959] uppercase">
                    KANHA CLOSET
                  </p>
                  <p className="mt-1 text-[28px] font-bold leading-none text-[#1F1F1F] tabular-nums">
                    {formatPrice(activeTotalUsd, currency)}
                  </p>
                  <p className="mt-1 text-[12px] font-medium text-[#595959] tabular-nums">
                    {currency === 'USD'
                      ? `≈ ${formatPrice(activeTotalUsd, 'KHR')}`
                      : `≈ ${formatPrice(activeTotalUsd, 'USD')}`}
                  </p>
                  <div className="my-4 border-t border-dashed border-[#D4CFC9]" />
                  <DemoKhqrMatrix />
                  <p className="mt-3 text-[11px] leading-relaxed text-[#595959]">{t.khqrNote}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSimulatePaid}
                className="btn-press mt-5 flex h-12 w-full max-w-[300px] items-center justify-center gap-2 rounded-full bg-[#067647] text-[14px] font-bold text-white shadow-lg"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{t.khqrSimulate}</span>
              </button>
            </div>
          )}

          {/* Animated Order Confirmation Screen */}
          {step === 'success' && (
            <div className="flex flex-col items-center py-4 text-center" aria-live="polite">
              <div className="relative flex h-24 w-24 items-center justify-center">
                <svg viewBox="0 0 52 52" className="h-24 w-24" aria-hidden="true">
                  <circle
                    className="check-circle-draw"
                    cx="26"
                    cy="26"
                    r="24"
                    fill="#ECFDF3"
                    stroke="#067647"
                    strokeWidth="2.5"
                  />
                  <path
                    className="check-mark-draw"
                    fill="none"
                    stroke="#067647"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 27l7.5 7.5L38 19"
                  />
                </svg>
              </div>

              <h3 className="mt-4 text-[22px] font-bold text-[#1F1F1F]">{t.orderConfirmedTitle}</h3>
              <p className="mt-1 max-w-[34ch] text-[14px] text-[#4A4744]">{t.orderConfirmedSub}</p>

              <div className="mt-5 w-full rounded-2xl border border-[#ECE8E3] bg-white p-4 text-left text-[13px]">
                <div className="flex justify-between pb-2">
                  <span className="text-[#595959]">{t.orderIdLabel}</span>
                  <span className="font-bold text-[#8C3F48] tabular-nums">{orderId}</span>
                </div>
                <div className="flex justify-between border-t border-[#F0ECE8] py-2">
                  <span className="text-[#595959]">{t.nameLabel}</span>
                  <span className="font-semibold text-[#1F1F1F]">{name}</span>
                </div>
                <div className="flex justify-between border-t border-[#F0ECE8] py-2">
                  <span className="text-[#595959]">{t.deliveryFee}</span>
                  <span className="font-semibold text-[#1F1F1F]">{activeDeliveryLabel}</span>
                </div>
                <div className="flex justify-between border-t border-[#F0ECE8] pt-2 text-[15px] font-bold text-[#1F1F1F]">
                  <span>{t.total}</span>
                  <span className="tabular-nums">{formatPrice(activeTotalUsd, currency)}</span>
                </div>
              </div>

              <div className="mt-5 flex w-full flex-col gap-2.5">
                <a
                  href={receiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#126A9E] text-[14px] font-bold text-white"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{t.sendToTelegram}</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-press h-12 w-full rounded-full border border-[#D4CFC9] bg-white text-[14px] font-semibold text-[#1F1F1F]"
                >
                  {t.continueShopping}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Submit Footer on Form Step */}
        {step === 'form' && (
          <div className="shrink-0 border-t border-[#E5E3E0] bg-white px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))] md:px-6">
            <button
              type="submit"
              form="guest-checkout-form"
              className="btn-press btn-hover-ink flex h-12 w-full items-center justify-center rounded-full bg-[#1F1F1F] text-[15px] font-bold text-white"
            >
              {payment === 'khqr' ? t.placeOrderKhqr : t.placeOrderCod} · {formatPrice(totalUsd, currency)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
