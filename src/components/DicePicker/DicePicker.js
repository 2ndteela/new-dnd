import React, { useEffect, useRef, useState } from 'react'
import { KEYPAD_DICE } from '../../assets/dice'
import Button from '../Button/Button'
import DieIcon from '../DieIcon/DieIcon'
import './DicePicker.css'

// Button that pops out a grid of dice. Controlled: value is the die's sides (4, 6, ... 100, same as
// the dice roller) or null; onChange gets the new sides, or null when cleared.
export default function DicePicker({ value = null, onChange, label = 'Die' }) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const buttonRef = useRef(null)
  const itemRefs = useRef([])

  // Close on a click/tap outside or Escape; focus the current die so arrows work right away
  useEffect(() => {
    if (!open) return
    const current = Math.max(KEYPAD_DICE.indexOf(value), 0)
    itemRefs.current[current]?.focus()

    function handleOutside(e) {
      if (!containerRef.current?.contains(e.target)) setOpen(false)
    }
    function handleKey(e) {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('touchstart', handleOutside)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('touchstart', handleOutside)
      document.removeEventListener('keydown', handleKey)
    }
    // Only on open; re-focusing on every value change would fight the user
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  function choose(next) {
    onChange(next)
    setOpen(false)
    buttonRef.current?.focus()
  }

  // Arrows step through the dice in reading order, wrapping at the ends
  function moveFocus(e, idx) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const count = itemRefs.current.filter(Boolean).length
    itemRefs.current[(idx + step + count) % count]?.focus()
  }

  return (
    <div className='dice-picker' ref={containerRef}>
      <Button
        ref={buttonRef}
        variant='flat'
        className='dice-picker-trigger'
        aria-haspopup='menu'
        aria-expanded={open}
        aria-label={value ? `${label}: d${value}` : `${label}: none`}
        onClick={() => setOpen((v) => !v)}
      >
        <DieIcon sides={value} size={32} filled />
      </Button>
      {open && (
        <div className='dice-picker-menu' role='menu' aria-label={label}>
          {KEYPAD_DICE.map((sides, idx) => (
            <button
              key={sides}
              ref={(el) => { itemRefs.current[idx] = el }}
              type='button'
              role='menuitemradio'
              aria-checked={sides === value}
              className='dice-picker-option'
              onClick={() => choose(sides)}
              onKeyDown={(e) => moveFocus(e, idx)}
            >
              <DieIcon sides={sides} size={32} />
              d{sides}
            </button>
          ))}
          {value && (
            <button
              ref={(el) => { itemRefs.current[KEYPAD_DICE.length] = el }}
              type='button'
              role='menuitem'
              className='dice-picker-option dice-picker-clear'
              onClick={() => choose(null)}
              onKeyDown={(e) => moveFocus(e, KEYPAD_DICE.length)}
            >
              Clear
            </button>
          )}
        </div>
      )}
    </div>
  )
}
