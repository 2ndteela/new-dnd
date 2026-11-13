import React from 'react'
import Input from '../../../../../components/Input/Input'
import DicePicker from '../../../../../components/DicePicker/DicePicker'
import './damageInput.css'

// Typed text arrives as a string; keep numbers so +/- and the dice roller get real values
const toInt = (v) => {
  const n = parseInt(v, 10)
  return Number.isNaN(n) ? 0 : n
}

// Controlled damage dice editor. value: { count, sides, ... }, sides as in DicePicker (or null).
// Other fields on value (e.g. type) are passed through untouched.
export default function DamageInput({ label = 'Damage', value, onChange }) {
  return (
    <div className='damage-input-container' role='group' aria-label={label}>
      {label && <label className='damage-label' >{label}</label>}
      <div className='damage-input'>
        <Input
          add
          label='Dice'
          val={value.count}
          minValue='1'
          onUpdate={(v) => onChange({ ...value, count: Math.max(1, toInt(v)) })}
        />
        <DicePicker label='Die' value={value.sides} onChange={(sides) => onChange({ ...value, sides })} />
      </div>
    </div>
  )
}
