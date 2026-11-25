import { categories } from '@entities/category';
import { locations } from '@entities/location';
import {
  createProviderId,
  isPhotoType,
  parseSubmission,
  photoExtension,
  SUBMISSION_LIMITS,
  type Submission,
  type SubmissionDraft,
} from '@features/submitProvider/model/submission';
import { getAdminSupabase } from '@shared/api/supabase/admin';
import { PROVIDER_PHOTO_BUCKET } from '@shared/config';

type StoredPhoto = { src: string; alt: string };

const json = (body: { ok: boolean; message?: string }, status = 200) => Response.json(body, { status });

const text = (form: FormData, key: string): string => {
  const value = form.get(key);
  return typeof value === 'string' ? value : '';
};

const toRow = (id: string, submission: Submission, photos: StoredPhoto[]) => ({
  id,
  name: submission.name,
  category_id: submission.categoryId,
  locations: submission.locations,
  description: submission.description,
  about: submission.about ?? null,
  photos,
  services: submission.services,
  price_from: submission.priceFrom ?? null,
  languages: submission.languages,
  contacts: submission.contacts,
  added_at: new Date().toISOString().slice(0, 10),
  status: 'pending' as const,
});

const uploadPhotos = async (
  admin: NonNullable<ReturnType<typeof getAdminSupabase>>,
  id: string,
  files: readonly File[],
  name: string,
): Promise<{ ok: true; photos: StoredPhoto[]; paths: string[] } | { ok: false }> => {
  const photos: StoredPhoto[] = [];
  const paths: string[] = [];

  for (const [index, file] of files.entries()) {
    if (!isPhotoType(file.type)) {
      return { ok: false };
    }
    const path = `${id}/${index + 1}.${photoExtension(file.type)}`;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const { error } = await admin.storage.from(PROVIDER_PHOTO_BUCKET).upload(path, bytes, {
      contentType: file.type,
      upsert: false,
    });
    if (error) {
      console.error('photo upload failed', error);
      if (paths.length > 0) {
        await admin.storage.from(PROVIDER_PHOTO_BUCKET).remove(paths);
      }
      return { ok: false };
    }
    paths.push(path);
    photos.push({
      src: admin.storage.from(PROVIDER_PHOTO_BUCKET).getPublicUrl(path).data.publicUrl,
      alt: `${name} — фото ${index + 1}`,
    });
  }

  return { ok: true, photos, paths };
};

export async function POST(request: Request) {
  const admin = getAdminSupabase();
  if (!admin) {
    return json({ ok: false, message: 'Форма ще не підключена. Напишіть нам у Telegram.' }, 503);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, message: 'Не вдалося прочитати форму.' }, 400);
  }

  // Filled only by bots; the field is hidden from people.
  if (text(form, 'company') !== '') {
    return json({ ok: true });
  }

  const draft: SubmissionDraft = {
    name: text(form, 'name'),
    categoryId: text(form, 'categoryId'),
    locations: form.getAll('locations').filter((item): item is string => typeof item === 'string'),
    description: text(form, 'description'),
    about: text(form, 'about'),
    services: text(form, 'services'),
    priceFrom: text(form, 'priceFrom'),
    languages: form.getAll('languages').filter((item): item is string => typeof item === 'string'),
    telegram: text(form, 'telegram'),
    whatsapp: text(form, 'whatsapp'),
    phone: text(form, 'phone'),
    instagram: text(form, 'instagram'),
    website: text(form, 'website'),
    consent: text(form, 'consent') === 'on' || text(form, 'consent') === 'true',
  };

  const parsed = parseSubmission(draft, {
    categoryIds: categories.map((category) => category.id),
    locationIds: locations.map((location) => location.id),
  });
  if (!parsed.ok) {
    return json({ ok: false, message: parsed.message }, 400);
  }

  const files = form.getAll('photos').filter((item): item is File => item instanceof File && item.size > 0);
  if (files.length > SUBMISSION_LIMITS.photos) {
    return json({ ok: false, message: `Можна додати до ${SUBMISSION_LIMITS.photos} фото.` }, 400);
  }
  for (const file of files) {
    if (!isPhotoType(file.type) || file.size > SUBMISSION_LIMITS.photoBytes) {
      return json({ ok: false, message: 'Кожне фото має бути JPG, PNG або WebP, уже стиснуте.' }, 400);
    }
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const id = createProviderId(parsed.value.name);
    const uploaded = await uploadPhotos(admin, id, files, parsed.value.name);
    if (!uploaded.ok) {
      return json({ ok: false, message: 'Не вдалося зберегти фото. Спробуйте ще раз.' }, 500);
    }

    const { error } = await admin.from('providers').insert(toRow(id, parsed.value, uploaded.photos));
    if (!error) {
      return json({ ok: true });
    }

    if (uploaded.paths.length > 0) {
      await admin.storage.from(PROVIDER_PHOTO_BUCKET).remove(uploaded.paths);
    }
    if (error.code !== '23505') {
      console.error('submission insert failed', error);
      return json(
        { ok: false, message: 'Не вдалося зберегти оголошення. Спробуйте ще раз або напишіть нам у Telegram.' },
        500,
      );
    }
  }

  return json({ ok: false, message: 'Не вдалося зберегти оголошення. Спробуйте ще раз.' }, 500);
}
