import React, { useId, useState } from 'react'
import { MdAdd, MdClose, MdExpandLess, MdExpandMore } from 'react-icons/md'
import Input from '../../../../components/Input/Input'
import Button from '../../../../components/Button/Button'
import IconButton from '../../../../components/IconButton/IconButton'
import SpellForm from './SpellForm'
import { levelLabel, sortSpells, spellModifier, spellcastingAbility } from '../../../../assets/spells'
import { ABILITIES } from '../../../../assets/abilities'
import './spellcasting.css'


const toInt = (v) => (Number.isNaN(parseInt(v, 10)) ? 0 : parseInt(v, 10))

// Spellcasting stats, spell slots and the spell list. Reads the fields off character and
// sends changed fields to onChange({ field: value }); formats in assets/spells.js.
export default function Spellcasting({ character, onChange }) {
  const id = useId()
  const slots = character.spellSlots || []
  const spells = character.spells || []
  const tiedAbility = spellcastingAbility(character)
  const [expanded, setExpanded] = useState(null)
  // The new-spell form only exists between Add spell and Save/Clear, so it always opens empty
  const [adding, setAdding] = useState(false)

  function setMaxSlots(idx, value) {
    const maxSlots = Math.max(0, toInt(value))
    onChange({
      spellSlots: slots.map((s, i) => (i === idx ? { maxSlots, usedSlots: Math.min(toInt(s.usedSlots), maxSlots) } : s))
    })
  }

  function addSpell(spell) {
    onChange({ spells: sortSpells([...spells, spell]) })
    setAdding(false)
  }

  function saveSpell(idx, spell) {
    onChange({ spells: sortSpells(spells.map((s, i) => (i === idx ? spell : s))) })
    setExpanded(null)
  }

  function removeSpell(idx) {
    onChange({ spells: spells.filter((_, i) => i !== idx) })
    setExpanded(null)
  }

  return (
    <div className='spellcasting'>
      <div className='spellcasting-stats'>
        <Input add label='Save DC' val={character.spellSave ?? 0} onUpdate={(v) => onChange({ spellSave: toInt(v) })} />
        <Input add label='Attack bonus' val={character.spellAtk ?? 0} onUpdate={(v) => onChange({ spellAtk: toInt(v) })} />
        <div className='styled-input'>
          <select
            aria-label='Modifier from'
            value={tiedAbility?.abbr || ''}
            onChange={(e) => onChange({ spellcastingAbility: e.target.value })}
          >
            <option value=''>Custom</option>
            {ABILITIES.map((a) => <option key={a.abbr} value={a.abbr}>{a.label}</option>)}
          </select>
          <span>Modifier from</span>
        </div>
        {/* Tied to an ability, the modifier follows its score and can't be typed over */}
        <Input
          add
          label='Modifier'
          val={tiedAbility ? spellModifier(character) : toInt(character.spellMod)}
          disabled={Boolean(tiedAbility)}
          onUpdate={(v) => onChange({ spellMod: toInt(v) })}
        />
      </div>

      <section className='spellcasting-section' aria-labelledby={`${id}-slots`}>
        <h4 id={`${id}-slots`} className='spellcasting-section-title'>Spell slots</h4>
        {slots.length > 0 && (
          <div className='spellcasting-slots'>
            {slots.map((s, idx) => (
              <Input key={idx} add minValue='0' label={`Level ${idx + 1}`} val={toInt(s.maxSlots)} onUpdate={(v) => setMaxSlots(idx, v)} />
            ))}
          </div>
        )}
        <div className='spellcasting-slot-actions'>
          {slots.length < 9 && (
            <Button variant='text' size='sm' onClick={() => onChange({ spellSlots: [...slots, { maxSlots: 1, usedSlots: 0 }] })}>
              <MdAdd /> Add level {slots.length + 1}
            </Button>
          )}
          {slots.length > 0 && (
            <Button variant='text' size='sm' onClick={() => onChange({ spellSlots: slots.slice(0, -1) })}>
              <MdClose /> Remove level {slots.length}
            </Button>
          )}
        </div>
      </section>

      <section className='spellcasting-section' aria-labelledby={`${id}-spells`}>
        <h4 id={`${id}-spells`} className='spellcasting-section-title'>Spells</h4>
        {spells.length > 0 && (
          <ul className='spellcasting-list' aria-labelledby={`${id}-spells`}>
            {spells.map((s, idx) => {
              const open = expanded === idx
              return (
                <li key={`${idx}-${s.name}`} className={open ? 'spellcasting-item expanded' : 'spellcasting-item'}>
                  <div className='spellcasting-summary'>
                    <button
                      type='button'
                      className='spellcasting-toggle'
                      aria-expanded={open}
                      aria-label={`${open ? 'Collapse' : 'Edit'} ${s.name}`}
                      onClick={() => setExpanded(open ? null : idx)}
                    >
                      <span className='spellcasting-text'>
                        <span className='spellcasting-name'>{s.name}</span>
                        <span className='spellcasting-detail'>
                          {[levelLabel(s), s.castingTime, s.range, s.damage].filter(Boolean).join(' · ')}
                        </span>
                      </span>
                      {open ? <MdExpandLess aria-hidden='true' /> : <MdExpandMore aria-hidden='true' />}
                    </button>
                    <IconButton size='sm' label={`Remove ${s.name}`} onClick={() => removeSpell(idx)}>
                      <MdClose />
                    </IconButton>
                  </div>
                  {open && (
                    <SpellForm
                      label={`Edit ${s.name}`}
                      initial={s}
                      submitLabel='Save'
                      onSubmit={(spell) => saveSpell(idx, spell)}
                      onCancel={() => setExpanded(null)}
                    />
                  )}
                </li>
              )
            })}
          </ul>
        )}
        {adding ? (
          <>
            <h4 className='spellcasting-section-title spellcasting-new-title'>New spell</h4>
            <SpellForm label='New spell' submitLabel='Save spell' onSubmit={addSpell} onCancel={() => setAdding(false)} cancelLabel='Clear' />
          </>
        ) : (
          <Button variant='flat' className='spellcasting-add' onClick={() => setAdding(true)}>
            <MdAdd /> Add spell
          </Button>
        )}
      </section>
    </div>
  )
}
