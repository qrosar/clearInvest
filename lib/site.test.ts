import { describe, expect, it } from 'vitest';
import { leadingSentences, pageMetadata } from '@/lib/site';

describe('pageMetadata', () => {
  const meta = pageMetadata({ locale: 'nl', path: '/brokers', title: 'Brokers', description: 'Kosten' });

  it('gives each page its own social card instead of the homepage one', () => {
    expect(meta.openGraph).toMatchObject({
      title: 'Brokers',
      description: 'Kosten',
      url: 'https://clearinvest.be/nl/brokers',
      images: [{ url: '/og-image-nl.png' }],
    });
    expect(meta.twitter).toMatchObject({ title: 'Brokers', images: ['/og-image-nl.png'] });
  });

  it('points the canonical at the same URL as the social card', () => {
    expect(meta.alternates?.canonical).toBe('https://clearinvest.be/nl/brokers');
  });

  it('adds the brand only when the title still fits in a search result', () => {
    const titled = (title: string) =>
      pageMetadata({ locale: 'fr', path: '', title, description: '' }).title;
    expect(titled('Glossaire')).toEqual({ absolute: 'Glossaire | ClearInvest' });
    expect(titled('x'.repeat(55))).toEqual({ absolute: 'x'.repeat(55) });
    expect(titled('À propos de ClearInvest')).toEqual({ absolute: 'À propos de ClearInvest' });
  });
});

describe('leadingSentences', () => {
  it('keeps whole sentences up to the limit', () => {
    expect(leadingSentences('One two. Three four. Five.', 20)).toBe('One two. Three four.');
  });

  it('keeps the first sentence even when it is over the limit', () => {
    expect(leadingSentences('A long first sentence. Next.', 5)).toBe('A long first sentence.');
  });
});
