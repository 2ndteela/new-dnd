import React, { useEffect, useState } from 'react'
import { MdClose } from 'react-icons/md'
import Input from '../../../../components/Input/Input'
import Button from '../../../../components/Button/Button'
import IconButton from '../../../../components/IconButton/IconButton'
import './ClassTable.css'
import { useLocalValue } from '../../../../assets/storage'
import { writeCharacter } from '../../../../assets/utilities'
import { getAllClasses } from '../../../../assets/services'

const EMPTY_CLASS = { class: '', subClass: '', level: '' }
const MAX_LEVEL = 20

const levelOf = (c) => (Number.isFinite(Number(c.level)) ? Number(c.level) : 0)
const isComplete = (c) => !!c.class?.trim() && levelOf(c) > 0

// "Rogue (Thief) 3"
const describeClass = (c) => {
  const subClass = c.subClass?.trim()
  return [c.class.trim(), subClass && `(${subClass})`, c.level].filter(Boolean).join(' ')
}

// Empty stays '' so a cleared field doesn't snap back; the +/- buttons send NaN when the field is empty
const parseLevel = (value) => {
  if (value === '') return ''
  const level = Number(value)
  return Number.isFinite(level) ? Math.min(Math.max(level, 1), MAX_LEVEL) : 1
}

function ClassRow({ characterClass, idx, update, remove, classNames }) {
  const c = characterClass
  return (
    <div className='class-row'>
      <div className='class-row-name'>
        <Input label='Class' suggestions={classNames} val={c.class} onUpdate={(value) => update(idx, 'class', value)} />
      </div>
      <div className='class-row-sub'>
        <Input label='Subclass' val={c.subClass} onUpdate={(value) => update(idx, 'subClass', value)} />
      </div>
      <div className='class-row-level'>
        <Input add label='Level' minValue='1' maxValue={`${MAX_LEVEL}`} val={c.level} onUpdate={(value) => update(idx, 'level', parseLevel(value))} />
      </div>
      {remove && (
        <IconButton label={`Remove ${c.class?.trim() || 'class'}`} tone='danger' className='class-row-remove' onClick={() => remove(idx)}>
          <MdClose />
        </IconButton>
      )}
    </div>
  )
}

export default function ClassTable() {
  // SRD class names from the API; offline there are just no suggestions
  const [classNames, setClassNames] = useState([])
  useEffect(() => {
    let active = true
    getAllClasses().then((results) => {
      if (active && Array.isArray(results)) setClassNames(results.map((c) => c.name))
    })
    return () => { active = false }
  }, [])

  const character = useLocalValue('character') || {}
  // Older characters stored class names as strings; only object rows are used now
  const saved = (character.classes || []).filter((c) => c && typeof c === 'object')
  const classes = saved.length ? saved : [EMPTY_CLASS]
  const totalLevel = classes.reduce((sum, c) => sum + levelOf(c), 0)
  const canMulticlass = classes.every(isComplete)

  // `level` (total) and `class` are derived for the rest of the sheet, which reads them directly
  function save(rows) {
    writeCharacter({
      ...character,
      classes: rows,
      level: rows.reduce((sum, c) => sum + levelOf(c), 0),
      class: rows.filter((c) => c.class?.trim()).map(describeClass).join(' / ')
    })
  }

  function updateClasses(idx, field, value) {
    save(classes.map((c, i) => (i === idx ? { ...c, [field]: value } : c)))
  }

  const addClass = () => save([...classes, EMPTY_CLASS])
  const removeClass = (idx) => save(classes.filter((_, i) => i !== idx))

  return (
    <div className={classes.length > 1 ? 'class-table class-table-multi' : 'class-table'}>
      {classes.map((c, idx) => (
        <ClassRow
          key={idx}
          idx={idx}
          characterClass={c}
          update={updateClasses}
          remove={idx > 0 ? removeClass : null}
          classNames={classNames}
        />
      ))}
      {canMulticlass && (
        <div className='class-table-footer'>
          <p className='class-table-total' role='status'>
            <span>Total Level:</span>
            <strong>{totalLevel}</strong>
          </p>
          <Button variant='flat' size='sm' onClick={addClass}>Multiclass</Button>
        </div>
      )}
    </div>
  )
}
