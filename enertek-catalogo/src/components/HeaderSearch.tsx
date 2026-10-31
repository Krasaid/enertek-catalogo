import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type RefObject } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useCatalogo } from '../catalogo/CatalogoContext'
import { conectoresDe } from '../catalogo/derivados'
import { filtrarProductos, FILTROS_VACIOS } from '../catalogo/filtros'
import { BUSQUEDAS_FRECUENTES } from '../config'
import { mensajeBusqueda, urlWhatsApp } from '../cotizacion/mensaje'
import { nombreConector } from './nombreConector'

interface Props { campo?: RefObject<HTMLInputElement | null>; onEscape?: () => void }

export function HeaderSearch({ campo, onEscape }: Props) {
  const { productos } = useCatalogo()
  const [params, setParams] = useSearchParams()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const propio = useRef<HTMLInputElement>(null)
  const input = campo ?? propio
  const listaId = useId()
  const qUrl = params.get('q') ?? ''
  const [texto, setTexto] = useState(qUrl)
  const [debounced, setDebounced] = useState(qUrl)
  const [abierto, setAbierto] = useState(false)
  const [activo, setActivo] = useState(-1)
  const [qVista, setQVista] = useState(qUrl)
  if (qUrl !== qVista) { setQVista(qUrl); setTexto(qUrl); setDebounced(qUrl) }

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(texto), 150)
    return () => window.clearTimeout(timer)
  }, [texto])
  useEffect(() => {
    if (pathname !== '/catalogo' || debounced === qUrl) return
    setParams((actual) => { const nuevo = new URLSearchParams(actual); if (debounced.trim()) nuevo.set('q', debounced); else nuevo.delete('q'); return nuevo }, { replace: true })
  }, [debounced, pathname, qUrl, setParams])

  const resultados = useMemo(() => debounced.trim() ? filtrarProductos(productos, { ...FILTROS_VACIOS, q: debounced }) : [], [productos, debounced])
  const sugeridos = resultados.slice(0, 5)
  const conectores = useMemo(() => conectoresDe(productos).slice(0, 4), [productos])
  const rutaTodos = debounced.trim() ? `/catalogo?q=${encodeURIComponent(debounced)}` : '/catalogo'
  const cerrar = () => { setAbierto(false); setActivo(-1); input.current?.blur(); onEscape?.() }
  const irTodos = () => { navigate(rutaTodos); cerrar() }

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    if (activo >= 0 && sugeridos[activo]) { navigate(`/producto/${encodeURIComponent(sugeridos[activo].id)}`); cerrar() }
    else irTodos()
  }
  const alTeclear = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActivo((n) => Math.min(sugeridos.length - 1, n + 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActivo((n) => Math.max(-1, n - 1)) }
    else if (e.key === 'Escape') { e.preventDefault(); cerrar() }
  }

  return <form className={`busqueda${abierto ? ' busqueda--abierta' : ''}`} role="search" onSubmit={enviar} onFocus={() => setAbierto(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setAbierto(false) }}>
    <button type="button" className="busqueda__volver" onClick={cerrar} aria-label="Volver">‹</button>
    <div className="busqueda__entrada">
      <input ref={input} type="search" className="busqueda__campo" placeholder="Buscar productos" aria-label="Buscar productos"
        role="combobox" aria-autocomplete="list" aria-expanded={abierto} aria-controls={listaId}
        aria-activedescendant={activo >= 0 && sugeridos[activo] ? `${listaId}-${activo}` : undefined}
        value={texto} onChange={(e) => { setTexto(e.target.value); setActivo(-1) }} onKeyDown={alTeclear}
        autoComplete="off" enterKeyHint="search" />
      {texto && <button type="button" className="busqueda__borrar" aria-label="Borrar búsqueda" onClick={() => { setTexto(''); input.current?.focus() }}>×</button>}
    </div>
    {abierto && <div className="busqueda__sugerencias" id={listaId} role="listbox" aria-label="Sugerencias de búsqueda" onMouseDown={(e) => e.preventDefault()}>
      {debounced.trim() ? <>
        {sugeridos.map((p, i) => <Link key={p.id} id={`${listaId}-${i}`} role="option" aria-selected={activo === i} className={activo === i ? 'busqueda__opcion busqueda__opcion--activa' : 'busqueda__opcion'} to={`/producto/${encodeURIComponent(p.id)}`} onClick={cerrar}>
          {p.imagen ? <img src={p.imagen} alt="" width={44} height={44} /> : <span className="busqueda__sin-foto" aria-hidden="true" />}
          <span><strong>{p.nombre}</strong><small>{p.categoria} · Cód. {p.id}</small></span>
        </Link>)}
        <button type="button" className="busqueda__enlace" onClick={irTodos}>Ver todos los resultados ({resultados.length})</button>
        <a className="busqueda__enlace" href={urlWhatsApp(mensajeBusqueda(debounced))} target="_blank" rel="noopener noreferrer" onClick={cerrar}>¿No está? Pregúntanos</a>
      </> : <>
        {BUSQUEDAS_FRECUENTES.length > 0 && <div className="busqueda__rapidos"><strong>Búsquedas frecuentes</strong>{BUSQUEDAS_FRECUENTES.map((q) => <button type="button" key={q} onClick={() => { setTexto(q); setDebounced(q); input.current?.focus() }}>{q}</button>)}</div>}
        {conectores.length > 0 && <div className="busqueda__rapidos"><strong>Conectores</strong>{conectores.map((c) => <Link key={c.nombre} to={`/catalogo?conector=${encodeURIComponent(c.nombre)}`} onClick={cerrar}>{nombreConector(c.nombre)}</Link>)}</div>}
      </>}
    </div>}
  </form>
}
