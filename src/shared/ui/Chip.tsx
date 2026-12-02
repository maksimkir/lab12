import type { ReactNode } from 'react'
import './Chip.scss'

interface ChipProps {
  children: ReactNode
  tone?: 'neutral' | 'primary' | 'accent' | 'success' | 'muted'
}

/** Невелика мітка: вид тварини, розмір, риса характеру, статус. */
function Chip({ children, tone = 'neutral' }: ChipProps) {
  return <span className={`chip chip--${tone}`}>{children}</span>
}

export default Chip
