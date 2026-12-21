import { ABILITIES, modifierOf } from './abilities'

// Spell format stored in character.spells (see docs/database-schema.md):
// { name, level (0 = cantrip; older spells may say 'Cantrip'), description, castingTime, duration, range,
//   damage, con, somatic, vocal }
// character.spellSlots: [{ maxSlots, usedSlots }], index 0 = level 1
// character.spellcastingAbility: an ABILITIES abbr ('INT', 'CHA', …) to tie the modifier to that score, or '' to use spellMod

export const spellcastingAbility = (character) => ABILITIES.find((a) => a.abbr === character?.spellcastingAbility) || null

// The modifier to show: the tied ability's, or whatever was typed into spellMod
export function spellModifier(character) {
  const ability = spellcastingAbility(character)
  return ability ? modifierOf(character[ability.field]) ?? 0 : character?.spellMod
}

export const SPELL_LEVELS = [
  { value: 0, label: 'Cantrip' },
  ...Array.from({ length: 9 }, (_, i) => ({ value: i + 1, label: `Level ${i + 1}` }))
]

export const newSpell = () => ({
  name: '', level: 0, description: '', castingTime: '', duration: '', range: '', damage: '',
  con: false, somatic: false, vocal: false
})

// 0 for cantrips, whichever way they were saved
export const spellLevel = (spell) => {
  const n = parseInt(spell.level, 10)
  return Number.isNaN(n) ? 0 : n
}

export const levelLabel = (spell) => SPELL_LEVELS[spellLevel(spell)]?.label ?? `Level ${spellLevel(spell)}`

// Lowest level first, then A–Z; stable for equal spells
export const sortSpells = (spells) => [...spells].sort((a, b) => spellLevel(a) - spellLevel(b) || a.name.localeCompare(b.name))

// A stored spell from a dnd5eapi /spells/{index} response
export function spellFromHandbook(details) {
  const components = details.components || []
  const spell = {
    name: details.name,
    level: details.level ?? 0,
    range: details.range || '',
    description: details.description || (details.desc || []).join('\n'),
    con: Boolean(details.concentration),
    somatic: components.includes('S'),
    vocal: components.includes('V'),
    duration: details.duration || '',
    castingTime: details.casting_time || '',
    damage: ''
  }

  const bySlot = details.damage?.damage_at_slot_level
  if (bySlot) {
    const [first, ...higher] = Object.keys(bySlot)
    spell.damage = bySlot[first]
    if (higher.length) spell.description += `\n\nAt higher levels: ${higher.map((k) => `${k}: ${bySlot[k]}`).join(', ')}`
  }
  // 2024 spells describe scaling in text rather than per-slot damage
  if (details.higher_level) spell.description += `\n\nUsing a Higher-Level Spell Slot: ${details.higher_level}`
  return spell
}
