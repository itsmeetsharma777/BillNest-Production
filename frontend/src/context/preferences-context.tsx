import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "./AuthContext";

export type BillNestPreferences = {
  language: "English" | "Hindi";
  dateFormat: "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD";
  timeFormat: "12-hour" | "24-hour";
  currency: "INR (₹)" | "USD ($)" | "EUR (€)" | "GBP (£)";
  defaultLandingPage: string;
  layoutDensity: "Comfortable" | "Compact";
  invoiceTerms: boolean;
  [key: string]: string | boolean;
};

const API_URL = import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL ?? "http://localhost:5001/api");
const defaults: BillNestPreferences = {
  language: "English", dateFormat: "DD/MM/YYYY", timeFormat: "12-hour",
  currency: "INR (₹)", defaultLandingPage: "Dashboard",
  layoutDensity: "Comfortable", invoiceTerms: true,
};
type PreferencesContextValue = {
  preferences: BillNestPreferences;
  loading: boolean;
  savePreferences: (patch: Partial<BillNestPreferences>) => Promise<void>;
  formatDate: (value: string | number | Date) => string;
  formatTime: (value: string | number | Date) => string;
  formatCurrency: (amount: number) => string;
};
const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const [preferences, setPreferences] = useState<BillNestPreferences>(defaults);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { setPreferences(defaults); setLoading(false); return; }
    let active = true;
    setLoading(true);
    fetch(`${API_URL}/user-preferences`, { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) return;
        const payload = await response.json();
        const data = payload?.data && typeof payload.data === "object" ? payload.data : {};
        if (active) setPreferences((current) => ({ ...current, ...data }));
      })
      .catch(() => undefined)
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user?.id, authLoading]);

  useEffect(() => {
    document.documentElement.lang = preferences.language === "Hindi" ? "hi" : "en";
    document.documentElement.dataset.layoutDensity = preferences.layoutDensity.toLowerCase();
    document.documentElement.dataset.dateFormat = preferences.dateFormat;
    document.documentElement.dataset.timeFormat = preferences.timeFormat;
    document.documentElement.dataset.currency = preferences.currency;
  }, [preferences.language, preferences.layoutDensity, preferences.dateFormat, preferences.timeFormat, preferences.currency]);

  const savePreferences = useCallback(async (patch: Partial<BillNestPreferences>) => {
    const next = { ...preferences, ...patch };
    const response = await fetch(`${API_URL}/user-preferences`, {
      method: "PATCH", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ preferences: next }),
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload?.message ?? "Unable to save preferences.");
    setPreferences((current) => ({ ...current, ...patch, ...(payload?.data ?? {}) }));
  }, [preferences]);

  const formatDate = useCallback((value: string | number | Date) => {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const yyyy = date.getFullYear();
    if (preferences.dateFormat === "MM/DD/YYYY") return `${mm}/${dd}/${yyyy}`;
    if (preferences.dateFormat === "YYYY-MM-DD") return `${yyyy}-${mm}-${dd}`;
    return `${dd}/${mm}/${yyyy}`;
  }, [preferences.dateFormat]);

  const formatTime = useCallback((value: string | number | Date) => {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: preferences.timeFormat === "12-hour" }).format(date);
  }, [preferences.timeFormat]);

  const formatCurrency = useCallback((amount: number) => {
    const currencyCode = preferences.currency.startsWith("USD") ? "USD" : preferences.currency.startsWith("EUR") ? "EUR" : preferences.currency.startsWith("GBP") ? "GBP" : "INR";
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: currencyCode, maximumFractionDigits: 2 }).format(amount);
  }, [preferences.currency]);

  const value = useMemo(() => ({ preferences, loading, savePreferences, formatDate, formatTime, formatCurrency }), [preferences, loading, savePreferences, formatDate, formatTime, formatCurrency]);
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error("usePreferences must be used inside PreferencesProvider");
  return context;
}
