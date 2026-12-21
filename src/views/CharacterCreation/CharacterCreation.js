import React, { useEffect, useId, useState } from 'react'
import './CharacterCreation.css'
import { useLocalValue } from '../../assets/storage'
import { skillList, writeCharacter } from '../../assets/utilities'
import ClassTable from './components/ClassTable/ClassTable'
import SkillSortMenu from './components/SkillSortMenu/SkillSortMenu'
import ChipSelect from '../../components/ChipSelect/ChipSelect'
import IconButton from '../../components/IconButton/IconButton'
import CollapsibleCard from '../../components/CollapsibleCard/CollapsibleCard'
import { PiTreeViewThin } from 'react-icons/pi'
import { getAllLanguages } from '../../assets/services'
import Weapons from './components/Weapons/Weapons'
import Armor from './components/Armor/Armor'
import Spellcasting from './components/Spellcasting/Spellcasting'
import { armorClass, newArmor } from '../../assets/armor'
import { ABILITIES, modifierOf, signed, toNumber } from '../../assets/abilities'

// A single editable character sheet. Every field takes whatever the user types;
// guidance (modifiers, suggested skill bonuses) is shown alongside but never forced.

const SKILLS = skillList()
// `languages` is stored as free text (the history page edits it as a string), so chips round-trip through ", "
const splitLanguages = (text) => String(text || '').split(/[,\n]/).map((l) => l.trim()).filter(Boolean)

// "3 weapons" / "1 spell" for a collapsed card
const countOf = (list, noun) => `${(list || []).length} ${noun}${(list || []).length === 1 ? '' : 's'}`

const SKILL_ORDERS = [{ value: 'a-z', label: 'A - Z' }, { value: 'ability', label: 'By ability' }]

const levelsOf = (classes) => classes.reduce((sum, c) => sum + (Number.isFinite(toNumber(c.level)) ? toNumber(c.level) : 0), 0)
const proficiencyBonus = (level) => {
  const lvl = toNumber(level)
  return Number.isFinite(lvl) ? 2 + Math.floor((Math.min(Math.max(lvl, 1), 20) - 1) / 4) : 2
}

// Empty stays '' so a cleared field doesn't snap back to 0
const parseNumber = (raw) => (raw === '' ? '' : Number(raw))

function NumberField({ label, value, onChange, placeholder, className = '' }) {
  const id = useId()
  return (
    <div className={`styled-input sheet-number ${className}`}>
      <input
        id={id}
        type='number'
        inputMode='numeric'
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(parseNumber(e.target.value))}
      />
      <label htmlFor={id}>{label}</label>
    </div>
  )
}

function TextField({ label, value, onChange }) {
  const id = useId()
  return (
    <div className='styled-input sheet-text'>
      <input id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
      <label htmlFor={id}>{label}</label>
    </div>
  )
}

