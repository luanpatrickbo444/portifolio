'use client'
import { useState, useRef, useEffect, type FormEvent } from 'react'

const phone = process.env.NEXT_PUBLIC_WHATSAPP?.replace(/\D/g, '') || ''
const modes = ['A definir', 'Aquaviário', 'Terrestre', 'Integrado']

export function Quote({ choice, close }: { choice: number; close: () => void }) {
  const modal = useRef<HTMLDialogElement>(null)
  const text = useRef<HTMLTextAreaElement>(null)
  const [message, update] = useState('')
  const [copyLabel, label] = useState('Copiar pedido')
  useEffect(() => {
    modal.current?.showModal()
  }, [])
  useEffect(() => {
    if (message) text.current?.focus()
  }, [message])
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const get = (name: string) => String(data.get(name)).trim()
    update(
      [
        'Olá, LBX! Gostaria de cotar um frete.',
        'Origem: ' + get('origin'),
        'Destino: ' + get('destination'),
        'Modal: ' + get('mode'),
        'Carga: ' + get('cargo'),
      ].join('\n'),
    )
    label('Copiar pedido')
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(message)
      label('Pedido copiado')
    } catch {
      text.current?.select()
      label('Selecione e copie o texto')
    }
  }
  return (
    <dialog ref={modal} onClose={close} aria-labelledby="title">
      <button className="circle" aria-label="Fechar" onClick={() => modal.current?.close()}>
        ×
      </button>
      <h2 id="title">Cotação de frete</h2>
      <form hidden={!!message} onSubmit={submit}>
        <label>
          Origem
          <input
            required
            name="origin"
            placeholder="Cidade ou porto"
            maxLength={120}
            pattern=".*\S.*"
          />
        </label>
        <label>
          Destino
          <input
            required
            name="destination"
            placeholder="Cidade ou porto"
            maxLength={120}
            pattern=".*\S.*"
          />
        </label>
        <label className="wide">
          Modal
          <select name="mode" defaultValue={modes[choice]}>
            {modes.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="wide">
          Dados da carga
          <textarea
            required
            name="cargo"
            rows={3}
            maxLength={900}
            placeholder="Mercadoria, peso, volume e previsão de coleta"
            onChange={(e) =>
              e.currentTarget.setCustomValidity(
                e.currentTarget.value.trim() ? '' : 'Informe os dados da carga.',
              )
            }
          />
        </label>
        <button className="btn wide">Preparar solicitação</button>
      </form>
      {message && (
        <div id="result">
          <p>
            {phone
              ? 'Revise o pedido antes de abrir a conversa com a LBX.'
              : 'Revise o pedido e escolha o contato comercial da LBX no WhatsApp.'}{' '}
            Nenhuma mensagem foi enviada ainda.
          </p>
          <textarea ref={text} rows={8} aria-label="Pedido" readOnly value={message} />
          <div className="row">
            <a
              className="btn"
              href={'https://wa.me/' + phone + '?text=' + encodeURIComponent(message)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Abrir WhatsApp
            </a>
            <button id="copy" onClick={copy} aria-live="polite">
              {copyLabel}
            </button>
          </div>
          <button id="back" onClick={() => update('')}>
            ← Editar dados
          </button>
        </div>
      )}
    </dialog>
  )
}
