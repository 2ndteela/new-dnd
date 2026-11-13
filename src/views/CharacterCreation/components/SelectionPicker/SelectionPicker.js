import React, { useCallback, useEffect, useState } from 'react'
import { loadCharacter, writeCharacter } from '../../../../assets/utilities'
import Button from '../../../../components/Button/Button'
import './SelectionPicker.css'

// Shared building blocks for the character creation pickers (class, race, …):
// a tab per option plus a Homebrew tab, and a details panel for the selected one.

export const HOMEBREW = 'homebrew'

export const ABILITIES = [
  ['STR', 'Strength'], ['DEX', 'Dexterity'], ['CON', 'Constitution'],
  ['INT', 'Intelligence'], ['WIS', 'Wisdom'], ['CHA', 'Charisma']
]
export const abilityName = (abbr) => (ABILITIES.find(([a]) => a === abbr) || [abbr, abbr])[1]

// Merges a step's choices into the character being created
export function saveToCharacter(changes) {
  const character = loadCharacter() || {}
  writeCharacter({ ...character, ...changes })
}

// Loads every option up front so the picker renders once, then opens on the saved choice.
// findSaved(options, character) returns the index to open (or HOMEBREW), or undefined for the first option.
export function useSelectionLoader(loadAll, findSaved) {
  const [options, setOptions] = useState(null)
  const [loadError, setLoadError] = useState(false)
  const [activeTab, setActiveTab] = useState(null)

  const load = useCallback(async () => {
    setLoadError(false)
    try {
      const all = await loadAll()
      setOptions(all)
      const saved = findSaved(all, loadCharacter() || {})
      setActiveTab((current) => current || saved || all[0]?.index)
    }
    catch (err) {
      console.error(err)
      setLoadError(true)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load() }, [load])

  return { options, loadError, reload: load, activeTab, setActiveTab }
}

export function PickerStatus({ loadError, onRetry, what }) {
  if (loadError) {
    return (
      <div className='picker-status'>
        Couldn't load the {what}.
        <Button variant='flat' size='sm' onClick={onRetry}>Try again</Button>
      </div>
    )
  }
  return <div className='picker-status hint-text'>Loading {what}…</div>
}

// tabs: [{ index, name, Icon }]; the Homebrew tab is added at the end
export function SelectionPicker({ label, tabs, homebrewIcon: HomebrewIcon, activeTab, onSelect, children }) {
  const allTabs = [...tabs, { index: HOMEBREW, name: 'Homebrew', Icon: HomebrewIcon }]
  const idFor = (index) => `${label.toLowerCase()}-tab-${index}`

  // Keep the chosen tab visible in the scrolling tab row (phones, or reopening on a saved choice)
  useEffect(() => {
    if (activeTab) document.getElementById(idFor(activeTab))?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [activeTab]) // eslint-disable-line react-hooks/exhaustive-deps

  // Arrow keys move between tabs, as screen reader users expect
  function onKeyDown(e) {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return
    const order = allTabs.map((t) => t.index)
    const next = order[(order.indexOf(activeTab) + (e.key === 'ArrowRight' ? 1 : order.length - 1)) % order.length]
    onSelect(next)
    document.getElementById(idFor(next))?.focus()
  }

  return (
    <div className='picker'>
      <div className='picker-tabs' role='tablist' aria-label={label} onKeyDown={onKeyDown}>
        {allTabs.map(({ index, name, Icon }) => {
          const selected = activeTab === index
          return (
            <Button
              key={index}
              id={idFor(index)}
              variant='text'
              role='tab'
              aria-selected={selected}
              aria-controls={`${label.toLowerCase()}-panel`}
              tabIndex={selected ? 0 : -1}
              className={`picker-tab${selected ? ' selected' : ''}${index === HOMEBREW ? ' homebrew' : ''}`}
              onClick={() => onSelect(index)}
            >
              {Icon && <Icon aria-hidden='true' />}
              <span>{name}</span>
            </Button>
          )
        })}
      </div>
      <div id={`${label.toLowerCase()}-panel`} className='picker-panel' role='tabpanel' aria-labelledby={activeTab ? idFor(activeTab) : undefined}>
        {children}
      </div>
    </div>
  )
}

export function PickerHero({ Icon, title, subtitle }) {
  return (
    <div className='picker-hero'>
      <span className='picker-hero-icon' aria-hidden='true'>{Icon && <Icon />}</span>
      <div className='picker-hero-text'>
        <h3 className='picker-hero-name'>{title}</h3>
        {subtitle && <span className='picker-hero-sub'>{subtitle}</span>}
      </div>
    </div>
  )
}

export function InfoGrid({ children }) {
  return <div className='picker-info-grid'>{children}</div>
}

export function InfoCard({ title, children, wide }) {
  return (
    <section className={`picker-info-card${wide ? ' wide' : ''}`}>
      <h4 className='picker-info-title'>{title}</h4>
      <div className='picker-info-body'>{children}</div>
    </section>
  )
}

export function Chips({ items }) {
  return <div className='picker-chips'>{items.map((item) => <span key={item} className='picker-chip'>{item}</span>)}</div>
}

export function Muted({ children }) {
  return <span className='picker-muted'>{children}</span>
}

// A row of toggle buttons for the homebrew forms.
// options: [{ value, label, title }]; isOn(value) says which are pressed.
export function OptionGroup({ legend, hint, options, isOn, onToggle }) {
  return (
    <fieldset className='homebrew-field'>
      <legend className='picker-info-title'>{legend}{hint && <Muted>{hint}</Muted>}</legend>
      <div className='homebrew-options'>
        {options.map((o) => {
          const on = isOn(o.value)
          return (
            <Button key={o.value} variant={on ? 'primary' : 'flat'} size='sm' aria-pressed={on} title={o.title} onClick={() => onToggle(o.value)}>
              {o.label}
            </Button>
          )
        })}
      </div>
    </fieldset>
  )
}

export function HomebrewForm({ children }) {
  return <div className='homebrew-form'>{children}</div>
}
