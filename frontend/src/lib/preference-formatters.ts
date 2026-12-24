const datePattern = () => document.documentElement.dataset.dateFormat ?? "DD/MM/YYYY";
const timePattern = () => document.documentElement.dataset.timeFormat ?? "12-hour";
const currencyPreference = () => document.documentElement.dataset.currency ?? "INR (₹)";

export function preferenceCurrency(amount?: number | null): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) return "—";
  const raw = currencyPreference();
  const currency = raw.startsWith("USD") ? "USD" : raw.startsWith("EUR") ? "EUR" : raw.startsWith("GBP") ? "GBP" : "INR";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(amount) || 0);
}

export function preferenceDate(value?: string | number | Date | null): string {
  if (value === null || value === undefined || value === "") return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = String(date.getFullYear());
  switch (datePattern()) {
    case "MM/DD/YYYY": return `${mm}/${dd}/${yyyy}`;
    case "YYYY-MM-DD": return `${yyyy}-${mm}-${dd}`;
    default: return `${dd}/${mm}/${yyyy}`;
  }
}

export function preferenceTime(value?: string | number | Date | null): string {
  if (value === null || value === undefined || value === "") return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: timePattern() === "12-hour" }).format(date);
}

export function preferenceDateTime(value?: string | number | Date | null): string {
  const date = preferenceDate(value);
  const time = preferenceTime(value);
  return date === "—" ? date : `${date} ${time}`;
}
