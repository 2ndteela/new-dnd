import React, { useState } from 'react'
import { MdAdd, MdClose, MdExpandLess, MdExpandMore } from 'react-icons/md'
import IconButton from '../../../../components/IconButton/IconButton'
import WeaponForm from './WeaponForm/WeaponForm'
import { describeDamage } from '../../../../assets/weapons'
import './weapons.css'

// Saved weapons (each expands into an edit form) plus a form for the next one.
// weapons/onChange: character.weapons (format in assets/weapons.js).
export default function Weapons({ weapons = [], onChange, character, profBonus = 2 }) {
  const [expandedId, setExpandedId] = useState(null)
  // Bumped after each add so the new-weapon form remounts empty
  const [newFormKey, setNewFormKey] = useState(0)

  function save(weapon) {
    onChange(weapons.map((w) => (w.id === weapon.id ? weapon : w)))
    setExpandedId(null)
  }

  function add(weapon) {
    onChange([...weapons, weapon])
    setNewFormKey((k) => k + 1)
  }

  function remove(weapon) {
    onChange(weapons.filter((w) => w.id !== weapon.id))
    if (expandedId === weapon.id) setExpandedId(null)
  }

  return (
    <div className='weapons'>
      <h3>Weapons</h3>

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

      <WeaponForm
        key={newFormKey}
        label='New weapon'
        submitLabel={<><MdAdd /> Add weapon</>}
        onSubmit={add}
        character={character}
        profBonus={profBonus}
      />
    </div>
  )
}
