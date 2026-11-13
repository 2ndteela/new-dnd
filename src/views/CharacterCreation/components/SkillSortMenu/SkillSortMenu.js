import React, { useEffect, useRef, useState } from 'react'
import { MdCheck, MdSort } from 'react-icons/md'
import IconButton from '../../../../components/IconButton/IconButton'
import './SkillSortMenu.css'

// Icon button that pops out a menu of skill orders. options: [{ value, label }]
export default function SkillSortMenu({ value, options, onChange }) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const buttonRef = useRef(null)
  const itemRefs = useRef([])

  // Close on a click/tap outside or Escape; focus the current choice so arrows work right away
  useEffect(() => {
    if (!open) return
    const current = Math.max(options.findIndex((o) => o.value === value), 0)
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

  function moveFocus(e, idx) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    itemRefs.current[(idx + step + options.length) % options.length]?.focus()
  }

  return (
    <div className='skill-sort' ref={containerRef}>
      <IconButton
        ref={buttonRef}
        label='Sort skills'
        aria-haspopup='menu'
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <MdSort />
      </IconButton>
      {open && (
        <div className='skill-sort-menu' role='menu' aria-label='Sort skills'>
          {options.map((o, idx) => (
            <button
              key={o.value}
              ref={(el) => { itemRefs.current[idx] = el }}
              type='button'
              role='menuitemradio'
              aria-checked={o.value === value}
              className='skill-sort-option'
              onClick={() => choose(o.value)}
              onKeyDown={(e) => moveFocus(e, idx)}
            >
              <span className='skill-sort-check' aria-hidden='true'>{o.value === value && <MdCheck />}</span>
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
