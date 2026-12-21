import React, { useId, useRef, useState } from 'react'
import { MdAdd, MdClose } from 'react-icons/md'
import Input from '../../../../../components/Input/Input'
import Button from '../../../../../components/Button/Button'
import IconButton from '../../../../../components/IconButton/IconButton'
import ChipSelect from '../../../../../components/ChipSelect/ChipSelect'
import DamageInput from '../DamageInput/DamageInput'
import ModifierInput from '../ModifierInput/ModifierInput'
import useWeaponData from '../../../../../hooks/useWeaponData'
import {
  DAMAGE_TYPES, RANGE_KINDS,
  editableWeapon, finalizeWeapon, isVersatile, newWeapon, weaponFromDetails
} from '../../../../../assets/weapons'

// Edits one weapon (format in assets/weapons.js). Holds its own draft; onSubmit gets the cleaned-up weapon.
// initial: a saved weapon to edit, or omitted for a new one. onCancel: optional, shows a button labelled cancelLabel.
// Typing an SRD weapon's exact name fills the form from dnd5eapi; every field stays editable after.
export default function WeaponForm({ label, initial, submitLabel, onSubmit, onCancel, cancelLabel = 'Cancel', character, profBonus }) {
  const id = useId()
  const { weapons: catalog, properties: propertyNames, masteries: masteryNames, getWeaponDetails } = useWeaponData()
  const [draft, setDraft] = useState(() => (initial ? editableWeapon(initial) : newWeapon()))
  // Only the latest name lookup may fill the form, so a slow response can't overwrite a newer one
  const lookupRef = useRef(0)

  const set = (changes) => setDraft((d) => ({ ...d, ...changes }))
  const versatile = isVersatile(draft)
  const canSubmit = Boolean(draft.name.trim() && draft.damage.sides)

  async function changeName(name) {
    set({ name })
    const match = catalog.find((w) => w.name.toLowerCase() === name.trim().toLowerCase())
    if (!match) return
    const lookup = ++lookupRef.current
    const details = await getWeaponDetails(match.index)
    if (!details || lookup !== lookupRef.current) return
    setDraft((d) => ({ ...weaponFromDetails(details, character), id: d.id }))
  }

  function setBonus(idx, next) {
    set({ bonusDamage: draft.bonusDamage.map((d, i) => (i === idx ? next : d)) })
  }

  function setRange(idx, changes) {
    set({ ranges: draft.ranges.map((r, i) => (i === idx ? { ...r, ...changes } : r)) })
  }

  return (
    <div className='weapons-form' role='group' aria-label={label}>
      <Input label='Name' val={draft.name} onUpdate={changeName} suggestions={catalog.map((w) => w.name)} />

      <section className='weapons-section' aria-labelledby={`${id}-damage`}>
        <h4 id={`${id}-damage`} className='weapons-section-title'>Damage</h4>
        <div className='weapons-dice-row'>
          <DamageInput label='Base' value={draft.damage} onChange={(damage) => set({ damage })} />
          <div className='weapons-dice-type'>
            <span className='damage-label weapons-label-spacer' aria-hidden='true'>&nbsp;</span>
            <Input
              label='Type'
              val={draft.damage.type}
              onUpdate={(type) => set({ damage: { ...draft.damage, type } })}
              suggestions={DAMAGE_TYPES}
            />
          </div>
          <div className='weapons-dice-end' aria-hidden='true' />
        </div>
        {versatile && (
          <div className='weapons-dice-row'>
            <DamageInput
              label='Two-handed'
              value={draft.twoHandedDamage}
              onChange={(twoHandedDamage) => set({ twoHandedDamage })}
            />
            {/* Uses the base damage type; empty column keeps the dice the same width as the rows around it */}
            <div className='weapons-dice-type' aria-hidden='true' />
            <div className='weapons-dice-end' aria-hidden='true' />
          </div>
        )}
        {draft.bonusDamage.map((d, idx) => (
          <div key={idx} className='weapons-dice-row' role='group' aria-label={`Bonus damage ${idx + 1}`}>
            <DamageInput label={`Bonus ${idx + 1}`} value={d} onChange={(next) => setBonus(idx, next)} />
            <div className='weapons-dice-type'>
              {/* Invisible copy of DamageInput's label, so Type lines up with the dice boxes */}
              <span className='damage-label weapons-label-spacer' aria-hidden='true'>&nbsp;</span>
              <Input
                label='Type'
                val={d.type}
                onUpdate={(type) => setBonus(idx, { ...d, type })}
                suggestions={DAMAGE_TYPES}
              />
            </div>
            <div className='weapons-dice-end'>
              <span className='damage-label weapons-label-spacer' aria-hidden='true'>&nbsp;</span>
              <div className='weapons-dice-end-slot'>
                <IconButton
                  size='sm'
                  label={`Remove bonus damage ${idx + 1}`}
                  onClick={() => set({ bonusDamage: draft.bonusDamage.filter((_, i) => i !== idx) })}
                >
                  <MdClose />
                </IconButton>
              </div>
            </div>
          </div>
        ))}
        <Button
          variant='text'
          size='sm'
          className='weapons-section-add'
          onClick={() => set({ bonusDamage: [...draft.bonusDamage, { count: 1, sides: null, type: '' }] })}
        >
          <MdAdd /> Add bonus damage
        </Button>
      </section>

      <section className='weapons-section' aria-labelledby={`${id}-modifiers`}>
        <h4 id={`${id}-modifiers`} className='weapons-section-title'>Modifiers</h4>
        <div className='weapons-modifiers'>
          <ModifierInput
            label='Hit modifier'
            value={draft.hitModifier}
            onChange={(hitModifier) => set({ hitModifier })}
            character={character}
            profBonus={profBonus}
            showProficiency
          />
          <ModifierInput
            label='Damage modifier'
            value={draft.damageModifier}
            onChange={(damageModifier) => set({ damageModifier })}
            character={character}
            profBonus={profBonus}
          />
        </div>
      </section>

      <section className='weapons-section' aria-labelledby={`${id}-range`}>
        <h4 id={`${id}-range`} className='weapons-section-title'>Range</h4>
        {draft.ranges.map((r, idx) => (
          <div key={idx} className='weapons-range' role='group' aria-label={`Range ${idx + 1}`}>
            <div className='styled-input weapons-range-kind'>
              <select aria-label='Type' value={r.kind} onChange={(e) => setRange(idx, { kind: e.target.value })}>
                {RANGE_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
              </select>
              <span>Type</span>
            </div>
            <Input
              add
              label='Feet'
              val={r.distance}
              minValue='0'
              onUpdate={(v) => setRange(idx, { distance: v === '' ? '' : Number(v) })}
            />
            <IconButton
              size='sm'
              label={`Remove range ${idx + 1}`}
              onClick={() => set({ ranges: draft.ranges.filter((_, i) => i !== idx) })}
            >
              <MdClose />
            </IconButton>
          </div>
        ))}
        <Button
          variant='text'
          size='sm'
          className='weapons-section-add'
          onClick={() => set({ ranges: [...draft.ranges, { kind: draft.ranges.length ? 'long' : 'melee', distance: 5 }] })}
        >
          <MdAdd /> Add range
        </Button>
      </section>

      <section className='weapons-section' aria-labelledby={`${id}-properties`}>
        <h4 id={`${id}-properties`} className='weapons-section-title'>Properties &amp; mastery</h4>
        <ChipSelect
          label='Properties'
          values={draft.properties}
          onChange={(properties) => set({ properties })}
          suggestions={propertyNames}
          allowCustomInput
        />
        <Input
          label='Mastery'
          val={draft.mastery}
          onUpdate={(mastery) => set({ mastery })}
          suggestions={masteryNames}
        />
      </section>

      <div className='weapons-form-actions'>
        {onCancel && <Button variant='outline' onClick={onCancel}>{cancelLabel}</Button>}
        <Button onClick={() => onSubmit(finalizeWeapon(draft, character, profBonus))} disabled={!canSubmit}>
          {submitLabel}
        </Button>
      </div>
    </div>
  )
}
