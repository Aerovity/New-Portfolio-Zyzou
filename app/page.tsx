/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
import { Fragment, type CSSProperties, type ReactNode } from 'react'
import Index from '@/components/Index'
import Person from '@/components/Person'
import Stage from '@/components/Stage'
import { Gold, Label, Out, tie } from '@/components/Words'
import shots from '@/public/art/03/shots/shots.json'
import { asset } from '@/engine/art'
import { words as opening } from '@/scenes/01-opening/copy'
import { words as who } from '@/scenes/02-athens/copy'
import * as vitruvius from '@/scenes/03-vitruvius/copy'
import { words as thrad } from '@/scenes/04-wanderer/copy'
import { words as before } from '@/scenes/05-cowboy/copy'
import { words as watch } from '@/scenes/06-nightwatch/copy'
import { words as nordlys } from '@/scenes/07-aurora/copy'
import { words as path } from '@/scenes/08-youth/copy'
import { words as works } from '@/scenes/09-louvre/copy'
import { words as contact } from '@/scenes/10-campfire/copy'
import { rooms, type Painting } from './scenes'
import { links } from './site'

// Holds the still pictures back for a moment on devices that can run the engine, so they don't flash up just before the paint starts.
// If the engine hasn't put `live` on <html> by then, the stills come in and the page is complete without it.
// It also starts the first painting's downloads at once, beside the engine's own code instead of after it (engine/art.ts picks them up from `early`).
const soon = `(function(h){if(!window.WebGL2RenderingContext||!window.DecompressionStream||matchMedia('(prefers-reduced-motion:reduce)').matches)return;h.add('soon');window.late=setTimeout(function(){h.remove('soon')},4000);var t=Math.min(innerWidth,innerHeight)<600||navigator.deviceMemory===2?'-s':'',e=window.early={};['brush.webp','01/strokes'+t+'.json','01/strokes'+t+'.bin','01/guide.webp','01/paint'+t+'.avif','01/back'+t+'.avif'].forEach(function(f,i){var u='/art/'+f+'${asset('')}';e[u]=fetch(u,i>2?{priority:'low'}:{}).then(function(r){if(!r.ok)throw 0;return r.blob()});e[u].catch(function(){})})})(document.documentElement.classList)`

/** Words that show between two moments of their scene. The engine fades them. */
function Cap({ at, className = '', children }: { at: readonly [number, number]; className?: string; children?: ReactNode }) {
  return <div className={`cap ${className}`} data-from={at[0]} data-to={at[1]}>{children}</div>
}

/** The still picture is only for the page without the engine: a lazy picture that isn't shown is never fetched. What it shows is a sentence, so screen readers get it either way. */
function Picture({ of }: { of: Painting }) {
  return <>
    <p className="sr">{of.alt}</p>
    <div className="still"><img src={of.still} alt="" loading="lazy" decoding="async" /></div>
    <Cap at={of.at} className="label"><Label title={of.title} by={`${of.painter}, ${of.year}`} place={of.museum} /></Cap>
  </>
}

/** One painting and the words that go with it. Order, lengths and pictures are in scenes.ts. */
function Scene({ id, first, children }: { id: string; first?: { at: readonly [number, number]; line: string }; children: ReactNode }) {
  const { dir, screens, name, painting } = rooms.find(r => r.id === id)!
  return (
    <section className={painting.ratio < 1 ? 'scene upright' : 'scene'} id={id} data-scene={dir} style={{ '--screens': screens, '--ratio': painting.ratio } as CSSProperties} aria-label={name}>
      <div className="pin">
        {id !== 'opening' && <Picture of={painting} />}
        {first && <Cap at={first.at} className="first corner"><h2 className="say">{tie(first.line)}</h2></Cap>}
        {children}
      </div>
    </section>
  )
}

const Names = ({ of }: { of: readonly { name: string; line: string }[] }) => <ul className="names">{of.map(n => <li key={n.name}><h3>{n.name}</h3><p>{tie(n.line)}</p></li>)}</ul>

// How wide each picture hangs (see .gallery in globals.css). On phones `changes` shows only its right part, so it needs all its pixels
const upright = '(max-aspect-ratio: 9/10)', sizes = { changes: `${upright} 1200px, 56vw`, plan: `${upright} 88vw, 21vw`, floors: `${upright} 88vw, 31vw`, night: `${upright} 88vw, 44vw` }

/** The gallery wall: four screenshots, hung like paintings. */
function Gallery() {
  const { title, note, alt } = vitruvius.gallery, at = '/art/03/shots/'
  return (
    <section className="gallery" id="gallery" aria-label="Pictures of Vitruvius">
      <header><h2>{title}</h2><p className="wall">{note}</p></header>
      <div className="hang">
        {Object.entries(alt).map(([name, text]) => {
          const s = shots.find(q => q.file.startsWith(name))!
          return (
            <figure key={name} className={name}>
              <div className="frame"><img src={at + s.file} srcSet={`${at}${s.small.file} ${s.small.width}w, ${at}${s.file} ${s.width}w`} sizes={sizes[name as keyof typeof alt]} width={s.width} height={s.height} alt={text} loading="lazy" decoding="async" /></div>
              <figcaption className="wall"><b>{tie(s.caption)}</b></figcaption>
            </figure>
          )
        })}
      </div>
    </section>
  )
}

