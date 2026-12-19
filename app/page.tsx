'use client'

import { useState, useRef, useEffect } from 'react'
import { Symbols, Icon } from '../components/Icons'
import { Quote } from '../components/Quote'
import { Solutions } from '../components/Solutions'
import { chapters, stories } from '../components/stories'
import { connect, type Status, type Command } from '../animation/connect'
import { CHAPTERS } from '../animation/route.mjs'
import { MARKS } from '../animation/engine.mjs'

const initial: Status = { time: 0, chapter: 0, finished: false, playing: false, zoom: 1, coords: [] }
export default function Home() {
  const section = useRef<HTMLElement>(null)
  const controls = useRef<ReturnType<typeof connect> | null>(null)
  const music = useRef<HTMLAudioElement>(null)
  const [status, setStatus] = useState(initial)
  const [menu, setMenu] = useState(false)
  const [closed, fold] = useState(false)
  const [sound, setSound] = useState(false)
  const [active, setActive] = useState(true)
  const [choice, setChoice] = useState<number | null>(null)
  const [error, setError] = useState(false)
  const [attempt, retry] = useState(0)
  const [tag, title, ending, body, location] = stories[status.chapter]
  const label = status.playing
    ? 'Pausar'
    : status.finished
      ? 'Rever viagem'
      : status.time > 0
        ? 'Continuar'
        : 'Iniciar viagem'
  const audioLabel = sound ? 'Desativar som' : 'Ativar som'
  useEffect(() => {
    const api = connect(section.current!, setStatus, setActive, () => setError(true))
    controls.current = api
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(false)
    }
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('keydown', escape)
      api.dispose()
      controls.current = null
    }
  }, [attempt])
  useEffect(() => {
    controls.current?.block(choice !== null || menu)
  }, [choice, menu, attempt])
  useEffect(() => {
    const audio = music.current!
    audio.volume = 0.6
    if (sound && active)
      void audio.play().catch((e) => {
        if (e.name !== 'AbortError') setSound(false)
      })
    else audio.pause()
    return () => audio.pause()
  }, [sound, active])

  function command(event: Command) {
    controls.current?.command(event)
  }
  function goto(i: number) {
    fold(false)
    setMenu(false)
    command({ type: 'go', time: CHAPTERS[i], run: i > 0 })
  }
  function hotspot(id: number) {
    if (id >= 0) goto(id)
    else if (id === -2) {
      navigate(false)
      document.getElementById('empresa')?.scrollIntoView()
    } else {
      command({ type: 'pause' })
      command({ type: 'look', zoom: 1.74, x: 21, y: -66 })
    }
  }
  function quote(i: number) {
    setMenu(false)
    setChoice(i)
  }
  function navigate(home = false) {
    setMenu(false)
    controls.current?.navigate(home)
  }
  return (
    <>
      <Symbols />
      <audio ref={music} preload="none" src="/trilha.mp3" loop />
      <main>
        <section id="inicio" ref={section} aria-label="Viagem ilustrativa de Mato Grosso a Roterdã">
          <div className="stage">
            <header>
              <a
                href="#inicio"
                onClick={() => navigate(true)}
                className="brand"
                aria-label="LBX Transportes, início"
              >
                <img src="/marca.svg" alt="LBX" />
              </a>
              <nav id="nav" className={menu ? 'open' : ''}>
                <a href="#inicio" onClick={() => navigate(true)}>
                  Visão geral
                </a>
                <a href="#solucoes" onClick={() => navigate()}>
                  Soluções
                </a>
                <a href="#empresa" onClick={() => navigate()}>
                  A LBX
                </a>
                <a href="#duvidas" onClick={() => navigate()}>
                  Dúvidas
                </a>
              </nav>
              <button
                id="sound"
                className="icon"
                aria-label={audioLabel}
                title={audioLabel}
                aria-pressed={sound}
                onClick={() => setSound((v) => !v)}
              >
                <Icon name={sound ? 'audioOn' : 'mute'} />
              </button>
              <button className="btn request" onClick={() => quote(0)}>
                Solicitar cotação
              </button>
              <button
                id="menu"
                aria-expanded={menu}
                aria-label="Menu"
                aria-controls="nav"
                onClick={() => setMenu((v) => !v)}
              >
                <i />
                <i />
              </button>
            </header>
            <div className="viewport">
              <div
                id="world"
                role="img"
                aria-label="Maquete animada da fazenda, da estrada e dos terminais. Use as etapas da viagem ou role para explorar."
              />
              <div className="pins">
                {MARKS.map((mark) => (
                  <button
                    hidden
                    key={mark[4]}
                    className="pin"
                    aria-label={String(mark[3])}
                    onClick={() => hotspot(Number(mark[4]))}
                  >
                    <Icon name="plus" />
                    <span>{mark[3]}</span>
                  </button>
                ))}
              </div>
              <div className="control">
                <section className={closed ? 'story closed' : 'story'}>
                  <button
                    className="fold icon"
                    aria-expanded={!closed}
                    aria-controls="caption"
                    aria-label={closed ? 'Expandir painel' : 'Recolher painel'}
                    onClick={() => fold((v) => !v)}
                  >
                    <Icon name="collapse" />
                  </button>
                  <div className="eyebrow">{tag}</div>
                  <div id="caption" aria-live="polite" aria-atomic="true">
                    <h1>
                      {title} <br />
                      {ending}
                      <span>.</span>
                    </h1>
                    <p>{body}</p>
                  </div>
                  {error && <small role="alert">Não foi possível carregar a animação.</small>}
                  <div className="actions">
                    {error ? (
                      <button
                        className="btn"
                        onClick={() => {
                          setError(false)
                          retry((n) => n + 1)
                        }}
                      >
                        Tentar de novo
                      </button>
                    ) : (
                      <button id="watch" className="btn" onClick={() => command({ type: 'toggle' })}>
                        <Icon name={status.playing ? 'pause' : status.finished ? 'repeat' : 'play'} />
                        <span>{label}</span>
                      </button>
                    )}
                    {status.finished ? (
                      <button className="btn alt" onClick={() => quote(3)}>
                        Cotar rota
                      </button>
                    ) : (
                      <a href="#solucoes" className="btn alt" onClick={() => navigate()}>
                        Ver soluções
                      </a>
                    )}
                  </div>
                </section>
                <div className="chapters" role="group" aria-label="Etapas da rota ilustrativa">
                  {chapters.map(([icon, text, title], i) => (
                    <button
                      key={icon}
                      title={title}
                      aria-label={title}
                      aria-current={Math.min(4, status.chapter) === i ? 'step' : undefined}
                      disabled={error}
                      onClick={() => goto(i)}
                    >
                      <Icon name={icon} />
                      <span>{text}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="tools">
                <button
                  className="icon"
                  id="focus"
                  title="Centralizar câmera"
                  aria-label="Centralizar câmera"
                  onClick={() => command({ type: 'look' })}
                >
                  <Icon name="target" />
                </button>
                <button
                  className="icon"
                  id="more"
                  title="Aproximar"
                  aria-label="Aproximar"
                  disabled={status.zoom >= 2.24}
                  onClick={() => command({ type: 'zoom', factor: 1.25 })}
                >
                  <Icon name="plus" />
                </button>
                <button
                  className="icon"
                  id="less"
                  title="Afastar"
                  aria-label="Afastar"
                  disabled={status.zoom <= 0.82}
                  onClick={() => command({ type: 'zoom', factor: 0.8 })}
                >
                  <Icon name="minus" />
                </button>
              </div>
              <div className="loc">
                <Icon name="pin" />
                <span>{location}</span>
              </div>
            </div>
          </div>
        </section>
        <Solutions quote={quote} />
      </main>
      <footer>
        <a className="foot" href="#inicio" onClick={() => navigate(true)}>
          LBX Transportes
        </a>
        <a href="#inicio" onClick={() => navigate(true)}>
          Voltar ao topo
        </a>
      </footer>
      {choice !== null && <Quote choice={choice} close={() => setChoice(null)} />}
    </>
  )
}
