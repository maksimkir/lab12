import { usePreferencesStore, type Theme } from '../model/preferencesStore'

const NEXT_THEME: Record<Theme, Theme> = { system: 'light', light: 'dark', dark: 'system' }
const ICONS: Record<Theme, string> = { system: '🖥️', light: '☀️', dark: '🌙' }
const LABELS: Record<Theme, string> = { system: 'як у системі', light: 'світла', dark: 'темна' }

/** Перемикач теми: система → світла → темна. Вибір зберігається (persist). */
function ThemeToggle() {
  const theme = usePreferencesStore((state) => state.theme)
  const setTheme = usePreferencesStore((state) => state.setTheme)

  return (
    <button
      type="button"
      className="button button--ghost button--icon"
      onClick={() => setTheme(NEXT_THEME[theme])}
      aria-label={`Тема: ${LABELS[theme]}. Змінити`}
      title={`Тема: ${LABELS[theme]}`}
    >
      <span aria-hidden="true">{ICONS[theme]}</span>
    </button>
  )
}

export default ThemeToggle
