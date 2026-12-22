/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import Person from '@/components/Person'
import { Credits, Gold, Out, tie } from '@/components/Words'
import { words as who } from '@/scenes/02-athens/copy'
import { words as louvre } from '@/scenes/09-louvre/copy'
import { links, share } from '../site'

const title = 'Every project and job, in plain text'
const description = 'The plain version of Abdelaziz Brahmi’s site. AI engineer and founder in London: Vitruvius, Needle at Thrad, Nordlys Labs and the rest, with dates and links.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/catalogue' },
  openGraph: { type: 'profile', locale: 'en_GB', siteName: 'Abdelaziz Brahmi', url: '/catalogue', title, description, images: [share], firstName: 'Abdelaziz', lastName: 'Brahmi' },
  twitter: { card: 'summary_large_image', title, description, images: [share] },
}

export const viewport: Viewport = { themeColor: '#152157', colorScheme: 'light' }

type Work = { title: string; when: string; medium: string; role: string; text: string; how?: string; link?: ReactNode }

const works: Work[] = [
  {
    title: 'Vitruvius', when: '2026', medium: 'A team of AI agents, for Mac and Windows', role: 'Founder',
    text: 'Buildings get built twice now: first as a detailed 3D model, then for real. Architects call the model BIM. Vitruvius is a team of AI agents that draws it with you. Version 1.0 was announced on 22\u00a0December\u00a02026.',
    how: 'A lead agent plans the job and shares it out. Builders each take a floor or a zone, and work at the same time. Checkers review the result before it reaches you, and you accept or reject every part.',
    link: <Out href={links.vitruvius}>tryvitrivius.com</Out>,
  },
  {
    title: 'Needle', when: 'Made at Thrad', medium: 'An AI agent', role: 'Forward deployed AI engineer',
    text: 'An account manager is the person who looks after a company’s customers. Needle is an AI agent that does that work. I built it at Thrad, where I’ve been since December\u00a02025.',
  },
  {
    title: 'Mixture of Models', when: 'Made at Nordlys Labs, 2025 to 2026', medium: 'A router for AI models', role: 'Founding head of operations',
    text: 'Every AI model is better at some things than at others. This router sends each question to the model that answers it best. Nordlys is Norwegian for northern lights.',
    link: <span>nordlyslabs.com</span>,
  },
]

const sketches = ['HyperSwarm', 'Architect-Arena', 'Voynich-manuscript', 'Gymbro', 'Aurora-AI', 'Multi-Agent RL']

type Entry = { when: string; title: string; role: string; text?: string }

const years: { year: string; entries: Entry[] }[] = [
  {
    year: '2026', entries: [
      { when: '22 December', title: 'Vitruvius 1.0', role: 'Founder', text: 'Announced for Mac and Windows.' },
      { when: 'May to now', title: 'Security Builders Club', role: 'Executive board member and judge', text: 'Hackathons with SAP and Cursor.' },
    ],
  },
  {
    year: '2025', entries: [
      { when: 'December to now', title: 'Thrad', role: 'Forward deployed AI engineer', text: 'Built Needle, an AI account manager.' },
      { when: 'December to now', title: 'London Systems Club', role: 'Chief marketing officer' },
      { when: 'November to June 2026', title: 'Nordlys Labs', role: 'Founding head of operations', text: 'A router that sends each question to the right AI model.' },
      { when: 'October to April 2026', title: 'PyTorch', role: 'Contributor', text: 'The open-source toolkit that much of today’s AI is built with.' },
      { when: 'Until December', title: 'MetaSahra', role: 'AI and software engineer' },
    ],
  },
  {
    year: 'Studies', entries: [
      { when: 'Degree', title: 'Artificial Intelligence and Computer Science', role: 'BSc, Royal Holloway, University of London' },
      { when: 'Research', title: 'AI security', role: 'Research assistant, Royal Holloway, University of London' },
    ],
  },
]

export default function Catalogue() {
  return (
    <main id="main" className="book">
      <header className="cover">
        <p className="kicker">Catalogue</p>
        <h1>Abdelaziz Brahmi</h1>
        <div className="front">
          <p className="say">{tie(who.facts.line)}</p>
          <p>I’m the founder of Vitruvius and a forward deployed AI engineer at Thrad. This is the plain version of my site, with every project and job as text. <a href="/">The ten paintings are next{'\u00a0'}door.</a></p>
          <nav aria-label="Contents">
            <ul>
              <li><a href="#works">Works</a></li>
              <li><a href="#chronology">Chronology</a></li>
              <li><Out href={links.linkedin}>LinkedIn</Out></li>
              <li><Out href={links.github}>GitHub</Out></li>
            </ul>
          </nav>
        </div>
      </header>

      <section id="works" aria-labelledby="h-works">
        <h2 id="h-works">Works</h2>
        <ol className="works">
          {works.map(w => (
            <li key={w.title}>
              <h3>{w.title}</h3>
              <div className="text"><p>{tie(w.text)}</p>{w.how && <p>{tie(w.how)}</p>}</div>
              <p className="wall"><span>{w.when}</span><span>{w.medium}</span><span>{w.role}</span>{w.link}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="stores" aria-label="More projects">
        <div>
          <h2>Side projects</h2>
          <p>{tie('Everything else, one line each.')}</p>
          <ul>{louvre.facts.list.map(l => <li key={l.name}>{l.name}<p>{tie(l.line)}</p></li>)}</ul>
        </div>
        <div>
          <h2>Sketchbook</h2>
          <p>Code that anyone can read, on <Out href={links.github}>my{'\u00a0'}GitHub</Out>.</p>
          <ul>{sketches.map(n => <li key={n}>{n}</li>)}</ul>
        </div>
      </section>

      <section id="chronology" aria-labelledby="h-chronology">
        <h2 id="h-chronology">Chronology</h2>
        {years.map(y => (
          <section className="year" key={y.year}>
            <h3>{y.year}</h3>
            <ul>
              {y.entries.map(e => (
                <li key={e.title}>
                  <p>{e.when}</p>
                  <div><h4>{e.title}</h4><p><b>{e.role}</b></p>{e.text && <p>{tie(e.text)}</p>}</div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>

      <footer className="back">
        <h2>Come and say hello</h2>
        <ul>
          <li><Out href={links.linkedin}>Write to me on LinkedIn</Out></li>
          <li><Out href={links.github}>Read my code on GitHub</Out></li>
          <li><a href="/"><Gold>See the p*ai*ntings</Gold></a></li>
        </ul>
        <div className="colophon"><Credits /><p>Set in IM Fell Double Pica and Hanken{'\u00a0'}Grotesk.</p></div>
      </footer>
      <Person />
    </main>
  )
}
