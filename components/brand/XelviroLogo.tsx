import React from 'react';
import Image from 'next/image';

interface XelviroLogoProps {
  variant?: 'header' | 'footer' | 'mark';
  className?: string;
}

/**
 * Official XELVIRO brand emblem and wordmark.
 * Renders verbatim transparent PNG cutouts derived directly from the official brand image
 * with true alpha transparency (no artificial white or dark rectangular box behind the logo).
 * Preserves the exact four-part X/spark emblem, blue side blocks, proportions, and wordmark.
 */
export function XelviroLogo({ variant = 'header', className = '' }: XelviroLogoProps) {
  if (variant === 'mark') {
    return (
      <span className={`inline-flex items-center shrink-0 ${className}`}>
        <Image
          src="/brand/xelviro-mark.png"
          alt="XELVIRO"
          width={452}
          height={283}
          referrerPolicy="no-referrer"
          className="block dark:hidden h-8 w-auto select-none object-contain"
        />
        <Image
          src="/brand/xelviro-mark-dark.png"
          alt="XELVIRO"
          width={452}
          height={283}
          referrerPolicy="no-referrer"
          className="hidden dark:block h-8 w-auto select-none object-contain"
        />
      </span>
    );
  }

  if (variant === 'footer') {
    return (
      <span className={`inline-flex items-center shrink-0 ${className}`}>
        <Image
          src="/brand/xelviro-logo-full.png"
          alt="XELVIRO — Tools · AI · Workspace"
          width={1139}
          height={575}
          referrerPolicy="no-referrer"
          className="block dark:hidden h-12 w-auto select-none object-contain"
        />
        <Image
          src="/brand/xelviro-logo-full-dark.png"
          alt="XELVIRO — Tools · AI · Workspace"
          width={1139}
          height={575}
          referrerPolicy="no-referrer"
          className="hidden dark:block h-12 w-auto select-none object-contain"
        />
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center shrink-0 ${className}`}>
      {/* Desktop & tablet: exact full official emblem + XELVIRO wordmark + subtitle */}
      <Image
        src="/brand/xelviro-logo-full.png"
        alt="XELVIRO — Tools · AI · Workspace"
        width={1139}
        height={575}
        priority
        referrerPolicy="no-referrer"
        className="hidden sm:block dark:hidden h-10 w-auto select-none object-contain"
      />
      <Image
        src="/brand/xelviro-logo-full-dark.png"
        alt="XELVIRO — Tools · AI · Workspace"
        width={1139}
        height={575}
        priority
        referrerPolicy="no-referrer"
        className="hidden dark:sm:block h-10 w-auto select-none object-contain"
      />
      {/* Compact mobile viewports: exact standalone transparent four-part X/spark emblem */}
      <Image
        src="/brand/xelviro-mark.png"
        alt="XELVIRO"
        width={452}
        height={283}
        priority
        referrerPolicy="no-referrer"
        className="block sm:hidden dark:hidden h-7 w-auto select-none object-contain"
      />
      <Image
        src="/brand/xelviro-mark-dark.png"
        alt="XELVIRO"
        width={452}
        height={283}
        priority
        referrerPolicy="no-referrer"
        className="hidden dark:block dark:sm:hidden h-7 w-auto select-none object-contain"
      />
    </span>
  );
}
