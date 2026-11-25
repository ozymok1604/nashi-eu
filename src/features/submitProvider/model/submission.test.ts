// Run with `npm test` (Node's built-in test runner with native TypeScript type stripping).
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { parseSubmission, slugifyName } from './submission.ts';
import type { SubmissionDraft } from './submission.ts';

const lists = { categoryIds: ['beauty', 'other'], locationIds: ['split', 'zagreb'] };

const validDraft = (overrides: Partial<SubmissionDraft> = {}): SubmissionDraft => ({
  name: 'Олена',
  categoryId: 'beauty',
  locations: ['split'],
  description: 'Манікюр і педикюр з покриттям гель-лаком у Спліті.',
  about: '',
  services: 'манікюр, педикюр',
  priceFrom: 'від 25 €',
  languages: ['українська'],
  telegram: '@olena',
  whatsapp: '',
  phone: '',
  instagram: '',
  website: '',
  consent: true,
  ...overrides,
});

describe('parseSubmission', () => {
  it('accepts a card and strips the @ from Telegram', () => {
    const result = parseSubmission(validDraft(), lists);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.value.contacts.telegram, 'olena');
      assert.deepEqual(result.value.services, ['манікюр', 'педикюр']);
      assert.deepEqual(result.value.languages, ['українська']);
      assert.deepEqual(result.value.locations, ['split']);
    }
  });

  it('rejects a card without a contact', () => {
    const result = parseSubmission(validDraft({ telegram: '  ' }), lists);
    assert.equal(result.ok, false);
  });

  it('rejects a missing consent', () => {
    const result = parseSubmission(validDraft({ consent: false }), lists);
    assert.equal(result.ok, false);
  });

  it('rejects an unknown town', () => {
    const result = parseSubmission(validDraft({ locations: ['paris'] }), lists);
    assert.equal(result.ok, false);
  });
});

describe('slugifyName', () => {
  it('transliterates a Ukrainian name and keeps latin words', () => {
    assert.equal(slugifyName('Інеса'), 'inesa');
    assert.equal(slugifyName('Welcome to Croatia'), 'welcome-to-croatia');
  });
});
