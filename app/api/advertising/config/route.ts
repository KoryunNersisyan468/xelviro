import { NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import { readStore } from '@/lib/server/store';
import {
  isValidCmpScriptUrl,
  isValidGaMeasurementId,
  isValidPublisherId,
  resolveEffectiveAdvertisingConfig,
} from '@/lib/advertising/config';

export const dynamic = 'force-dynamic';

export async function GET() {
  const store = await readStore();
  const effective = resolveEffectiveAdvertisingConfig(store.advertisingConfig);

  let adsTxtHasPublisherRecord = false;
  try {
    const raw = await fs.readFile(path.join(process.cwd(), 'public', 'ads.txt'), 'utf8');
    const lines = raw
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith('#'));
    adsTxtHasPublisherRecord = lines.some((l) => /google\.com,\s*pub-\d{16},\s*DIRECT/i.test(l));
  } catch {
    adsTxtHasPublisherRecord = false;
  }

  return NextResponse.json({
    config: effective,
    status: {
      publisherIdValid: isValidPublisherId(effective.publisherId),
      adsTxtConfigured: adsTxtHasPublisherRecord,
      cmpConfigured: isValidCmpScriptUrl(process.env.NEXT_PUBLIC_CMP_SCRIPT_URL || ''),
      gaConfigured: isValidGaMeasurementId(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || ''),
    },
  });
}
