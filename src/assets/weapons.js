import { modifierOf } from './abilities'
import { parseFormula } from './dice'

// Weapon format stored on character.weapons. Dice use the same { count, sides } shape as parseFormula;
// weaponRolls turns a weapon into formulas the roller takes (rollDice / parseDiceFormula).
// {
//   id, name,
//   damage: { count, sides, type },
//   twoHandedDamage: { count, sides } | null,      // versatile weapons only
//   bonusDamage: [{ count, sides, type }],         // extra dice (1d4 fire); no ability modifier
//   damageModifier: { value, ability },            // ability: character field ('strength', 'dex', ...) or null
//   hitModifier: { value, ability, proficient },
//   ranges: [{ kind: 'melee' | 'short' | 'long', distance }],
//   properties: ['Finesse', ...],
//   mastery: 'Nick' | ''
// }
// With an ability set, a modifier is live: ability mod (+ proficiency bonus for hit). Without one, value
// is the whole modifier. value is also kept up to date on save, as a snapshot for readers without the character.

export const DAMAGE_TYPES = ['Acid', 'Bludgeoning', 'Cold', 'Fire', 'Force', 'Lightning', 'Necrotic', 'Piercing', 'Poison', 'Psychic', 'Radiant', 'Slashing', 'Thunder']
export const RANGE_KINDS = [
  { value: 'melee', label: 'Melee' },
  { value: 'short', label: 'Short' },
  { value: 'long', label: 'Long' }
]

const newId = () => `weapon-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const newWeapon = () => ({
  id: newId(),
  name: '',
  damage: { count: 1, sides: null, type: '' },
  twoHandedDamage: { count: 1, sides: null },
  bonusDamage: [],
  damageModifier: { value: 0, ability: 'strength' },
  hitModifier: { value: 0, ability: 'strength', proficient: true },
  ranges: [],
  properties: [],
  mastery: ''
})

// A saved weapon in the shape the form edits: optional parts filled with empty defaults
export const editableWeapon = (weapon) => ({
  ...newWeapon(),
  ...weapon,
  twoHandedDamage: weapon.twoHandedDamage || { count: 1, sides: null },
  bonusDamage: weapon.bonusDamage || []
})

// The form's draft as it's saved: trimmed name, two-handed dice only on versatile weapons, empty bonus
// rows dropped, and each modifier's value set to its current total
export function finalizeWeapon(draft, character, profBonus) {
  const snapshot = (mod) => ({ ...mod, value: resolveModifier(mod, character, profBonus) })
  return {
    ...draft,
    name: draft.name.trim(),
    twoHandedDamage: isVersatile(draft) && draft.twoHandedDamage.sides ? draft.twoHandedDamage : null,
    bonusDamage: draft.bonusDamage.filter((d) => d.sides),
    damageModifier: snapshot(draft.damageModifier),
    hitModifier: snapshot(draft.hitModifier)
  }
}

export const isVersatile = (weapon) => weapon.properties.some((p) => p.toLowerCase() === 'versatile')

export function resolveModifier(modifier, character, profBonus) {
  if (!modifier.ability) return Number(modifier.value) || 0
  return (modifierOf(character?.[modifier.ability]) ?? 0) + (modifier.proficient ? profBonus : 0)
}

const withMod = (base, mod) => `${base}${mod ? ` ${mod > 0 ? '+' : '-'} ${Math.abs(mod)}` : ''}`
const diceText = (d) => (d?.sides ? `${d.count}d${d.sides}` : '')
const bonusDice = (weapon) => (weapon.bonusDamage || []).filter((d) => d.sides)

// Formulas the roller reads: 'd20 + 5', '1d8 + 1d6 + 1d4 + 3'. Bonus dice ride along with both the
// one- and two-handed damage; the modifier goes last. damage/twoHanded are '' without a main die.
export function weaponRolls(weapon, character, profBonus) {
  const damageMod = resolveModifier(weapon.damageModifier, character, profBonus)
  const damageFormula = (main) => {
    if (!main?.sides) return ''
    return withMod([main, ...bonusDice(weapon)].map(diceText).join(' + '), damageMod)
  }

  return {
    hit: withMod('d20', resolveModifier(weapon.hitModifier, character, profBonus)),
    damage: damageFormula(weapon.damage),
    twoHanded: damageFormula(weapon.twoHandedDamage)
  }
}

// Readable damage with types: '1d8 + 3 Slashing + 1d4 Fire + 1d6 Necrotic'
export function describeDamage(weapon, character, profBonus) {
  if (!weapon.damage.sides) return ''
  const damageMod = resolveModifier(weapon.damageModifier, character, profBonus)
  const typed = (text, type) => (type ? `${text} ${type}` : text)
  return [
    typed(withMod(diceText(weapon.damage), damageMod), weapon.damage.type),
    ...bonusDice(weapon).map((d) => typed(diceText(d), d.type))
  ].join(' + ')
}

// Ranged weapons use DEX, finesse weapons whichever of STR/DEX is higher (STR on a tie), everything else STR
function attackAbility(details, character) {
  const has = (list, index) => (list || []).some((x) => x.index === index)
  if (has(details.equipment_categories, 'ranged-weapons')) return 'dex'
  if (has(details.properties, 'finesse')) {
    return (modifierOf(character?.dex) ?? 0) > (modifierOf(character?.strength) ?? 0) ? 'dex' : 'strength'
  }
  return 'strength'
}

function dice(damage) {
  const parsed = parseFormula(damage?.damage_dice)
  return parsed ? { count: parsed.count, sides: parsed.sides } : { count: 1, sides: null }
}

// Builds a weapon (format above) from a dnd5eapi /equipment/{index} response
export function weaponFromDetails(details, character) {
  const ability = attackAbility(details, character)
  const ranged = (details.equipment_categories || []).some((c) => c.index === 'ranged-weapons')
  const ranges = []
  if (ranged) {
    if (details.range?.normal) ranges.push({ kind: 'short', distance: details.range.normal })
    if (details.range?.long) ranges.push({ kind: 'long', distance: details.range.long })
  } else {
    ranges.push({ kind: 'melee', distance: details.range?.normal ?? 5 })
    if (details.throw_range?.normal) ranges.push({ kind: 'short', distance: details.throw_range.normal })
    if (details.throw_range?.long) ranges.push({ kind: 'long', distance: details.throw_range.long })
  }

  return {
    ...newWeapon(),
    name: details.name,
    damage: { ...dice(details.damage), type: details.damage?.damage_type?.name || '' },
    twoHandedDamage: dice(details.two_handed_damage),
    damageModifier: { value: 0, ability },
    hitModifier: { value: 0, ability, proficient: true },
    ranges,
    properties: (details.properties || []).map((p) => p.name),
    mastery: details.mastery?.name || ''
  }
}
