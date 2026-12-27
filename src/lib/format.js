export const KHR_RATE = 4100;
export const FREE_PP_DELIVERY_THRESHOLD = 30;
export const PP_DELIVERY_FEE = 1.5;

export function formatPrice(amountUsd, currency = 'USD') {
  const num = Number(amountUsd) || 0;
  if (currency === 'KHR') {
    const riels = Math.round((num * KHR_RATE) / 100) * 100;
    return `${riels.toLocaleString('en-US')}៛`;
  }
  return `$${num.toFixed(2).replace(/\.00$/, '')}`;
}

export function formatDiscountPercent(priceUsd, compareAtUsd) {
  if (!compareAtUsd || compareAtUsd <= priceUsd) return 0;
  return Math.round(((compareAtUsd - priceUsd) / compareAtUsd) * 100);
}

export function buildTelegramOrderUrl({
  handle = 'KANHAClosetPP',
  lang = 'km',
  currency = 'USD',
  product,
  size,
  color,
  url,
}) {
  const priceText = formatPrice(product.priceUsd, currency);
  const msg =
    lang === 'km'
      ? `សួស្តី KANHA Closet! ខ្ញុំចង់សួរព័ត៌មានអំពីម៉ូតនេះ៖\n• ឈ្មោះ: ${product.nameKm} (${product.nameEn})\n• តម្លៃ: ${priceText}\n• ទំហំ (Size): ${size}\n• ពណ៌: ${color?.nameKm || '-'}\n• តំណ: ${url}`
      : `Hi KANHA Closet! I'd like to ask about this item:\n• Item: ${product.nameEn} (${product.nameKm})\n• Price: ${priceText}\n• Size: ${size}\n• Color: ${color?.nameEn || '-'}\n• Link: ${url}`;
  return `https://t.me/${handle}?text=${encodeURIComponent(msg)}`;
}

export function buildTelegramReceiptUrl({
  handle = 'KANHAClosetPP',
  orderId,
  lang,
  currency,
  customer,
  deliveryLabel,
  paymentMethod,
  items,
  totalUsd,
}) {
  const lines = items
    .map(
      (item) =>
        `  - ${lang === 'km' && item.nameKm ? item.nameKm : item.nameEn} (${item.size}, ${item.colorName}) x${item.qty} = ${formatPrice(item.priceUsd * item.qty, currency)}`
    )
    .join('\n');
  const msg =
    lang === 'km'
      ? `ការបញ្ជាទិញថ្មី #${orderId} (Demo)\nឈ្មោះ: ${customer.name}\nលេខទូរស័ព្ទ: ${customer.phone}\nទីតាំង: ${customer.locationLabel}${customer.note ? ` (${customer.note})` : ''}\nដឹកជញ្ជូន: ${deliveryLabel}\nបង់ប្រាក់: ${paymentMethod}\nទំនិញ:\n${lines}\nសរុប: ${formatPrice(totalUsd, currency)}`
      : `New Order #${orderId} (Demo)\nName: ${customer.name}\nPhone: ${customer.phone}\nLocation: ${customer.locationLabel}${customer.note ? ` (${customer.note})` : ''}\nDelivery: ${deliveryLabel}\nPayment: ${paymentMethod}\nItems:\n${lines}\nTotal: ${formatPrice(totalUsd, currency)}`;
  return `https://t.me/${handle}?text=${encodeURIComponent(msg)}`;
}
