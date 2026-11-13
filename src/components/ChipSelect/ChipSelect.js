import React, { useId, useRef, useState } from 'react'
import { MdAdd, MdArrowDropDown, MdArrowDropUp, MdClear } from 'react-icons/md'
import Button from '../Button/Button'
import IconButton from '../IconButton/IconButton'
import './chipSelect.css'

// A text field that collects values as dismissible chips.
// suggestions: strings or { key, label }. Values match their shape: strings, or { key, label } objects.
// Without suggestions, Enter or the add button turns the typed text into a chip. With suggestions, chips
// come from the list unless allowCustomInput is set; custom object values get a generated key.
// maxSelections: optional cap; the input disables once it's reached.
const keyOf = (s) => typeof s === 'string' ? s : s.key
const labelOf = (s) => typeof s === 'string' ? s : s.label
const sameLabel = (a, b) => labelOf(a).toLowerCase() === labelOf(b).toLowerCase()
const customKey = () => `custom-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export default function ChipSelect({ label, values, onChange, suggestions, maxSelections, allowCustomInput }) {
  const [userInput, setUserInput] = useState('')
  const [focused, setFocused] = useState(false)
  const [browsing, setBrowsing] = useState(false)
  const inputRef = useRef()
  const id = useId()

  const full = maxSelections !== undefined && values.length >= maxSelections
  const canCustom = !suggestions || allowCustomInput
  const objectMode = suggestions?.length > 0 && typeof suggestions[0] !== 'string'
  const text = userInput.trim()

  const isSelected = (s) => values.some((v) => keyOf(v) === keyOf(s) || sameLabel(v, s))
  const available = suggestions ? suggestions.filter((s) => !isSelected(s)) : []
  const matches = text ? available.filter((s) => labelOf(s).toLowerCase().includes(text.toLowerCase())) : available
  const exact = suggestions?.find((s) => sameLabel(s, text))
  const listOpen = Boolean(suggestions && focused && !full && (text || browsing))

  function add(chip) {
    if (!full && !isSelected(chip)) onChange([...values, chip])
    setUserInput('')
  }

  // Typed text matching a suggestion's label uses that suggestion, so custom input can't duplicate one
  function addTyped() {
    if (exact) add(exact)
    else if (canCustom) add(objectMode ? { key: customKey(), label: text } : text)
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') return setBrowsing(false)
    if (e.key !== 'Enter' || !text) return
    e.preventDefault()
    if (exact || canCustom) addTyped()
    else if (matches.length) add(matches[0])
  }

  function toggleBrowsing() {
    setBrowsing(!listOpen)
    inputRef.current.focus()
  }

  // Keeps focus in the input so clicking an option or a button doesn't blur it first
  const keepFocus = (e) => e.preventDefault()

  return (
    <div className='chip-select'>
      <div className='chip-select-anchor'>
        <div className='styled-input chip-select-field'>
          <input
            ref={inputRef}
            id={id}
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setFocused(true)}
            onBlur={() => { setFocused(false); setBrowsing(false) }}
            aria-describedby={`${id}-hint`}
            autoComplete='off'
            disabled={full}
          />
          {canCustom && text && !exact && (
            <IconButton label={`Add ${text}`} size='sm' onMouseDown={keepFocus} onClick={addTyped}><MdAdd /></IconButton>
          )}
          {suggestions && !text && (
            <IconButton label='Show options' size='sm' aria-expanded={listOpen} disabled={full} onMouseDown={keepFocus} onClick={toggleBrowsing}>
              {listOpen ? <MdArrowDropUp /> : <MdArrowDropDown />}
            </IconButton>
          )}
          <label htmlFor={id}>{label}</label>
        </div>
        {listOpen && (
          <ul className='chip-select-suggestions' aria-label={`${label} suggestions`}>
            {matches.length
              ? matches.map((s) => (
                <li key={keyOf(s)}>
                  <Button variant='ghost' fullWidth onMouseDown={keepFocus} onClick={() => add(s)}>{labelOf(s)}</Button>
                </li>
              ))
              : <li className='chip-select-empty'>{text ? 'No matches' : 'Everything is selected'}</li>}
          </ul>
        )}
      </div>
      <p className='chip-select-hint' id={`${id}-hint`} aria-live='polite'>
        {!focused && !full && text && (canCustom ? 'Press Enter or the add button to add it' : 'Pick an option from the list')}
      </p>
      {maxSelections !== undefined && (
        <p className='chip-select-count'>{values.length} of {maxSelections} selected</p>
      )}
      {values.length > 0 && (
        <ul className='chip-select-chips' aria-label={label}>
          {values.map((value) => (
            <li key={keyOf(value)} className='chip-select-chip'>
              <span>{labelOf(value)}</span>
              <IconButton label={`Remove ${labelOf(value)}`} size='sm' tone='danger' onClick={() => onChange(values.filter((v) => keyOf(v) !== keyOf(value)))}>
                <MdClear />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
