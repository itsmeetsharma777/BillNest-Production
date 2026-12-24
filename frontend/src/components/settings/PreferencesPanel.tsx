import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell, Check, ChevronRight, CircleUserRound, Download, FileText, HelpCircle,
  Loader2, Palette, Settings2, Shield, SlidersHorizontal, Store, Wallet,
  Award, Save, Sun, Moon, Monitor,
} from "lucide-react";
import { useTheme } from "@/context/theme-context";

const API_URL = import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL ?? "http://localhost:5001/api");

type Field = { key: string; label: string; kind: "toggle" | "select"; options?: string[]; description?: string };
type Section = { title: string; description: string; fields: Field[] };
type Category = { title: string; description: string; icon: typeof Settings2; section?: Section; routeTo?: string };

const shopkeeperCategories: Category[] = [
  { title: "General", description: "Shop preferences and everyday defaults.", icon: Settings2, section: { title: "General", description: "Set common defaults for your BillNest workspace.", fields: [
    { key: "language", label: "Language", kind: "select", options: ["English", "Hindi", "Punjabi"], description: "Preferred language for your workspace." },
    { key: "dateFormat", label: "Date format", kind: "select", options: ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"], description: "Choose how dates are displayed." },
    { key: "timeFormat", label: "Time format", kind: "select", options: ["12-hour", "24-hour"], description: "Choose how times are displayed." },
    { key: "currency", label: "Display currency", kind: "select", options: ["INR (₹)", "USD ($)", "EUR (€)", "GBP (£)"], description: "Display preference only; existing invoice amounts and GST calculations are not converted." },
    { key: "defaultLandingPage", label: "Default landing page", kind: "select", options: ["Dashboard", "Customers", "Products", "Invoices", "Inventory"], description: "Choose the page to open when you enter your workspace." },
    { key: "layoutDensity", label: "Layout density", kind: "select", options: ["Comfortable", "Compact"] },
    { key: "invoiceTerms", label: "Include standard terms & conditions", kind: "toggle" },
  ]}},
  { title: "Appearance", description: "Make BillNest feel like your workspace.", icon: Palette },
  { title: "Personalization", description: "Tune your dashboard and workflow.", icon: SlidersHorizontal, section: { title: "Personalization", description: "Choose how your workspace is presented.", fields: [
    { key: "stockTracking", label: "Show stock movement tracking", kind: "toggle" },
  ]}},
  { title: "Notifications", description: "Invoice, stock, payment and warranty alerts.", icon: Bell, section: { title: "Notifications", description: "Choose the in-app alerts you receive.", fields: [
    { key: "notifyInvoice", label: "Invoice created or updated", kind: "toggle" },
    { key: "notifyPayment", label: "Payment received", kind: "toggle" },
    { key: "notifyStock", label: "Low stock", kind: "toggle" },
    { key: "notifyWarranty", label: "Warranty updates", kind: "toggle" },
    { key: "notifySystem", label: "System announcements", kind: "toggle" },
  ]}},
  { title: "Privacy & Security", description: "Manage privacy-related preferences.", icon: Shield, section: { title: "Privacy & Security", description: "Control privacy preferences for your account.", fields: [
    { key: "personalizedNotices", label: "Allow personalized in-app notices", kind: "toggle" },
  ]}},
  { title: "Data & Export", description: "Choose your preferred business export format.", icon: Download, section: { title: "Data & Export", description: "Choose the preferred format for data exports.", fields: [
    { key: "dataExportFormat", label: "Preferred export format", kind: "select", options: ["CSV", "JSON"] },
  ]}},
  { title: "Invoices", description: "Invoice numbering, PDF and defaults.", icon: FileText, section: { title: "Invoices", description: "Defaults used when creating invoices.", fields: [
    { key: "invoicePrefix", label: "Invoice prefix", kind: "select", options: ["INV", "BILL", "BN"] },
    { key: "invoiceDefaultStatus", label: "Default invoice status", kind: "select", options: ["Paid", "Unpaid", "Partially Paid"] },
    { key: "invoiceDefaultPayment", label: "Default payment method", kind: "select", options: ["Cash", "UPI", "Bank Transfer", "Razorpay"] },
  ]}},
  { title: "Payments", description: "Payment methods and tax defaults.", icon: Wallet, section: { title: "Payments", description: "Choose which payment methods are available by preference.", fields: [
    { key: "taxDefaultMode", label: "Tax pricing mode", kind: "select", options: ["GST exclusive", "GST inclusive"] },
    { key: "taxDefaultRate", label: "Default tax rate", kind: "select", options: ["0%", "5%", "12%", "18%", "28%"] },
    { key: "paymentCash", label: "Allow Cash", kind: "toggle" },
    { key: "paymentUpi", label: "Allow UPI", kind: "toggle" },
    { key: "paymentBank", label: "Allow Bank Transfer", kind: "toggle" },
    { key: "paymentRazorpay", label: "Allow Razorpay", kind: "toggle" },
  ]}},
  { title: "Warranty", description: "Default duration, terms and alerts.", icon: Award, section: { title: "Warranty", description: "Set warranty-related defaults.", fields: [
    { key: "warrantyDefaultDuration", label: "Default warranty duration", kind: "select", options: ["No warranty", "30 days", "3 months", "6 months", "1 year", "2 years"] },
    { key: "warrantyExpiryAlerts", label: "Warranty expiry notifications", kind: "toggle" },
    { key: "warrantyTerms", label: "Include default warranty terms", kind: "toggle" },
  ]}},
  { title: "Shop / Account", description: "Shop name, GST details, contact information and business address.", icon: Store, routeTo: "/shopkeeper/settings?section=account" },
  { title: "Help & Support", description: "Find help and support resources.", icon: HelpCircle, section: { title: "Help & Support", description: "Support resources for your BillNest workspace.", fields: [
    { key: "personalizedNotices", label: "Show helpful in-app guidance", kind: "toggle" },
  ]}},
];

const customerCategories: Category[] = [
  { title: "General", description: "Account preferences.", icon: Settings2, section: { title: "General", description: "Set your everyday BillNest preferences.", fields: [
    { key: "language", label: "Language", kind: "select", options: ["English", "Hindi", "Punjabi"], description: "Preferred language for your account." },
    { key: "dateFormat", label: "Date format", kind: "select", options: ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"], description: "Choose how dates are displayed." },
    { key: "timeFormat", label: "Time format", kind: "select", options: ["12-hour", "24-hour"], description: "Choose how times are displayed." },
    { key: "currency", label: "Display currency", kind: "select", options: ["INR (₹)", "USD ($)", "EUR (€)", "GBP (£)"], description: "Display preference only; it does not convert amounts charged by a shop." },
    { key: "defaultLandingPage", label: "Default landing page", kind: "select", options: ["Dashboard", "My Purchases", "My Bills", "Warranties"], description: "Choose the page to open when you enter your account." },
    { key: "layoutDensity", label: "Layout density", kind: "select", options: ["Comfortable", "Compact"] },
  ]}},
  { title: "Appearance", description: "Make BillNest feel like your space.", icon: Palette },
  { title: "Personalization", description: "Customize your customer dashboard.", icon: SlidersHorizontal, section: { title: "Personalization", description: "Choose your preferred bill presentation.", fields: [
    { key: "invoiceView", label: "Default bill view", kind: "select", options: ["Detailed", "Compact"] },
    { key: "invoiceDownload", label: "Download format", kind: "select", options: ["PDF", "Original document when available"] },
  ]}},
  { title: "Notifications", description: "Warranty, invoice and payment alerts.", icon: Bell, section: { title: "Notifications", description: "Choose which customer updates you receive.", fields: [
    { key: "notifyInvoice", label: "Bill and invoice updates", kind: "toggle" },
    { key: "notifyPaymentReminder", label: "Payment reminders", kind: "toggle" },
    { key: "notifyWarranty", label: "Warranty expiry alerts", kind: "toggle" },
    { key: "notifyUpload", label: "Bill upload and OCR status", kind: "toggle" },
    { key: "notifySystem", label: "System announcements", kind: "toggle" },
  ]}},
  { title: "Privacy & Security", description: "Privacy controls and account preferences.", icon: Shield, section: { title: "Privacy & Security", description: "Control privacy-related preferences.", fields: [
    { key: "personalizedNotices", label: "Allow personalized in-app notices", kind: "toggle" },
  ]}},
  { title: "Data & Export", description: "Choose a preferred data export format.", icon: Download, section: { title: "Data & Export", description: "Choose the preferred export format.", fields: [
    { key: "dataExportFormat", label: "Preferred export format", kind: "select", options: ["JSON", "CSV"] },
  ]}},
  { title: "Invoices", description: "Bill display and download preferences.", icon: FileText, section: { title: "Invoices", description: "Customize how bills are displayed and downloaded.", fields: [
    { key: "invoiceView", label: "Default bill view", kind: "select", options: ["Detailed", "Compact"] },
    { key: "invoiceDownload", label: "Download format", kind: "select", options: ["PDF", "Original document when available"] },
  ]}},
  { title: "Payments", description: "Payment reminder preferences.", icon: Wallet, section: { title: "Payments", description: "Manage payment reminders.", fields: [
    { key: "notifyPaymentReminder", label: "Payment reminders", kind: "toggle" },
  ]}},
  { title: "Warranty", description: "Warranty reminder timing and alerts.", icon: Award, section: { title: "Warranty", description: "Choose when you want warranty reminders.", fields: [
    { key: "warrantyReminderTiming", label: "Remind me before expiry", kind: "select", options: ["7 days", "15 days", "30 days"] },
    { key: "warrantyAlerts", label: "Enable warranty reminders", kind: "toggle" },
  ]}},
  { title: "Shop / Account", description: "Personal details, contact information and address.", icon: CircleUserRound, routeTo: "/customer/settings?section=account" },
  { title: "Help & Support", description: "Find help and support resources.", icon: HelpCircle, section: { title: "Help & Support", description: "Support resources for your BillNest account.", fields: [
    { key: "personalizedNotices", label: "Show helpful in-app guidance", kind: "toggle" },
  ]}},
];

const defaults: Record<string, string | boolean> = {
  invoicePrefix: "INV", invoiceDefaultPayment: "Cash", invoiceDefaultStatus: "Paid", invoiceTerms: true,
  taxDefaultMode: "GST exclusive", taxDefaultRate: "0%", paymentCash: true, paymentUpi: true, paymentBank: true, paymentRazorpay: true,
  lowStockThreshold: "5 units", stockTracking: true, stockAlerts: true,
  warrantyDefaultDuration: "1 year", warrantyExpiryAlerts: true, warrantyTerms: true,
  notifyInvoice: true, notifyPayment: true, notifyStock: true, notifyWarranty: true, notifySystem: true,
  theme: "System", layoutDensity: "Comfortable", integrationRazorpay: true, integrationWhatsapp: true, integrationOcr: true,
  notifyPaymentReminder: true, notifyUpload: true, invoiceView: "Detailed", invoiceDownload: "PDF",
  warrantyReminderTiming: "30 days", warrantyAlerts: true, dataExportFormat: "JSON", personalizedNotices: true,
  language: "English", dateFormat: "DD/MM/YYYY", timeFormat: "12-hour", currency: "INR (₹)",
  defaultLandingPage: "Dashboard",
};

const palettes = [
  { name: "Ocean Breeze", description: "Calm blue and airy surfaces", primary: "#2878d0", background: "#f1f7ff", surface: "#ffffff", mode: "light" as const },
  { name: "Sage Garden", description: "Soft green, natural and balanced", primary: "#39856a", background: "#f1f8f3", surface: "#ffffff", mode: "light" as const },
  { name: "Lavender Dream", description: "Gentle violet with a soft finish", primary: "#8662c7", background: "#f7f3ff", surface: "#ffffff", mode: "light" as const },
  { name: "Peach Blossom", description: "Warm peach with coral accents", primary: "#d96b55", background: "#fff5ef", surface: "#ffffff", mode: "light" as const },
  { name: "Classic Sand", description: "Warm neutral tones, easy on the eyes", primary: "#9a7445", background: "#f7f4ed", surface: "#fffdf8", mode: "light" as const },
  { name: "Midnight Ocean", description: "Deep navy with electric blue", primary: "#4d91ff", background: "#081426", surface: "#11233d", mode: "dark" as const },
  { name: "Forest Night", description: "Rich forest green and mint", primary: "#35c995", background: "#071a15", surface: "#102b22", mode: "dark" as const },
  { name: "Royal Amethyst", description: "Deep violet with bright lavender", primary: "#a78bfa", background: "#171126", surface: "#261b3b", mode: "dark" as const },
  { name: "Graphite", description: "Minimal charcoal with cool silver", primary: "#a8b4c7", background: "#11151c", surface: "#202833", mode: "dark" as const },
  { name: "Sunset Ember", description: "Warm plum with vivid orange", primary: "#fb9365", background: "#21131a", surface: "#35202a", mode: "dark" as const },
] as const;

export default function PreferencesPanel({ role }: { role: "shopkeeper" | "customer" }) {
  const categories = role === "shopkeeper" ? shopkeeperCategories : customerCategories;
  const navigate = useNavigate();
  const { theme, setTheme, customThemes, activeCustomThemeId, saveCustomTheme, applyCustomTheme } = useTheme();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, string | boolean>>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/user-preferences`, { credentials: "include" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.message ?? "Unable to load preferences.");
        if (active && json.data && typeof json.data === "object") setValues((prev) => ({ ...prev, ...json.data }));
      })
      .catch((e) => { if (active) setError(e instanceof Error ? e.message : "Unable to load preferences."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const activeEntry = activeCategory ? categories.find((item) => item.title === activeCategory) : undefined;
  const activeSection = activeEntry?.section;

  const categoryValues = useMemo(() => {
    if (!activeSection) return {};
    return Object.fromEntries(activeSection.fields.map((field) => [field.key, values[field.key] ?? defaults[field.key]]));
  }, [activeSection, values]);

  function change(key: string, value: string | boolean) {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
    setSuccess("");
  }

  async function save() {
    if (!activeSection) return;
    setSaving(true); setError(""); setSuccess("");
    try {
      const response = await fetch(`${API_URL}/user-preferences`, {
        method: "PATCH", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferences: Object.fromEntries(categories.flatMap((category) => (category.section?.fields ?? []).map((field) => [field.key, values[field.key] ?? defaults[field.key]]))) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message ?? "Unable to save preferences.");
      setValues((current) => ({ ...current, ...(result.data ?? categoryValues) }));
      setSuccess(`${activeCategory} settings saved.`);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save preferences."); }
    finally { setSaving(false); }
  }

  if (loading) return <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin"/>Loading settings…</div>;

  return <div className="w-full min-w-0 space-y-5 py-2 sm:py-4">
    <header>
      <div className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">BILLNEST · SETTINGS</div>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Settings</h2>
      <p className="mt-2 text-sm text-muted-foreground">Manage your {role === "shopkeeper" ? "business workspace" : "customer account"} preferences.</p>
    </header>

    <main className="min-w-0">
        {!activeEntry ? <div>
          <div className="mb-2 border-b pb-4"><h3 className="text-base font-semibold">All settings</h3><p className="mt-1 text-sm text-muted-foreground">Choose a category to view its settings.</p></div>
          <div className="divide-y divide-border/70">
            {categories.map((category) => { const Icon = category.icon; return <button key={category.title} type="button" onClick={() => { if (category.routeTo) { navigate(category.routeTo); return; } setActiveCategory(category.title); setError(""); setSuccess(""); }} className="group flex w-full items-center gap-3 px-1 py-3 text-left transition-colors hover:bg-muted/30 sm:py-4">
              <span className="flex size-9 shrink-0 items-center justify-center text-muted-foreground sm:size-10"><Icon className="size-5 sm:size-5"/></span><span className="min-w-0 flex-1"><span className="block text-base font-semibold tracking-tight">{category.title}</span><span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground sm:text-sm">{category.description}</span></span><ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"/>
            </button>; })}
          </div>
        </div> : <>
        <div className="mb-6 border-b pb-5">
          <button type="button" onClick={() => { setActiveCategory(null); setError(""); setSuccess(""); }} className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">← All settings</button>
          <h3 className="text-xl font-semibold">{activeEntry.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{activeEntry.description}</p>
        </div>

        {activeCategory === "Appearance" ? <div className="space-y-6">
          <section>
            <h4 className="font-semibold">Theme</h4><p className="mt-1 text-sm text-muted-foreground">Choose Light, Dark or System appearance.</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {[{ value: "light", label: "Light", Icon: Sun }, { value: "dark", label: "Dark", Icon: Moon }, { value: "system", label: "System", Icon: Monitor }].map(({ value, label, Icon }) =>
                <button key={value} type="button" onClick={() => { setTheme(value as "light" | "dark" | "system"); setSuccess("Appearance updated."); }} aria-pressed={theme === value}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-sm ${theme === value ? "border-primary bg-primary/5 text-primary" : "hover:bg-muted"}`}><Icon className="size-4"/>{label}{theme === value && <Check className="ml-auto size-4"/>}</button>)}
            </div>
          </section>
          <section>
            <h4 className="font-semibold">Light colour palettes</h4>
            <p className="mt-1 text-sm text-muted-foreground">Five bright, comfortable palettes with different moods.</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {palettes.filter((palette) => palette.mode === "light").map((palette) => {
                const saved = customThemes.find((item) => item.name === palette.name);
                const selected = Boolean(saved && activeCustomThemeId === saved.id);
                return <button key={palette.name} type="button" onClick={() => {
                  if (saved) applyCustomTheme(saved.id);
                  else saveCustomTheme(palette);
                  setSuccess(`${palette.name} palette applied.`);
                }} aria-pressed={selected} className={`group flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition-colors hover:bg-muted/50 ${selected ? "border-primary bg-primary/5" : "border-border"}`}>
                  <span className="flex h-11 w-12 shrink-0 overflow-hidden rounded-lg border">
                    <span className="w-1/2" style={{ background: palette.background }}/>
                    <span className="w-1/2" style={{ background: palette.primary }}/>
                  </span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{palette.name}</span><span className="block truncate text-xs text-muted-foreground">{palette.description}</span></span>
                  {selected && <Check className="size-4 shrink-0 text-primary"/>}
                </button>;
              })}
            </div>
          </section>
          <section>
            <h4 className="font-semibold">Dark colour palettes</h4>
            <p className="mt-1 text-sm text-muted-foreground">Five rich, low-light palettes for a more personal workspace.</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {palettes.filter((palette) => palette.mode === "dark").map((palette) => {
                const saved = customThemes.find((item) => item.name === palette.name);
                const selected = Boolean(saved && activeCustomThemeId === saved.id);
                return <button key={palette.name} type="button" onClick={() => {
                  if (saved) applyCustomTheme(saved.id);
                  else saveCustomTheme(palette);
                  setSuccess(`${palette.name} palette applied.`);
                }} aria-pressed={selected} className={`group flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition-colors hover:bg-muted/50 ${selected ? "border-primary bg-primary/5" : "border-border"}`}>
                  <span className="flex h-11 w-12 shrink-0 overflow-hidden rounded-lg border">
                    <span className="w-1/2" style={{ background: palette.background }}/>
                    <span className="w-1/2" style={{ background: palette.primary }}/>
                  </span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{palette.name}</span><span className="block truncate text-xs text-muted-foreground">{palette.description}</span></span>
                  {selected && <Check className="size-4 shrink-0 text-primary"/>}
                </button>;
              })}
            </div>
          </section>
        </div> : activeSection ? <div className="space-y-4">
          {activeSection.fields.map((field) => <div key={field.key} className="flex items-center justify-between gap-4 border-b pb-4 last:border-0 last:pb-0">
            <div className="min-w-0"><label htmlFor={field.key} className="text-sm font-medium">{field.label}</label>{field.description && <p className="mt-0.5 text-xs text-muted-foreground">{field.description}</p>}</div>
            {field.kind === "toggle" ? <input id={field.key} type="checkbox" checked={Boolean(values[field.key] ?? defaults[field.key])} onChange={(e) => change(field.key, e.target.checked)} className="size-4 shrink-0 accent-primary"/> :
              <select id={field.key} value={String(values[field.key] ?? defaults[field.key] ?? field.options?.[0])} onChange={(e) => change(field.key, e.target.value)} className="max-w-[55%] rounded-lg border bg-background px-3 py-2 text-sm">{field.options?.map((option) => <option key={option}>{option}</option>)}</select>}
          </div>)}
          <div className="flex justify-end border-t pt-4"><button onClick={save} disabled={saving} className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50">{saving ? <Loader2 className="size-4 animate-spin"/> : <Save className="size-4"/>}{saving ? "Saving…" : "Save changes"}</button></div>
        </div> : <div className="text-sm text-muted-foreground">Settings are available from the profile section of this page.</div>}

        </>}

        {error && <p role="alert" className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
        {success && <p role="status" className="mt-4 flex items-center gap-2 rounded-xl border border-green-500/30 bg-green-500/5 p-3 text-sm text-green-700 dark:text-green-400"><Check className="size-4"/>{success}</p>}
      </main>
  </div>;
}
