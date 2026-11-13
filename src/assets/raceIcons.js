import {
  GiDragonHead, GiDwarfFace, GiElfEar, GiGears, GiElfHelmet, GiOrcHead, GiBarefoot, GiPerson, GiDevilMask, GiHood
} from 'react-icons/gi'

// Race names are free text, so match on keywords; "half-elf"/"half-orc" are checked before "elf"/"orc"
const RACE_ICONS = [
  ['dragonborn', GiDragonHead],
  ['dwarf', GiDwarfFace],
  ['half-elf', GiElfHelmet],
  ['half elf', GiElfHelmet],
  ['half-orc', GiOrcHead],
  ['half orc', GiOrcHead],
  ['elf', GiElfEar],
  ['gnome', GiGears],
  ['halfling', GiBarefoot],
  ['human', GiPerson],
  ['tiefling', GiDevilMask]
]

// Homebrew or blank races get a hooded figure
export function getRaceIcon(raceName) {
  const text = String(raceName || '').toLowerCase()
  const match = RACE_ICONS.find(([keyword]) => text.includes(keyword))
  return match ? match[1] : GiHood
}
