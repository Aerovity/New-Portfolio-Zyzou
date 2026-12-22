/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
import { home, links } from '@/app/site'

const id = `${home}/#person`, org = (name: string, type = 'Organization') => ({ '@type': type, name })

/** Tells search engines who this is, in their own format. */
const data = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  mainEntity: {
    '@type': 'Person',
    '@id': id,
    name: 'Abdelaziz Brahmi',
    url: home,
    description: 'AI engineer and founder in London.',
    jobTitle: ['Founder', 'Forward deployed AI engineer'],
    worksFor: [{ ...org('Vitruvius'), url: links.vitruvius, founder: { '@id': id } }, org('Thrad')],
    affiliation: [org('Security Builders Club'), org('London Systems Club'), org('Royal Holloway', 'CollegeOrUniversity')],
    homeLocation: { '@type': 'City', name: 'London' },
    sameAs: [links.linkedin, links.github],
  },
}

export default function Person() {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
