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

const hindiTranslations: Record<string, string> = {
  "Dashboard":"डैशबोर्ड","Customers":"ग्राहक","Products":"उत्पाद","Categories":"श्रेणियाँ","Brands":"ब्रांड","Inventory":"इन्वेंटरी","Invoices":"चालान","Warranties":"वारंटी","Reports":"रिपोर्ट","Notifications":"सूचनाएँ","AI OCR":"एआई ओसीआर","Audit Logs":"ऑडिट लॉग","Settings":"सेटिंग्स","Main menu":"मुख्य मेनू","Preferences":"प्राथमिकताएँ","Business management":"व्यवसाय प्रबंधन","Collapse sidebar":"साइडबार छोटा करें","Shopkeeper Dashboard":"दुकानदार डैशबोर्ड","Customer Portal":"ग्राहक पोर्टल","Refresh":"रीफ्रेश करें","Refreshing...":"रीफ्रेश हो रहा है...","Create Invoice":"चालान बनाएँ","Search customers, invoices, products...":"ग्राहक, चालान और उत्पाद खोजें...","General":"सामान्य","Appearance":"दिखावट","Personalization":"निजीकरण","Privacy & Security":"गोपनीयता और सुरक्षा","Data & Export":"डेटा और निर्यात","Payments":"भुगतान","Warranty":"वारंटी","Shop / Account":"दुकान / खाता","Manage your business workspace preferences.":"अपने व्यवसाय कार्यक्षेत्र की प्राथमिकताएँ प्रबंधित करें।","Shop preferences and everyday defaults.":"दुकान की प्राथमिकताएँ और रोज़मर्रा की डिफ़ॉल्ट सेटिंग्स।","Language":"भाषा","Preferred language for your workspace.":"अपने कार्यक्षेत्र की पसंदीदा भाषा चुनें।","Date format":"दिनांक प्रारूप","Choose how dates are displayed.":"दिनांक किस तरह दिखें, चुनें।","Time format":"समय प्रारूप","Choose how times are displayed.":"समय किस तरह दिखे, चुनें।","Display currency":"मुद्रा दिखाएँ","Default landing page":"डिफ़ॉल्ट शुरुआती पृष्ठ","Choose the page to open when you enter your workspace.":"कार्यस्थल खोलने पर दिखने वाला शुरुआती पृष्ठ चुनें।","Layout density":"लेआउट घनत्व","Include standard terms & conditions":"मानक नियम और शर्तें शामिल करें","Save changes":"बदलाव सहेजें","General settings saved and applied.":"सामान्य सेटिंग्स सहेजी और लागू की गईं।","All settings":"सभी सेटिंग्स","Loading your dashboard...":"आपका डैशबोर्ड लोड हो रहा है...","Fetching your latest business data.":"आपके व्यवसाय का नवीनतम डेटा प्राप्त किया जा रहा है।","Unable to load dashboard":"डैशबोर्ड लोड नहीं हो सका","Try again":"फिर से प्रयास करें","Total invoices":"कुल चालान","Total purchase value":"कुल खरीद मूल्य","Amount still due":"बाकी देय राशि","Active warranties":"सक्रिय वारंटी","Recent purchases":"हाल की खरीदारी","Your latest invoices and transactions.":"आपके नवीनतम चालान और लेन-देन।","View all":"सभी देखें","No purchases yet":"अभी तक कोई खरीदारी नहीं","Your invoices will appear here when you make a purchase.":"खरीदारी करने पर आपके चालान यहाँ दिखाई देंगे।","Warranty overview":"वारंटी का विवरण","Paid":"भुगतान किया गया","Partially Paid":"आंशिक भुगतान","Cancelled":"रद्द","Draft":"ड्राफ्ट","Active":"सक्रिय","Expiring Soon":"जल्द समाप्त होगी","Expired":"समाप्त","No Warranty":"कोई वारंटी नहीं","English":"अंग्रेज़ी","Hindi":"हिन्दी","Comfortable":"आरामदायक","Compact":"कॉम्पैक्ट","12-hour":"12 घंटे","24-hour":"24 घंटे","My Purchases":"मेरी खरीदारी","My Bills":"मेरे बिल","Profile":"प्रोफ़ाइल","Logout":"लॉग आउट","Log out":"लॉग आउट","Search":"खोजें","Save":"सहेजें","Cancel":"रद्द करें","Loading...":"लोड हो रहा है...","No data found":"कोई डेटा नहीं मिला","Back":"वापस","All":"सभी","Status":"स्थिति","Date":"दिनांक","Amount":"राशि","Customer":"ग्राहक","Product":"उत्पाद","Payment":"भुगतान","Invoice":"चालान","Warranty details":"वारंटी विवरण","Welcome back":"वापसी पर स्वागत है","Here's an overview of your BillNest business and your latest activity.":"यहाँ आपके BillNest व्यवसाय और हाल की गतिविधियों का विवरण है।","Keep track of your purchases, invoices and warranties in one place.":"अपनी खरीदारी, चालान और वारंटी का विवरण एक ही जगह देखें।"
};
function translateHindiText(value: string): string {
  const trimmed = value.trim();
  const translated = hindiTranslations[trimmed];
  return translated ? value.replace(trimmed, translated) : value;
}
function applyEnglishTranslations(root: Node = document.body) {
  const reverse = new Map(Object.entries(hindiTranslations).map(([english, hindi]) => [hindi, english]));
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const original = node.textContent ?? "";
    const translated = reverse.get(original.trim());
    if (translated) node.textContent = original.replace(original.trim(), translated);
  }
  if (root instanceof Element) {
    for (const element of [root, ...Array.from(root.querySelectorAll("*"))]) {
      for (const attribute of ["placeholder", "title", "aria-label", "alt"]) {
        const value = element.getAttribute(attribute);
        if (value) {
          const translated = reverse.get(value.trim());
          if (translated) element.setAttribute(attribute, value.replace(value.trim(), translated));
        }
      }
    }
  }
}
function applyHindiTranslations(root: Node = document.body) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  for (const node of nodes) {
    const original = node.textContent ?? "";
    const translated = translateHindiText(original);
    if (translated !== original) node.textContent = translated;
  }
  if (root instanceof Element) {
    for (const element of [root, ...Array.from(root.querySelectorAll("*"))]) {
      for (const attribute of ["placeholder", "title", "aria-label", "alt"]) {
        const value = element.getAttribute(attribute);
        if (value) {
          const translated = translateHindiText(value);
          if (translated !== value) element.setAttribute(attribute, translated);
        }
      }
    }
  }
}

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
    const isHindi = preferences.language === "Hindi";
    document.documentElement.lang = isHindi ? "hi" : "en";
    document.documentElement.dataset.layoutDensity = preferences.layoutDensity.toLowerCase();
    document.documentElement.dataset.dateFormat = preferences.dateFormat;
    document.documentElement.dataset.timeFormat = preferences.timeFormat;
    document.documentElement.dataset.currency = preferences.currency;
    if (!isHindi) return;
    applyHindiTranslations();
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "childList") record.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) applyHindiTranslations(node);
          else if (node.nodeType === Node.TEXT_NODE) {
            const original = node.textContent ?? "";
            const translated = translateHindiText(original);
            if (translated !== original) node.textContent = translated;
          }
        });
        else if (record.type === "characterData" && record.target instanceof Text) {
          const original = record.target.textContent ?? "";
          const translated = translateHindiText(original);
          if (translated !== original) record.target.textContent = translated;
        }
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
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
