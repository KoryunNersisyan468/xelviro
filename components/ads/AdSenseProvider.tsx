'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import {
  DEFAULT_ADVERTISING_CONFIG,
  isPathExcludedFromAds,
  isValidCmpScriptUrl,
  isValidGaMeasurementId,
  isValidGtmId,
  isValidPublisherId,
  type AdvertisingConfig,
} from '@/lib/advertising/config';
import { useConsent } from '@/components/providers/ConsentProvider';

interface AdvertisingContextValue {
  config: AdvertisingConfig;
  loaded: boolean;
  adsAllowedOnCurrentRoute: boolean;
  adsenseScriptLoaded: boolean;
}

const AdvertisingContext = createContext<AdvertisingContextValue>({
  config: DEFAULT_ADVERTISING_CONFIG,
  loaded: false,
  adsAllowedOnCurrentRoute: false,
  adsenseScriptLoaded: false,
});

export function AdSenseProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const { consent } = useConsent();
  const [config, setConfig] = useState<AdvertisingConfig>(DEFAULT_ADVERTISING_CONFIG);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/advertising/config', { cache: 'no-store' })
      .then(async (res) => {
        if (!active || !res.ok) return;
        const json = (await res.json()) as { config?: AdvertisingConfig };
        if (json.config) {
          setConfig(json.config);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const publisherValid = isValidPublisherId(config.publisherId);
  const pathExcluded = isPathExcludedFromAds(pathname, config);
  const consentSatisfied = !config.requireConsent || consent.advertising;

  const adsAllowedOnCurrentRoute =
    loaded && config.enabled && publisherValid && !pathExcluded && consentSatisfied;

  const cmpScriptUrl = (process.env.NEXT_PUBLIC_CMP_SCRIPT_URL || '').trim();
  const gaId = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '').trim();
  const gtmId = (process.env.NEXT_PUBLIC_GTM_ID || '').trim();
  const analyticsAllowed = loaded && isValidGaMeasurementId(gaId) && consent.analytics;
  const gtmAllowed = loaded && isValidGtmId(gtmId) && consent.analytics;

  return (
    <AdvertisingContext.Provider
      value={{
        config,
        loaded,
        adsAllowedOnCurrentRoute,
        adsenseScriptLoaded: adsAllowedOnCurrentRoute,
      }}
    >
      {/* Load optional Google-certified CMP script when configured by operator */}
      {isValidCmpScriptUrl(cmpScriptUrl) ? (
        <Script src={cmpScriptUrl} strategy="beforeInteractive" />
      ) : null}

      {/* Official Google AdSense script loads ONLY when enabled, publisher valid, route allowed, AND advertising consent satisfied */}
      {adsAllowedOnCurrentRoute ? (
        <Script
          id="toolbox-adsense-sdk"
          async
          strategy="afterInteractive"
          crossOrigin="anonymous"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
            config.publisherId
          )}`}
        />
      ) : null}

      {/* Optional Google Analytics 4 loads and initializes ONLY after explicit analytics consent */}
      {analyticsAllowed ? (
        <>
          <Script
            id="toolbox-ga-sdk"
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
          />
          <Script id="toolbox-ga-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', ${JSON.stringify(
              gaId
            )}, { anonymize_ip: true });`}
          </Script>
        </>
      ) : null}

      {/* Optional Google Tag Manager loads ONLY after analytics consent */}
      {gtmAllowed ? (
        <Script id="toolbox-gtm-sdk" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(i)+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(
            gtmId
          )});`}
        </Script>
      ) : null}

      {children}
    </AdvertisingContext.Provider>
  );
}

export function useAdvertising() {
  return useContext(AdvertisingContext);
}
