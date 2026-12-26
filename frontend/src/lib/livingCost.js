function detectCurrency(values = []) {
  const joined = values.filter(Boolean).join(" ");
  if (/rp|idr/i.test(joined)) return { code: "IDR", prefix: "Rp " };
  if (/₺|try|\btl\b/i.test(joined)) return { code: "TRY", prefix: "₺" };
  if (/\$|usd/i.test(joined)) return { code: "USD", prefix: "$" };
  if (/€|eur/i.test(joined)) return { code: "EUR", prefix: "€" };
  return { code: "IDR", prefix: "Rp " };
}

function parseCostNumber(rawValue) {
  if (typeof rawValue === "number" && Number.isFinite(rawValue)) return rawValue;
  const text = String(rawValue || "").trim();
  if (!text) return 0;

  // Handle ranges like "₺4.000–₺6.500" or "2.000.000 - 3.000.000" by taking the average
  const rangeParts = text
    .split(/[-–—]/)
    .map((part) => Number(part.replace(/[^\d]/g, "")))
    .filter((num) => Number.isFinite(num) && num > 0);

  if (rangeParts.length >= 2) {
    return rangeParts.reduce((sum, n) => sum + n, 0) / rangeParts.length;
  }
  if (rangeParts.length === 1) {
    return rangeParts[0];
  }
  return 0;
}

export function computeCityLivingCost(costRows = []) {
  if (!Array.isArray(costRows) || costRows.length === 0) {
    return {
      livingCostMonthly: 0,
      livingCostCurrency: "IDR",
      livingCostLabel: "Belum tersedia",
      livingBreakdown: {
        apartemen: "-",
        asrama: "-",
        makan: "-",
        transport: "-",
      },
    };
  }

  let apartemenRaw = "";
  let asramaRaw = "";
  let makanRaw = "";
  let transportRaw = "";

  const housingNumbers = [];
  let foodNumber = 0;
  let transportNumber = 0;

  costRows.forEach((row) => {
    const category = String(row.category || "").toLowerCase();
    const val = String(row.value || "").trim();
    const numeric = parseCostNumber(val);

    if (category.includes("apartemen") || category.includes("kost") || category.includes("sewa")) {
      if (!apartemenRaw) apartemenRaw = val;
      if (numeric > 0) housingNumbers.push(numeric);
    } else if (category.includes("asrama") || category.includes("yurt") || category.includes("dorm")) {
      if (!asramaRaw) asramaRaw = val;
      if (numeric > 0) housingNumbers.push(numeric);
    } else if (category.includes("makan") || category.includes("food")) {
      if (!makanRaw) makanRaw = val;
      foodNumber += numeric;
    } else if (category.includes("transport")) {
      if (!transportRaw) transportRaw = val;
      transportNumber += numeric;
    }
  });

  const housingAvg =
    housingNumbers.length > 0
      ? housingNumbers.reduce((sum, n) => sum + n, 0) / housingNumbers.length
      : 0;

  const totalMonthly = Math.round(housingAvg + foodNumber + transportNumber);
  const currency = detectCurrency(costRows.map((r) => r.value));

  return {
    livingCostMonthly: totalMonthly,
    livingCostCurrency: currency.code,
    livingCostLabel:
      totalMonthly > 0
        ? `${currency.prefix}${totalMonthly.toLocaleString("id-ID")}`
        : "Belum tersedia",
    livingBreakdown: {
      apartemen: apartemenRaw || "-",
      asrama: asramaRaw || "-",
      makan: makanRaw || "-",
      transport: transportRaw || "-",
    },
  };
}