export default function Home() {
  const { name, strokes } = opening, { first, why, under, turn, project } = vitruvius.words, [start, rest] = strokes.line.split('#')
  return <>
    <Index rooms={rooms.map(r => ({ id: r.id, name: r.name, painting: r.painting.title }))} />
    <Stage />
    <main id="main">
      <script dangerouslySetInnerHTML={{ __html: soon }} />

      <Scene id="opening">
        <div className="screen">
          <Picture of={rooms[0]!.painting} />
          <Cap at={name.at} className="name">
            <h1 className="painted">{name.title}</h1>
            <p className="say"><Gold>{name.line}</Gold></p>
            <p className="hint"><span className="mouse">{name.mouse}</span><span className="touch">{name.touch}</span></p>
          </Cap>
        </div>
        <Cap at={strokes.at} className="moving"><p className="say">{start}<span data-strokes>{strokes.count}</span>{tie(rest)}</p></Cap>
      </Scene>

      <Scene id="who" first={who.first}>
        <Cap at={who.facts.at} className="facts corner"><p className="say">{tie(who.facts.line)}</p><p>{tie(who.facts.study)}</p></Cap>
      </Scene>

      <Scene id="vitruvius">
        <Cap at={first.at} className="whole"><p className="big">{tie(first.line)}</p></Cap>
        <Cap at={why.at}><p className="say">{tie(why.line)}</p></Cap>
        {/* The button stands beside its caption, which is only the dark behind it: captions go inert while the drawing is open, and the button has to close it again */}
        <Cap at={under.at} className="peek" />
        <button type="button" data-xray="" aria-pressed="false"><span>{under.hint}</span></button>
        <Cap at={turn.at} className="turn"><p className="say">{tie(turn.line)}</p></Cap>
        <Cap at={project.at} className="project">
          <h2>{project.title}</h2>
          <p>{tie(project.what)}</p>
          <p className="promise">{tie(project.promise)}</p>
          <p>{tie(project.role)}</p>
          <p className="go"><Out href={links.vitruvius}>{project.link}</Out></p>
          <p className="hint">{project.hint}</p>
        </Cap>
        <div className="under" data-under="">
          <h3>{under.title}</h3>
          <ul>{under.notes.map(n => <li key={n.pin} data-pin={n.pin}><p>{n.line.split(/(?<=\.) /).map((t, i) => <Fragment key={t}>{i > 0 && ' '}<span>{tie(t)}</span></Fragment>)}</p></li>)}</ul>
        </div>
      </Scene>

      <Gallery />

      <Scene id="thrad" first={thrad.first}>
        <Cap at={thrad.facts.at} className="facts corner"><h3>{thrad.facts.title}</h3><p>{tie(thrad.facts.role)}</p><p>{tie(thrad.facts.made)}</p></Cap>
      </Scene>

      <Scene id="before" first={before.first}>
        <Cap at={before.facts.at} className="facts corner"><Names of={before.facts.list} /></Cap>
      </Scene>

      <Scene id="watch" first={watch.first}>
        <Cap at={watch.facts.at} className="facts corner"><Names of={watch.facts.list} /><p className="hint"><span className="mouse">{watch.facts.mouse}</span><span className="touch">{watch.facts.touch}</span></p></Cap>
      </Scene>

      <Scene id="nordlys" first={nordlys.first}>
        <Cap at={nordlys.facts.at} className="facts corner right"><h3>{nordlys.facts.title}</h3><p>{tie(nordlys.facts.role)}</p><p>{tie(nordlys.facts.made)}</p><p>{nordlys.facts.address}</p></Cap>
      </Scene>

      <Scene id="path" first={path.first}>
        <Cap at={path.facts.at} className="facts corner">
          <h3>{path.facts.title}</h3>
          <ol>{path.facts.stops.map((s, i) => <li key={s.name} className="cap step" data-from={(path.facts.from + i * path.facts.step).toFixed(3)} data-to={path.facts.at[1]}><b>{s.name}</b> <span>{s.when}</span></li>)}</ol>
        </Cap>
      </Scene>

      <Scene id="works" first={works.first}>
        {/* a brass name plate on each frame, and the same names with their line along the bottom */}
        <Cap at={works.facts.at} className="plates">{works.facts.list.map(l => <span key={l.name} data-pin={l.pin} aria-hidden="true">{l.name}</span>)}</Cap>
        <Cap at={works.facts.at} className="hung">
          <h3>{tie(works.facts.title)}</h3>
          <ul>{works.facts.list.map(l => <li key={l.name}><b>{l.name}</b> {l.line}</li>)}</ul>
        </Cap>
      </Scene>

      <Scene id="contact">
        <Cap at={contact.first.at} className="sky">
          <h2>{tie(contact.first.line)}</h2>
          <div className="cap step" data-from={contact.facts.at[0]} data-to={contact.facts.at[1]}>
            <ul>
              <li><Out href={links.linkedin}>{contact.facts.linkedin}</Out></li>
              <li><Out href={links.github}>{contact.facts.github}</Out></li>
            </ul>
            <p className="wall">{contact.facts.credit} <a href="/catalogue">{contact.facts.plain}</a>.</p>
          </div>
        </Cap>
      </Scene>
    </main>
    <Person />
  </>
}
