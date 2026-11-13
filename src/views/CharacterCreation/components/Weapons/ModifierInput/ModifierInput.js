import React from 'react'
import Input from '../../../../../components/Input/Input'
import { ABILITIES, modifierOf, signed } from '../../../../../assets/abilities'
import { resolveModifier } from '../../../../../assets/weapons'
import './modifierInput.css'

const toInt = (v) => {
  const n = parseInt(v, 10)
  return Number.isNaN(n) ? 0 : n
}

// Edits one weapon modifier: { value, ability, proficient? } (see assets/weapons.js).
// Tied to an ability, the field shows the live total read-only; untied, it's a plain number.
// showProficiency adds the proficiency checkbox (hit modifiers).
export default function ModifierInput({ label, value, onChange, character, profBonus, showProficiency }) {
  const total = resolveModifier(value, character, profBonus)
  const tied = Boolean(value.ability)

  // Untying keeps the current total so the number doesn't jump
  function setTied(on) {
    onChange(on ? { ...value, ability: 'strength' } : { ...value, ability: null, value: total })
  }

  // Untied, the value already includes proficiency, so toggling it adds or removes the bonus
  function setProficient(on) {
    const nextValue = tied ? value.value : toInt(value.value) + (on ? profBonus : -profBonus)
    onChange({ ...value, proficient: on, value: nextValue })
  }

  return (
    <div className='modifier-input' role='group' aria-label={label}>
      <Input
        add
        label={label}
        val={total}
        disabled={tied}
        onUpdate={(v) => onChange({ ...value, value: toInt(v) })}
      />
      <label className='modifier-input-check'>
        <input type='checkbox' checked={tied} onChange={(e) => setTied(e.target.checked)} />
        Tie to ability
      </label>
      {tied && (
        <select
          className='modifier-input-ability'
          aria-label={`${label} ability`}
          value={value.ability}
          onChange={(e) => onChange({ ...value, ability: e.target.value })}
        >
          {ABILITIES.map((a) => (
            <option key={a.field} value={a.field}>
              {a.label} ({signed(modifierOf(character?.[a.field]) ?? 0)})
            </option>
          ))}
        </select>
      )}
      {showProficiency && (
        <label className='modifier-input-check'>
          <input type='checkbox' checked={Boolean(value.proficient)} onChange={(e) => setProficient(e.target.checked)} />
          Add proficiency ({signed(profBonus)})
        </label>
      )}
    </div>
  )
}
