import React, { useState } from 'react'
import { MdAdd, MdClose, MdExpandLess, MdExpandMore } from 'react-icons/md'
import Button from '../../../../components/Button/Button'
import IconButton from '../../../../components/IconButton/IconButton'
import WeaponForm from './WeaponForm/WeaponForm'
import { describeDamage } from '../../../../assets/weapons'
import './weapons.css'

// Saved weapons (each expands into an edit form); Add weapon opens a form for the next one.
// weapons/onChange: character.weapons (format in assets/weapons.js).
export default function Weapons({ weapons = [], onChange, character, profBonus = 2 }) {
  const [expandedId, setExpandedId] = useState(null)
  // The new-weapon form only exists between Add weapon and Save/Clear, so it always opens empty
  const [adding, setAdding] = useState(false)

  function save(weapon) {
    onChange(weapons.map((w) => (w.id === weapon.id ? weapon : w)))
    setExpandedId(null)
  }

  function add(weapon) {
    onChange([...weapons, weapon])
    setAdding(false)
  }

  function remove(weapon) {
    onChange(weapons.filter((w) => w.id !== weapon.id))
    if (expandedId === weapon.id) setExpandedId(null)
  }

  return (
    <div className='weapons'>
      {weapons.length > 0 && (
        <ul className='weapons-list' aria-label='Weapons'>
          {weapons.map((w) => {
            const expanded = expandedId === w.id
            return (
              <li key={w.id} className={expanded ? 'weapons-list-item expanded' : 'weapons-list-item'}>
                <div className='weapons-list-summary'>
                  <button
                    type='button'
                    className='weapons-list-toggle'
                    aria-expanded={expanded}
                    aria-label={`${expanded ? 'Collapse' : 'Edit'} ${w.name}`}
                    onClick={() => setExpandedId(expanded ? null : w.id)}
                  >
                    <span className='weapons-list-text'>
                      <span className='weapons-list-name'>{w.name}</span>
                      <span className='weapons-list-detail'>
                        {describeDamage(w, character, profBonus)}
                        {w.twoHandedDamage && ` (${w.twoHandedDamage.count}d${w.twoHandedDamage.sides} two-handed)`}
                      </span>
                    </span>
                    {expanded ? <MdExpandLess aria-hidden='true' /> : <MdExpandMore aria-hidden='true' />}
                  </button>
                  <IconButton size='sm' label={`Remove ${w.name}`} onClick={() => remove(w)}>
                    <MdClose />
                  </IconButton>
                </div>
                {expanded && (
                  <WeaponForm
                    label={`Edit ${w.name}`}
                    initial={w}
                    submitLabel='Save'
                    onSubmit={save}
                    onCancel={() => setExpandedId(null)}
                    character={character}
                    profBonus={profBonus}
                  />
                )}
              </li>
            )
          })}
        </ul>
      )}

      {adding ? (
        <>
          <h4 className='weapons-section-title weapons-new-title'>New weapon</h4>
          <WeaponForm
            label='New weapon'
            submitLabel='Save weapon'
            onSubmit={add}
            onCancel={() => setAdding(false)}
            cancelLabel='Clear'
            character={character}
            profBonus={profBonus}
          />
        </>
      ) : (
        <Button variant='flat' className='weapons-add' onClick={() => setAdding(true)}>
          <MdAdd /> Add weapon
        </Button>
      )}
    </div>
  )
}
