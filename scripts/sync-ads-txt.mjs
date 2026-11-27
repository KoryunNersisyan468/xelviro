#!/usr/bin/env node
/**
 * Syncs public/ads.txt from NEXT_PUBLIC_ADSENSE_PUBLISHER_ID when a real
 * ca-pub-XXXXXXXXXXXXXXXX identifier is configured in the build environment.
 * Leaves the safe template untouched if no valid publisher ID is present.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const rawPubId = (process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID || '').trim();
const match = /^ca-(pub-\d{16})$/.exec(rawPubId);
const targetPath = path.join(process.cwd(), 'public', 'ads.txt');

if (!match) {
  console.log('[sync-ads-txt] No valid NEXT_PUBLIC_ADSENSE_PUBLISHER_ID configured; keeping public/ads.txt template.');
  process.exit(0);
}

const publisherRecordId = match[1];
const content = `# Authorized Digital Sellers for Xelviro
# Generated from NEXT_PUBLIC_ADSENSE_PUBLISHER_ID
google.com, ${publisherRecordId}, DIRECT, f08c47fec0942fa0
`;

await fs.writeFile(targetPath, content, 'utf8');
console.log(`[sync-ads-txt] Updated public/ads.txt for ${publisherRecordId}.`);
