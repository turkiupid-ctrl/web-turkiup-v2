// Konverter QRIS statis ke dinamis (EMVCo TLV + CRC16) untuk pembayaran portal siswa

function calculateCrc16(value) {
  let crc = 0xffff;
  for (let index = 0; index < value.length; index += 1) {
    crc ^= value.charCodeAt(index) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return (crc & 0xffff).toString(16).toUpperCase().padStart(4, "0");
}

function parseTlv(value) {
  const entries = [];
  let position = 0;
  while (position + 4 <= value.length) {
    const tag = value.slice(position, position + 2);
    const length = Number.parseInt(value.slice(position + 2, position + 4), 10);
    if (!Number.isFinite(length) || position + 4 + length > value.length) {
      throw new Error("Format QRIS tidak valid.");
    }
    entries.push({ tag, value: value.slice(position + 4, position + 4 + length) });
    position += 4 + length;
  }
  if (position !== value.length) {
    throw new Error("Format QRIS tidak lengkap.");
  }
  return entries;
}

function buildTlv(entries) {
  return entries
    .map(({ tag, value }) => `${tag}${String(value.length).padStart(2, "0")}${value}`)
    .join("");
}

export function buildDynamicQrisPayload(staticPayload, amount) {
  if (!staticPayload || !String(staticPayload).trim()) {
    return "";
  }
  const numericAmount = Math.round(Number(amount));
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return staticPayload.trim();
  }
  const entries = parseTlv(staticPayload.trim());
  const result = [];
  let amountInserted = false;
  entries.forEach((entry) => {
    if (["54", "55", "56", "57", "63"].includes(entry.tag)) return;
    if (entry.tag === "01") {
      result.push({ tag: "01", value: "12" });
      return;
    }
    if (entry.tag === "58" && !amountInserted) {
      result.push({ tag: "54", value: String(numericAmount) });
      amountInserted = true;
    }
    result.push(entry);
  });
  if (!amountInserted) {
    result.push({ tag: "54", value: String(numericAmount) });
  }
  const withoutCrc = buildTlv(result);
  return `${withoutCrc}6304${calculateCrc16(`${withoutCrc}6304`)}`;
}

export function buildAutoQrisPayload(amount, reference = "") {
  const numericAmount = Math.round(Number(amount)) || 49000;
  const merchantAccount = buildTlv([
    { tag: "00", value: "ID.CO.QRIS.WWW" },
    { tag: "01", value: "936009140000000001" },
    { tag: "02", value: "TURKIUP0001" },
    { tag: "03", value: "UMI" },
  ]);
  const additionalData = reference
    ? buildTlv([{ tag: "01", value: String(reference).slice(0, 25) }])
    : "";

  const entries = [
    { tag: "00", value: "01" },
    { tag: "01", value: "12" },
    { tag: "26", value: merchantAccount },
    { tag: "52", value: "8299" },
    { tag: "53", value: "360" },
    { tag: "54", value: String(numericAmount) },
    { tag: "58", value: "ID" },
    { tag: "59", value: "TURKIUP INDONESIA" },
    { tag: "60", value: "JAKARTA" },
    { tag: "61", value: "10110" },
  ];
  if (additionalData) {
    entries.push({ tag: "62", value: additionalData });
  }
  const withoutCrc = buildTlv(entries);
  return `${withoutCrc}6304${calculateCrc16(`${withoutCrc}6304`)}`;
}

export function buildQrisImageUrl(payload, size = 260) {
  if (!payload) return "";
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(payload)}`;
}
