import React, { useId, useRef } from 'react'
import { MdAdd, MdClose } from 'react-icons/md'
import Input from '../../../../components/Input/Input'
import Button from '../../../../components/Button/Button'
import IconButton from '../../../../components/IconButton/IconButton'
import ChipSelect from '../../../../components/ChipSelect/ChipSelect'
import useArmorData from '../../../../hooks/useArmorData'
import { ARMOR_PROPERTY_SUGGESTIONS, DEXTERITY_ROW, armorClass, armorPick, newArmor } from '../../../../assets/armor'
import './armor.css'

// Big shield with the AC knocked out of it, in the header font
function AcShield({ value }) {
  return (
    <figure className='armor-shield' aria-label={`Armor class ${value}`}>
      <svg viewBox='0 0 100 116' aria-hidden='true' focusable='false'>
        <path d='M50 3 L94 18 V54 C94 84 74 103 50 113 C26 103 6 84 6 54 V18 Z' />
        <text x='50' y='56'>{value}</text>
      </svg>
      <figcaption>Armor class</figcaption>
    </figure>
  )
}

const toInt = (v) => (Number.isNaN(parseInt(v, 10)) ? 0 : parseInt(v, 10))

// Armor class editor. armor/onChange: character.armor (format in assets/armor.js); character for DEX.
// Each row's label suggests armor from dnd5eapi; picking one fills its AC and properties, any other text is a custom row.
export default function Armor({ armor: savedArmor, onChange, character }) {
  const id = useId()
  const armor = savedArmor || newArmor(character)
  const { armor: armorList, getArmorDetails } = useArmorData()
  // Lookups finish after more typing; they apply to the latest armor, and only while the row still names that armor
  const latest = useRef(armor)
  latest.current = armor

  const set = (changes) => onChange({ ...latest.current, ...changes })
  const setRow = (idx, changes) => set({ rows: latest.current.rows.map((r, i) => (i === idx ? { ...r, ...changes } : r)) })

  async function rename(idx, name) {
    setRow(idx, { name })
    const match = armorList.find((a) => a.name.toLowerCase() === name.trim().toLowerCase())
    if (!match) return
    const details = await getArmorDetails(match.index)
    if (!details || latest.current.rows[idx]?.name !== name) return

    const pick = armorPick(details, character)
    const { rows, properties } = latest.current
    set({
      rows: rows.map((r, i) => {
        if (i === idx) return { ...r, value: pick.value }
        if (r.name === DEXTERITY_ROW && pick.dexterity !== undefined) return { ...r, value: pick.dexterity }
        return r
      }),
      properties: [...properties, ...pick.properties.filter((p) => !properties.includes(p))]
    })
  }

  const armorRows = armor?.rows || []

  return (
    <div className='armor'>
      <AcShield value={armorClass(armor)} />

      <section className='armor-section' aria-labelledby={`${id}-breakdown`}>
        <h4 id={`${id}-breakdown`} className='armor-section-title'>Breakdown</h4>
        {armorRows?.map((r, idx) => (
          <div key={idx} className='armor-row' role='group' aria-label={`Row ${idx + 1}`}>
            <Input label='Label' val={r.name} onUpdate={(name) => rename(idx, name)} suggestions={armorList.map((a) => a.name)} />
            <Input add label='Value' val={r.value} onUpdate={(v) => setRow(idx, { value: toInt(v) })} />
            <IconButton
              size='sm'
              label={`Remove row ${idx + 1}`}
              onClick={() => set({ rows: armorRows.filter((_, i) => i !== idx) })}
            >
              <MdClose />
            </IconButton>
          </div>
        ))}
        <Button
          variant='text'
          size='sm'
          className='armor-section-add'
          onClick={() => set({ rows: [...armorRows, { name: '', value: 0 }] })}
        >
          <MdAdd /> Add row
        </Button>
      </section>

      <section className='armor-section' aria-labelledby={`${id}-properties`}>
        <h4 id={`${id}-properties`} className='armor-section-title'>Special properties</h4>
        <ChipSelect
          label='Special properties'
          values={armor.properties}
          onChange={(properties) => set({ properties })}
          suggestions={ARMOR_PROPERTY_SUGGESTIONS}
          allowCustomInput
        />
      </section>
    </div>
  )
}
