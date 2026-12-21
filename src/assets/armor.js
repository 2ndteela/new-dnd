import { modifierOf } from './abilities'

// Armor format stored on character.armor; armorClass(armor) gives the total.
// {
//   rows: [{ name, value }],   // every row the player sees in the breakdown; the AC is their sum
//   properties: ['Disadvantage on Stealth checks', ...]
// }

export const ARMOR_PROPERTY_SUGGESTIONS = [
  'Immune to critical hits',
  'Resistance to bludgeoning damage',
  'Resistance to piercing damage',
  'Resistance to slashing damage',
  'Advantage on Stealth checks',
  'Disadvantage on Stealth checks'
]

export const DEXTERITY_ROW = 'Dexterity'

const dexMod = (character) => modifierOf(character?.dex) ?? 0

// Unarmored to start: 10 + DEX
export const newArmor = (character) => ({
  rows: [{ name: 'Base', value: 10 }, { name: DEXTERITY_ROW, value: dexMod(character) }],
  properties: []
})

// What picking a dnd5eapi /equipment/{index} armor fills in:
// value for its row, the DEX row's value (undefined to leave it alone), and properties to add
export function armorPick(details, character) {
  const ac = details.armor_class || {}
  const isShield = details.index === 'shield'
  let dexterity
  if (!isShield) {
    if (!ac.dex_bonus) dexterity = 0
    else dexterity = ac.max_bonus ? Math.min(dexMod(character), ac.max_bonus) : dexMod(character)
  }
  const properties = []
  if (details.stealth_disadvantage) properties.push('Disadvantage on Stealth checks')
  if (details.str_minimum) properties.push(`Needs Strength ${details.str_minimum} (speed −10 ft otherwise)`)
  return { value: ac.base ?? 0, dexterity, properties }
}

export const armorClass = (armor) => (armor?.rows || []).reduce((sum, r) => sum + (Number(r.value) || 0), 0)
