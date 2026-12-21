import React, { useId, useState } from 'react'
import { MdExpandLess, MdExpandMore } from 'react-icons/md'
import './collapsibleCard.css'

// A card whose title toggles its body. summary: optional short text shown beside the title while collapsed
// (e.g. "3 weapons"). className goes on the outer section, so callers keep their own card styling.
export default function CollapsibleCard({ title, summary, className = '', defaultOpen = true, children }) {
  const id = useId()
  const [open, setOpen] = useState(defaultOpen)

  return (
    <section className={`collapsible-card${open ? ' open' : ''} ${className}`.trim()} aria-labelledby={`${id}-title`}>
      <h3 className='collapsible-card-title'>
        <button
          type='button'
          id={`${id}-title`}
          className='collapsible-card-toggle'
          aria-expanded={open}
          aria-controls={`${id}-body`}
          onClick={() => setOpen(!open)}
        >
          <span>{title}</span>
          {!open && summary && <span className='collapsible-card-summary'>{summary}</span>}
          {open ? <MdExpandLess aria-hidden='true' /> : <MdExpandMore aria-hidden='true' />}
        </button>
      </h3>
      <div id={`${id}-body`} className='collapsible-card-body' hidden={!open}>
        {children}
      </div>
    </section>
  )
}
