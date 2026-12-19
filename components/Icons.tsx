export function Symbols() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute', width: 0, height: 0 }} aria-hidden="true">
      <defs>
        <symbol id="campo" viewBox="0 0 32 32">
          <path d="M2 26V14L12 7l10 7v12M1 12l11-8 11 8M7 26v-9h10v9m-10-9 10 9m0-9-10 9M1 26h30M23 9a4 4 0 0 1 8 0v17m-8-16h8m-5 5h2m-2 4h2M11 12h2" />
        </symbol>
        <symbol id="guindaste" viewBox="0 0 32 32">
          <path d="M2 28h12M5 28V10l4-7 3 7v18m-7-1 7-6-7-6 7-5M1 10h30l-3-3H3zM9 3l17 4M24 10v6m-6 4 6-4 6 4M17 20h14v8H17zM20 22v4m4-4v4m4-4v4" />
        </symbol>
        <symbol id="navio" viewBox="0 0 32 32">
          <path d="m7 25-4-10 13-4 13 4-4 10M7 13V7h18v6M12 7V4h8v3M16 11v13M2 27q3 3 7 0t7 0 7 0 7 0M9 17l2 .5m12-.5-2 .5" />
        </symbol>
        <symbol id="porto" viewBox="0 0 32 32">
          <path d="M2 28V9h11v19M2 9l6-6 5 6m1 18V15l8-5 8 5v13M1 28h30M6 14h3m-3 5h3m-3 5h3m9 4v-8h8v8M22 14v2" />
        </symbol>
        <symbol id="play" viewBox="0 0 20 20">
          <path
            fill="currentColor"
            d="M4.5 3.8A1 1 0 0 1 6 3l10.5 6.1a1 1 0 0 1 0 1.8L6 17a1 1 0 0 1-1.5-.8Z"
          />
        </symbol>
        <symbol id="pause" viewBox="0 0 20 20">
          <path fill="currentColor" d="M4 3h4v14H4zm8 0h4v14h-4z" />
        </symbol>
        <symbol id="repeat" viewBox="0 0 20 20">
          <path fill="none" stroke="currentColor" strokeWidth="2" d="M3 10a7 7 0 1 0 2-5L3 7m0-5v5h5" />
        </symbol>
        <symbol id="map" viewBox="0 0 24 24">
          <path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3zm6-3v15m8-12v15" />
        </symbol>
        <symbol id="truck" viewBox="0 0 24 24">
          <path d="M2 17V5h13v12H9m-4 0H2m13-9h4l3 5v4h-2m-5 0h1M16 12h5" />
          <circle cx="7" cy="17.5" r="2.4" />
          <circle cx="18" cy="17.5" r="2.4" />
        </symbol>
        <symbol id="pin" viewBox="0 0 24 24">
          <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.8" />
        </symbol>
        <symbol id="audioOn" viewBox="0 0 24 24">
          <path d="M3 9v6h4l5 4V5L7 9ZM16 9q3 3 0 6m3-9q6 6 0 12" />
        </symbol>
        <symbol id="mute" viewBox="0 0 24 24">
          <path d="M3 9v6h4l5 4V5L7 9ZM16 10l5 5m0-5-5 5" />
        </symbol>
        <symbol id="target" viewBox="0 0 24 24">
          <path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5" />
          <circle cx="12" cy="12" r="3.7" />
        </symbol>
        <symbol id="plus" viewBox="0 0 24 24">
          <path d="M4.5 12h15M12 4.5v15" />
        </symbol>
        <symbol id="minus" viewBox="0 0 24 24">
          <path d="M4.5 12h15" />
        </symbol>
        <symbol id="collapse" viewBox="0 0 24 24">
          <path d="m6 9 6 6 6-6" />
        </symbol>
      </defs>
    </svg>
  )
}
export function Icon({ name }: { name: string }) {
  return (
    <svg aria-hidden="true">
      <use href={'#' + name} />
    </svg>
  )
}