export default function CharacterCreation() {
  const character = useLocalValue('character') || {}
  // Older characters stored class names as strings; ClassTable owns the object rows
  const classes = (character.classes || []).filter((c) => c && typeof c === 'object')
  const proficient = character.skillProficiencies || []
  const profBonus = proficiencyBonus(levelsOf(classes) || 1)
  const [linkSkills, setLinkSkills] = useState(true)
  const [skillOrder, setSkillOrder] = useState('a-z')
  // SRD languages from dnd5eapi; homebrew ones (or any, if the fetch fails) can be typed in
  const [languages, setLanguages] = useState([])

  useEffect(() => {
    let active = true
    getAllLanguages().then((names) => { if (active) setLanguages(names) })
    return () => { active = false }
  }, [])
  // Each ability with skills (not Constitution) gets an eye button that highlights them: hover/focus previews, click pins (for touch)
  const [hoveredBase, setHoveredBase] = useState(null)
  const [pinnedBase, setPinnedBase] = useState(null)
  const activeBase = hoveredBase ?? pinnedBase

  const update = (changes) => writeCharacter({ ...character, ...changes })
  const set = (field) => (value) => update({ [field]: value })

  // With linkSkills on, related skills that have a value shift by the change in modifier,
  // so anything the user added on top (items, feats) is kept. Empty skills already follow via their suggestion.
  function setAbility(ability, value) {
    const changes = { [ability.field]: value }
    const delta = (modifierOf(value) ?? 0) - (modifierOf(character[ability.field]) ?? 0)
    if (linkSkills && delta) {
      SKILLS
        .filter((s) => s.base === ability.base && Number.isFinite(toNumber(character[s.field])))
        .forEach((s) => { changes[s.field] = toNumber(character[s.field]) + delta })
    }
    update(changes)
  }

  function toggleProficiency(field) {
    update({
      skillProficiencies: proficient.includes(field) ? proficient.filter((f) => f !== field) : [...proficient, field]
    })
  }

  function suggestedSkill(skill) {
    const ability = ABILITIES.find((a) => a.base === skill.base)
    const mod = modifierOf(character[ability.field]) ?? 0
    return mod + (proficient.includes(skill.field) ? profBonus : 0)
  }

  function renderSkill(skill, showBase) {
    const ability = ABILITIES.find((a) => a.base === skill.base)
    const highlighted = skill.base === activeBase
    return (
      <li key={skill.field} className={highlighted ? 'sheet-skill sheet-skill-highlight' : 'sheet-skill'}>
        <input
          type='checkbox'
          className='sheet-checkbox'
          aria-label={`${skill.name} proficiency`}
          checked={proficient.includes(skill.field)}
          onChange={() => toggleProficiency(skill.field)}
        />
        <input
          type='number'
          inputMode='numeric'
          className='sheet-skill-input'
          aria-label={`${skill.name} bonus`}
          value={character[skill.field] ?? ''}
          placeholder={signed(suggestedSkill(skill))}
          onChange={(e) => set(skill.field)(parseNumber(e.target.value))}
        />
        <span className='sheet-skill-name'>{skill.name}</span>
        {showBase && <span className='sheet-skill-base'>{ability.abbr}</span>}
      </li>
    )
  }

  return (
    <div className='character-sheet'>
      <section className='sheet-identity' aria-label='Identity'>
        <TextField label='Name' value={character.name} onChange={set('name')} />
        <ClassTable />
        <ChipSelect
          label='Languages'
          values={splitLanguages(character.languages)}
          suggestions={languages}
          allowCustomInput
          onChange={(list) => update({ languages: list.join(', ') })}
        />
      </section>

      <div className='sheet-body'>
        <section className='sheet-abilities' aria-labelledby='sheet-abilities-title'>
          <div className='sheet-section-header'>
            <h3 id='sheet-abilities-title'>Ability scores</h3>
            <label className='sheet-toggle'>
              <input
                type='checkbox'
                className='sheet-checkbox'
                checked={linkSkills}
                onChange={(e) => setLinkSkills(e.target.checked)}
              />
              Update skills
            </label>
          </div>
          <ul className='sheet-ability-list'>
            {ABILITIES.map((a) => {
              const mod = modifierOf(character[a.field])
              return (
                <li key={a.field} className={a.base === activeBase ? 'sheet-ability sheet-ability-active' : 'sheet-ability'}>
                  <NumberField label={a.label} value={character[a.field]} onChange={(value) => setAbility(a, value)} placeholder='10' />
                  <span className='sheet-ability-mod' aria-label={`${a.label} modifier`}>
                    {mod === null ? '–' : signed(mod)}
                  </span>
                  {SKILLS.some((s) => s.base === a.base) ? (
                    <IconButton
                      size='sm'
                      label={`Highlight ${a.label} skills`}
                      aria-pressed={pinnedBase === a.base}
                      className='sheet-ability-highlight'
                      onMouseEnter={() => setHoveredBase(a.base)}
                      onMouseLeave={() => setHoveredBase(null)}
                      onFocus={() => setHoveredBase(a.base)}
                      onBlur={() => setHoveredBase(null)}
                      onClick={() => setPinnedBase((pinned) => (pinned === a.base ? null : a.base))}
                    >
                      <PiTreeViewThin />
                    </IconButton>
                  ) : (
                    // Holds the button's space so modifier boxes line up
                    <span className='sheet-ability-highlight-spacer' aria-hidden='true' />
                  )}
                </li>
              )
            })}
          </ul>
        </section>

        <section className='sheet-skills' aria-labelledby='sheet-skills-title'>
          <div className='sheet-section-header'>
            <div className='sheet-section-title'>
              <h3 id='sheet-skills-title'>Skills</h3>
              <span className='sheet-hint'>Proficiency bonus {signed(profBonus)}</span>
            </div>
            <SkillSortMenu value={skillOrder} options={SKILL_ORDERS} onChange={setSkillOrder} />
          </div>
          {skillOrder === 'ability' ? (
            <div className='sheet-skill-groups'>
              {ABILITIES.map((a) => {
                const skills = SKILLS.filter((s) => s.base === a.base)
                // Constitution has no skills
                if (!skills.length) return null
                const titleId = `sheet-skill-group-${a.field}`
                return (
                  <div key={a.field} className='sheet-skill-group'>
                    <h4 id={titleId} className='sheet-skill-group-title'>{a.label}</h4>
                    <ul className='sheet-skill-list' aria-labelledby={titleId}>
                      {skills.map((skill) => renderSkill(skill, false))}
                    </ul>
                  </div>
                )
              })}
            </div>
          ) : (
            <ul className='sheet-skill-list sheet-skill-list-flat'>
              {SKILLS.map((skill) => renderSkill(skill, true))}
            </ul>
          )}
        </section>
        <div className='sheet-loadout'>
          <CollapsibleCard className='weapons-loadout' title='Weapons' summary={countOf(character.weapons, 'weapon')}>
            <Weapons
              weapons={character.weapons}
              onChange={set('weapons')}
              character={character}
              profBonus={profBonus}
            />
          </CollapsibleCard>
          <CollapsibleCard className='armour-loadout' title='Armor' summary={`AC ${armorClass(character.armor || newArmor(character))}`}>
            <Armor armor={character.armor} onChange={set('armor')} character={character} />
          </CollapsibleCard>
        </div>
        <CollapsibleCard className='sheet-spells' title='Spellcasting' summary={countOf(character.spells, 'spell')}>
          <Spellcasting character={character} onChange={update} />
        </CollapsibleCard>
      </div>
    </div>
  )
}
