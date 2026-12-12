import { expect, test } from 'vitest'
import { newsPosting } from './news-posting'

const news = {
  slug: 'travaux',
  title: 'Fermé pour travaux',
  text: 'Réouverture le 18.',
  published: '2026-12-12T10:00:00+00:00',
  bannerUntil: '2027-01-18',
}

test('NewsPostingNamesTheSalonAsPublisher', () => {
  expect(newsPosting(news, new URL('https://sccoiffure83.fr'))).toEqual({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: 'Fermé pour travaux',
    datePublished: '2026-12-12T10:00:00+00:00',
    url: 'https://sccoiffure83.fr/actus/travaux',
    publisher: { '@type': 'HairSalon', name: 'SC Coiffure', url: 'https://sccoiffure83.fr/' },
  })
})
