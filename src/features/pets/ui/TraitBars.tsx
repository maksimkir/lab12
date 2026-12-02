import type { PetTrait } from '../model/types'
import './TraitBars.scss'

/** Оцінки характеру 1–5 у вигляді шкал (є лише в TheCatAPI). */
function TraitBars({ traits }: { traits: PetTrait[] }) {
  return (
    <dl className="trait-bars">
      {traits.map((trait) => (
        <div key={trait.key} className="trait-bars__row">
          <dt className="trait-bars__label">{trait.label}</dt>
          <dd className="trait-bars__value">
            <meter className="visually-hidden" min={0} max={5} value={trait.value}>
              {trait.value} з 5
            </meter>
            <span className="trait-bars__track" aria-hidden="true">
              {Array.from({ length: 5 }, (_, index) => (
                <span
                  key={index}
                  className={`trait-bars__dot${index < trait.value ? ' trait-bars__dot--filled' : ''}`}
                />
              ))}
            </span>
            <span className="trait-bars__number">{trait.value}/5</span>
          </dd>
        </div>
      ))}
    </dl>
  )
}

export default TraitBars
