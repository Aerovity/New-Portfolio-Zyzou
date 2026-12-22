/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
'use client'
import { useEffect, useRef } from 'react'

const top = (el: Element) => el.getBoundingClientRect().top + scrollY

/** The quiet index at the top right. The browser itself opens it, closes it with Escape and puts the focus back. */
export default function Index({ rooms }: { rooms: { id: string; name: string; painting: string }[] }) {
  const list = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const html = document.documentElement, parts = [...document.querySelectorAll<HTMLElement>('main > section')], done = new AbortController()

    // The engine paints the name during its opening, which lasts 3.6 seconds counted in frames of at most 0.1 (see Stage.tsx). The typed name
    // keeps the place until the paint gets there, then wipes away from left to right. Whoever scrolls before that sees it go at once.
    const name = document.querySelector<HTMLElement>('.painted')
    const handOver = () => {
      let last = 0, t = 0, k = 0
      const step = (now: number) => {
        const dt = last ? Math.min(100, now - last) : 0
        last = now; t += dt / 3600; k = scrollY > 8 ? k + dt / 300 : Math.max(k, (t - .74) / .34)
        name?.classList.toggle('typed', live && k < 1); name?.style.setProperty('--k', String(k))
        if (live && k < 1) requestAnimationFrame(step)
      }
      step(0)
    }

    // The page is far longer with the engine than without it. When `live` comes or goes, keep the visitor in the same part.
    const here = () => { const s = parts.findLast(p => top(p) <= scrollY + 1) ?? parts[0]; return { s, k: (scrollY - top(s)) / s.offsetHeight } }
    let live = html.classList.contains('live'), at = here()
    const turn = new MutationObserver(() => {
      if (html.classList.contains('live') === live) return
      live = !live
      if (live) handOver()
      const first = at.s === parts[0], last = at.s === parts.at(-1)        // from the top of a still to the finished painting, not to loose paint. The last painting has its words at its end
      scrollTo(0, top(at.s) + (live && last ? 1 : live && at.k < .02 && !first ? .42 : at.k) * at.s.offsetHeight)
    })
    turn.observe(html, { attributeFilter: ['class'] })
    addEventListener('scroll', () => { at = here() }, { passive: true, signal: done.signal })

    // Tabbing to a link or button that isn't showing yet, or no longer, scrolls to the moment it does.
    addEventListener('focusin', e => {
      const e0 = e.target as Element, cap = e0.closest<HTMLElement>('.live .cap') ?? (e0.matches('.live [data-xray][aria-pressed="false"]') ? e0.previousElementSibling as HTMLElement : null), scene = cap?.closest<HTMLElement>('.scene')
      if (!cap || !scene || (+getComputedStyle(cap).opacity > .5 && scrollY < top(scene) + scene.offsetHeight)) return
      const p = (Number(cap.dataset.from) + Number(cap.dataset.to)) / 2
      requestAnimationFrame(() => scrollTo(0, top(scene) + p * scene.offsetHeight))
    }, { signal: done.signal })

    return () => { turn.disconnect(); done.abort() }
  }, [])

  return (
    <nav className="index" aria-label="Index">
      <button type="button" popoverTarget="index">Index</button>
      <div id="index" popover="auto" ref={list} onClick={e => { if ((e.target as Element).closest('a')) list.current?.hidePopover() }}
        onBlur={e => { const box = e.currentTarget, to = e.relatedTarget; if (to && !box.contains(to)) requestAnimationFrame(() => { if (box.matches(':popover-open')) box.hidePopover() }) }}>
        <button type="button" popoverTarget="index" popoverTargetAction="hide">Close</button>
        <ul>
          {rooms.map(r => <li key={r.id}><a href={`#${r.id}`}>{r.name} <small>{r.painting}</small></a></li>)}
          <li><a href="/catalogue">Plain version <small>All of it as text</small></a></li>
        </ul>
      </div>
    </nav>
  )
}
