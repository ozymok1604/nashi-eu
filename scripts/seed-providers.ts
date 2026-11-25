// Copies the checked-in catalog into Supabase. Safe to run again: rows are updated and photos overwritten.
// Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local.
import { createClient } from '@supabase/supabase-js';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { providers } from '../src/entities/provider/model/providers.const.ts';

const BUCKET = 'provider-photos';

const loadEnvFile = (filename: string) => {
  const fullPath = path.join(process.cwd(), filename);
  if (!existsSync(fullPath)) {
    return;
  }
  for (const line of readFileSync(fullPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const separator = trimmed.indexOf('=');
    if (separator === -1) {
      continue;
    }
    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
};

const contentType = (src: string): string => {
  if (src.endsWith('.webp')) {
    return 'image/webp';
  }
  if (src.endsWith('.png')) {
    return 'image/png';
  }
  return 'image/jpeg';
};

const seed = async () => {
  loadEnvFile('.env.local');
  loadEnvFile('.env');

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !secretKey) {
    console.error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local');
    process.exit(1);
  }

  const supabase = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  for (const provider of providers) {
    const photos = [];
    for (const photo of provider.photos ?? []) {
      if (photo.src.startsWith('http://') || photo.src.startsWith('https://')) {
        photos.push(photo);
        continue;
      }

      const relative = photo.src.replace(/^\//, '');
      const storagePath = relative.replace(/^providers\//, '');
      const bytes = readFileSync(path.join(process.cwd(), 'public', relative));
      const { error } = await supabase.storage.from(BUCKET).upload(storagePath, bytes, {
        contentType: contentType(photo.src),
        upsert: true,
      });
      if (error) {
        throw new Error(`${provider.id} photo ${photo.src}: ${error.message}`);
      }
      photos.push({
        src: supabase.storage.from(BUCKET).getPublicUrl(storagePath).data.publicUrl,
        alt: photo.alt,
      });
    }

    const { error } = await supabase.from('providers').upsert(
      {
        id: provider.id,
        name: provider.name,
        category_id: provider.categoryId,
        locations: [...provider.locations],
        description: provider.description,
        about: provider.about ?? null,
        photos,
        services: provider.services ?? [],
        price_from: provider.priceFrom ?? null,
        rating: provider.rating ?? null,
        reviews_count: provider.reviewsCount ?? null,
        languages: provider.languages ?? [],
        contacts: provider.contacts,
        added_at: provider.addedAt,
        status: 'published',
      },
      { onConflict: 'id' },
    );
    if (error) {
      throw new Error(`${provider.id}: ${error.message}`);
    }
    console.log(`seeded ${provider.id}`);
  }
};

seed().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
