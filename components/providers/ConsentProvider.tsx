'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';

export interface ConsentState {
  hasDecided: boolean;
  necessary: true;
  analytics: boolean;
  advertising: boolean;
  updatedAt: string | null;
  source: 'builtin' | 'tcf-cmp';
}

const CONSENT_STORAGE_KEY = 'toolbox_consent_v1';
const CONSENT_COOKIE_NAME = 'toolbox_consent_pref';

const DEFAULT_CONSENT: ConsentState = {
  hasDecided: false,
  necessary: true,
  analytics: false,
  advertising: false,
  updatedAt: null,
  source: 'builtin',
};

let cachedRaw: string | null = null;
let cachedParsed: ConsentState = DEFAULT_CONSENT;
const consentListeners = new Set<() => void>();

function notifyConsentListeners() {
  consentListeners.forEach((l) => l());
}

function subscribeConsent(cb: () => void) {
  consentListeners.add(cb);
  if (typeof window !== 'undefined') {
    const onStorage = (e: StorageEvent) => {
      if (e.key === CONSENT_STORAGE_KEY) {
        cachedRaw = null;
        cb();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      consentListeners.delete(cb);
      window.removeEventListener('storage', onStorage);
    };
  }
  return () => {
    consentListeners.delete(cb);
  };
}

function getConsentSnapshot(): ConsentState {
  if (typeof window === 'undefined') return DEFAULT_CONSENT;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = DEFAULT_CONSENT;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    cachedParsed = {
      hasDecided: Boolean(parsed.hasDecided),
      necessary: true,
      analytics: Boolean(parsed.analytics),
      advertising: Boolean(parsed.advertising),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
      source: parsed.source === 'tcf-cmp' ? 'tcf-cmp' : 'builtin',
    };
    return cachedParsed;
  } catch {
    return DEFAULT_CONSENT;
  }
}

function getConsentServerSnapshot(): ConsentState {
  return DEFAULT_CONSENT;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __tcfapi?: (
      command: string,
      version: number,
      callback: (tcData: TcfData | null, success: boolean) => void
    ) => void;
  }
}

interface TcfData {
  eventStatus?: string;
  gdprApplies?: boolean;
  purpose?: {
    consents?: Record<number, boolean>;
  };
}

function pushGoogleConsentUpdate(state: ConsentState) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtagProxy(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }
  window.gtag('consent', 'update', {
    ad_storage: state.advertising ? 'granted' : 'denied',
    ad_user_data: state.advertising ? 'granted' : 'denied',
    ad_personalization: state.advertising ? 'granted' : 'denied',
    analytics_storage: state.analytics ? 'granted' : 'denied',
  });
}

function writeConsentStorage(next: ConsentState) {
  if (typeof window === 'undefined') return;
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedParsed = next;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, serialized);
  } catch {
    // ignore storage quota errors
  }
  try {
    const cookieVal = encodeURIComponent(
      JSON.stringify({ a: next.analytics ? 1 : 0, ad: next.advertising ? 1 : 0 })
    );
    document.cookie = `${CONSENT_COOKIE_NAME}=${cookieVal}; path=/; max-age=15552000; SameSite=Lax`;
  } catch {
    // ignore cookie errors
  }
  pushGoogleConsentUpdate(next);
  notifyConsentListeners();
}

interface ConsentContextValue {
  consent: ConsentState;
  preferencesOpen: boolean;
  tcfCmpDetected: boolean;
  openPreferences: () => void;
  closePreferences: () => void;
  acceptAll: () => void;
  rejectAll: () => void;
  savePreferences: (prefs: { analytics: boolean; advertising: boolean }) => void;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getConsentServerSnapshot
  );
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [tcfCmpDetected, setTcfCmpDetected] = useState(false);

  // Sync Google Consent Mode & optional Google-certified IAB TCF v2.2 CMP
  useEffect(() => {
    if (consent.hasDecided) {
      pushGoogleConsentUpdate(consent);
    }

    if (typeof window !== 'undefined' && typeof window.__tcfapi === 'function') {
      window.__tcfapi('addEventListener', 2, (tcData, success) => {
        if (!success || !tcData) return;
        setTcfCmpDetected(true);
        if (tcData.eventStatus === 'useractioncomplete' || tcData.eventStatus === 'tcloaded') {
          const consents = tcData.purpose?.consents ?? {};
          // IAB TCF Purpose 1 (Store/access info) & Purpose 3/4 (Ad personalization/selection)
          const hasAdConsent = tcData.gdprApplies === false ? true : Boolean(consents[1]);
          const hasAnalyticsConsent = tcData.gdprApplies === false ? true : Boolean(consents[8] || consents[10]);
          writeConsentStorage({
            hasDecided: true,
            necessary: true,
            analytics: hasAnalyticsConsent,
            advertising: hasAdConsent,
            updatedAt: new Date().toISOString(),
            source: 'tcf-cmp',
          });
        }
      });
    }
  }, [consent]);

  const acceptAll = useCallback(() => {
    writeConsentStorage({
      hasDecided: true,
      necessary: true,
      analytics: true,
      advertising: true,
      updatedAt: new Date().toISOString(),
      source: 'builtin',
    });
    setPreferencesOpen(false);
  }, []);

  const rejectAll = useCallback(() => {
    writeConsentStorage({
      hasDecided: true,
      necessary: true,
      analytics: false,
      advertising: false,
      updatedAt: new Date().toISOString(),
      source: 'builtin',
    });
    setPreferencesOpen(false);
  }, []);

  const savePreferences = useCallback((prefs: { analytics: boolean; advertising: boolean }) => {
    writeConsentStorage({
      hasDecided: true,
      necessary: true,
      analytics: Boolean(prefs.analytics),
      advertising: Boolean(prefs.advertising),
      updatedAt: new Date().toISOString(),
      source: 'builtin',
    });
    setPreferencesOpen(false);
  }, []);

  const openPreferences = useCallback(() => setPreferencesOpen(true), []);
  const closePreferences = useCallback(() => setPreferencesOpen(false), []);

  return (
    <ConsentContext.Provider
      value={{
        consent,
        preferencesOpen,
        tcfCmpDetected,
        openPreferences,
        closePreferences,
        acceptAll,
        rejectAll,
        savePreferences,
      }}
    >
      {children}
    </ConsentContext.Provider>
  );
}

export function useConsent() {
  const ctx = useContext(ConsentContext);
  if (!ctx) {
    throw new Error('useConsent must be used within ConsentProvider');
  }
  return ctx;
}
