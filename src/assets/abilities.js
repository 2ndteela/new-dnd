// Ability scores as the character sheet stores them. field is the key on the character object;
// base matches skillList()'s `base`.
export const ABILITIES = [
  { field: 'strength', label: 'Strength', abbr: 'STR', base: 'Str' },
  { field: 'dex', label: 'Dexterity', abbr: 'DEX', base: 'Dex' },
  { field: 'const', label: 'Constitution', abbr: 'CON', base: 'Con' },
  { field: 'intelligence', label: 'Intelligence', abbr: 'INT', base: 'Int' },
  { field: 'wisdom', label: 'Wisdom', abbr: 'WIS', base: 'Wis' },
  { field: 'charisma', label: 'Charisma', abbr: 'CHA', base: 'Chr' }
]

export const toNumber = (value) => (value === '' || value === undefined || value === null ? NaN : Number(value))
export const signed = (n) => (n >= 0 ? `+${n}` : `${n}`)
// null when the score is blank or not a number
export const modifierOf = (score) => (Number.isFinite(toNumber(score)) ? Math.floor((toNumber(score) - 10) / 2) : null)
