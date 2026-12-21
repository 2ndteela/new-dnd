import React from 'react'
import { TbCircleNumber1Filled, TbCircleNumber2Filled } from 'react-icons/tb'
import { useLocalValue } from '../../../../assets/storage'
import { ABILITIES } from '../../../../assets/abilities'
import './StatsSuggestion.css'
import StatBox from '../../../../components/StatBox/StatBox'

// Displays the 6 basic attributes for a character, previewed with the D&D standard set.
// The class step saves `abilityPriority` (primary first, then secondary); those get the 15 and 14.
// The rest of the set fills in by FILL_ORDER, and race bonuses are added once a race is chosen.
// Every box renders the same lines (blank when empty) so they all stay the same size;
// the rank is a numbered badge in the corner, so it takes no line of its own.

const STANDARD_SET = [15, 14, 13, 12, 10, 8]

// CON keeps everyone alive, DEX helps armor class; the rest rarely matter outside a class's focus
const FILL_ORDER = ['CON', 'DEX', 'WIS', 'STR', 'CHA', 'INT']

const RANKS = [
  { name: 'primary', label: 'Primary', Icon: TbCircleNumber1Filled, color: 'var(--color-accent)' },
  { name: 'secondary', label: 'Secondary', Icon: TbCircleNumber2Filled, color: 'var(--color-primary)' }
]

// abilityPriority: ['INT', 'WIS'] → { INT: 15, WIS: 14, CON: 13, DEX: 12, STR: 10, CHA: 8 }
function suggestScores(abilityPriority) {
  const order = [...new Set([...abilityPriority, ...FILL_ORDER])]
  return Object.fromEntries(order.map((abbr, i) => [abbr, STANDARD_SET[i]]))
}

const BLANK = '\u00a0'

const modifier = (score) => {
  const mod = Math.floor((score - 10) / 2)
  return mod
}

function StatSuggestionBox({ title, score, bonus, rank }) {
  const total = score && score + bonus
  return (
    <div className={`stat-suggestion${rank ? ` ${rank.name}` : ''}`}>
      {rank && (
        <span className='stat-suggestion-rank' title={rank.label}>
          <rank.Icon aria-hidden='true' />
          <span className='stat-suggestion-rank-label'>{rank.label}</span>
        </span>
      )}
      <span className='stat-suggestion-title'>{title}</span>
      <span className='stat-suggestion-score'>{total || '-'}</span>
      <span className='stat-suggestion-modifier'>{total ? modifier(total) : BLANK}</span>
      <span className='stat-suggestion-bonus'>{total && bonus > 0 ? `${score} +${bonus} race` : BLANK}</span>
    </div>
  )
}

export default function StatsSuggestion() {
  const character = useLocalValue('character') || {}
  const priority = character.abilityPriority || []
  const scores = priority.length ? suggestScores(priority) : {}
  // No race until one is picked; bonuses only count from then
  const race = character.race || (character.homebrewRace ? 'Homebrew race' : '')
  const bonusFor = (abbr) => (race ? character.raceAbilityBonuses || [] : [])
    .filter((b) => b.ability === abbr)
    .reduce((sum, b) => sum + b.bonus, 0)

  return (
    <section className='stats-suggestion' aria-label='Suggested ability scores'>
      <div className='stats-suggestion-header'>
        <h3 className='stats-suggestion-heading'>Suggested stats <span>(standard set)</span></h3>
        <span className='stats-suggestion-race'>{race ? `${race} bonuses included` : 'No race selected'}</span>
      </div>
      <div className='stats-suggestion-container'>
        {ABILITIES.map(({ abbr, label: name }) => {
          const rank = RANKS[priority.indexOf(abbr)]
          // Blank until the class step picks a priority
          const total = scores[abbr] && scores[abbr] + bonusFor(abbr)
          return (
            <StatBox
              key={abbr}
              name={name}
              main={total || '-'}
              save={total ? modifier(total) : '-'}
              clickDisabled
              badge={rank?.Icon}
              badgeLabel={rank?.label}
              highlightColor={rank?.color}
            />
          )
        })}
      </div>
    </section>
  )
}
