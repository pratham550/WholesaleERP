export function formatWhatsAppNumber(phone) {
    const digits = (phone || "").replace(/\D/g, "");
    if (!digits) return null;
    // Assume Indian numbers when no country code is present (10-digit local numbers)
    return digits.length === 10 ? `91${digits}` : digits;
}

export function buildWhatsAppLink(phone, message) {
    const number = formatWhatsAppNumber(phone);
    if (!number) return null;
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
