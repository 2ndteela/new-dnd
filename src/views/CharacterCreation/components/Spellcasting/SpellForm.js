import React, { useRef, useState } from 'react'
import Input from '../../../../components/Input/Input'
import Button from '../../../../components/Button/Button'
import useSpellData from '../../../../hooks/useSpellData'
import { SPELL_LEVELS, newSpell, spellFromHandbook, spellLevel } from '../../../../assets/spells'

const COMPONENTS = [
  { field: 'con', label: 'Concentration' },
  { field: 'vocal', label: 'Verbal' },
  { field: 'somatic', label: 'Somatic' }
]

// Edits one spell (format in assets/spells.js). Holds its own draft; onSubmit gets the spell.
// initial: a saved spell to edit, or omitted for a new one. onCancel: optional, shows a button labelled cancelLabel.
// Typing a handbook spell's exact name fills the form from dnd5eapi; every field stays editable after.
export default function SpellForm({ label, initial, submitLabel, onSubmit, onCancel, cancelLabel = 'Cancel' }) {
  const { spells: handbook, getSpellDetails } = useSpellData()
  const [draft, setDraft] = useState(() => (initial ? { ...newSpell(), ...initial, level: spellLevel(initial) } : newSpell()))
  // Only the latest name lookup may fill the form, so a slow response can't overwrite a newer one
  const lookupRef = useRef(0)

  const set = (changes) => setDraft((d) => ({ ...d, ...changes }))

  async function changeName(name) {
    set({ name })
    const match = handbook.find((s) => s.name.toLowerCase() === name.trim().toLowerCase())
    if (!match) return
    const lookup = ++lookupRef.current
    const details = await getSpellDetails(match.index)
    if (!details || lookup !== lookupRef.current) return
    setDraft(spellFromHandbook(details))
  }

  return (
    <div className='spell-form' role='group' aria-label={label}>
      <Input label='Name' val={draft.name} onUpdate={changeName} suggestions={handbook.map((s) => s.name)} />
      <div className='spell-form-row'>
        <div className='styled-input'>
          <select aria-label='Spell level' value={draft.level} onChange={(e) => set({ level: Number(e.target.value) })}>
            {SPELL_LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
          <span>Spell level</span>
        </div>
        <Input label='Casting time' val={draft.castingTime} onUpdate={(castingTime) => set({ castingTime })} />
      </div>
      <div className='spell-form-row'>
        <Input label='Range' val={draft.range} onUpdate={(range) => set({ range })} />
        <Input label='Duration' val={draft.duration} onUpdate={(duration) => set({ duration })} />
        <Input label='Damage' val={draft.damage} onUpdate={(damage) => set({ damage })} />
      </div>
      <div className='spell-form-checks'>
        {COMPONENTS.map((c) => (
          <label key={c.field} className='spell-form-check'>
            <input
              type='checkbox'
              className='sheet-checkbox'
              checked={Boolean(draft[c.field])}
              onChange={(e) => set({ [c.field]: e.target.checked })}
            />
            {c.label}
          </label>
        ))}
      </div>
      <Input textarea label='Description' val={draft.description} onUpdate={(description) => set({ description })} />
      <div className='spell-form-actions'>
        {onCancel && <Button variant='outline' onClick={onCancel}>{cancelLabel}</Button>}
        <Button onClick={() => onSubmit({ ...draft, name: draft.name.trim() })} disabled={!draft.name.trim()}>
          {submitLabel}
        </Button>
      </div>
    </div>
  )
}
