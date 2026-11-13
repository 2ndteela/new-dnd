import {
  GiBattleAxe, GiLyre, GiHolySymbol, GiOakLeaf, GiCrossedSwords, GiFist, GiCheckedShield,
  GiBowArrow, GiPlainDagger, GiFireball, GiPentacle, GiPointyHat, GiGears, GiDiceTwentyFacesTwenty
} from 'react-icons/gi'

// Class names are free text, so match on keywords ("Paladin 5 / Fighter 2" uses the first match)
const CLASS_ICONS = [
  ['barbarian', GiBattleAxe],
  ['bard', GiLyre],
  ['cleric', GiHolySymbol],
  ['druid', GiOakLeaf],
  ['fighter', GiCrossedSwords],
  ['monk', GiFist],
  ['paladin', GiCheckedShield],
  ['ranger', GiBowArrow],
  ['rogue', GiPlainDagger],
  ['sorcerer', GiFireball],
  ['warlock', GiPentacle],
  ['wizard', GiPointyHat],
  ['artificer', GiGears]
]

// Homebrew or blank classes get a d20
export function getClassIcon(className) {
  const text = String(className || '').toLowerCase()
  const match = CLASS_ICONS
    .map(([keyword, Icon]) => [text.indexOf(keyword), Icon])
    .filter(([at]) => at >= 0)
    .sort((a, b) => a[0] - b[0])[0]
  return match ? match[1] : GiDiceTwentyFacesTwenty
}
