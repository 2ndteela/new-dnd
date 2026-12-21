import React, { useState } from 'react'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Spellcasting from './Spellcasting'
import { getAllSpells, searchForSpell } from '../../../../assets/services'
import { resetDnd5eCache } from '../../../../hooks/dnd5eCache'
import { loadSpellList } from '../../../../hooks/useSpellData'

jest.mock('../../../../assets/services', () => ({
  getAllSpells: jest.fn(),
  searchForSpell: jest.fn()
}))

const fireball = {
  index: 'fireball',
  name: 'Fireball',
  level: 3,
  range: '150 feet',
  description: 'A bright streak flashes from you.',
  components: ['V', 'S', 'M'],
  concentration: false,
  duration: 'Instantaneous',
  casting_time: 'Action',
  damage: { damage_at_slot_level: { 3: '8d6', 4: '9d6' } }
}

beforeEach(() => {
  resetDnd5eCache()
  getAllSpells.mockResolvedValue({ results: [{ index: 'fireball', name: 'Fireball', level: 3 }] })
  searchForSpell.mockImplementation(async (index) => (index === 'fireball' ? fireball : null))
})

function setup(initial = {}) {
  const onChange = jest.fn()
  function Harness() {
    const [character, setCharacter] = useState(initial)
    return <Spellcasting character={character} onChange={(changes) => { onChange(changes); setCharacter((c) => ({ ...c, ...changes })) }} />
  }
  render(<Harness />)
  return { onChange }
}

const newSpell = () => within(screen.getByRole('group', { name: 'New spell' }))
const spellList = () => within(screen.getByRole('list', { name: 'Spells' }))

test('stats and spell slots save as numbers, and slot levels are added and removed from the top', () => {
  const { onChange } = setup({ spellSlots: [{ maxSlots: 2, usedSlots: 2 }] })

  userEvent.click(screen.getByRole('button', { name: 'Increase Save DC' }))
  expect(onChange).toHaveBeenLastCalledWith({ spellSave: 1 })
  userEvent.type(screen.getByLabelText('Attack bonus'), '{selectall}5')
  expect(onChange).toHaveBeenLastCalledWith({ spellAtk: 5 })

  // lowering max keeps used slots within it
  userEvent.click(screen.getByRole('button', { name: 'Decrease Level 1' }))
  expect(onChange).toHaveBeenLastCalledWith({ spellSlots: [{ maxSlots: 1, usedSlots: 1 }] })

  userEvent.click(screen.getByRole('button', { name: 'Add level 2' }))
  expect(screen.getByLabelText('Level 2')).toHaveValue(1)
  expect(onChange).toHaveBeenLastCalledWith({ spellSlots: [{ maxSlots: 1, usedSlots: 1 }, { maxSlots: 1, usedSlots: 0 }] })

  userEvent.click(screen.getByRole('button', { name: 'Remove level 2' }))
  expect(screen.queryByLabelText('Level 2')).not.toBeInTheDocument()
})

test('a handbook spell fills the form, spells are kept in level order, and saved spells can be edited or removed', async () => {
  const { onChange } = setup({ spells: [{ name: 'Shield', level: 1, description: '' }] })
  await act(() => loadSpellList())
  expect(screen.queryByRole('group', { name: 'New spell' })).not.toBeInTheDocument()

  userEvent.click(screen.getByRole('button', { name: /add spell/i }))
  userEvent.type(newSpell().getByLabelText('Name'), 'Fireball')
  await waitFor(() => expect(newSpell().getByLabelText('Range')).toHaveValue('150 feet'))
  expect(newSpell().getByLabelText('Spell level')).toHaveValue('3')
  expect(newSpell().getByLabelText('Verbal')).toBeChecked()
  expect(newSpell().getByLabelText('Concentration')).not.toBeChecked()
  userEvent.click(newSpell().getByRole('button', { name: 'Save spell' }))
  expect(onChange).toHaveBeenLastCalledWith({
    spells: [
      { name: 'Shield', level: 1, description: '' },
      expect.objectContaining({
        name: 'Fireball', level: 3, damage: '8d6', castingTime: 'Action', vocal: true, somatic: true,
        description: 'A bright streak flashes from you.\n\nAt higher levels: 4: 9d6'
      })
    ]
  })
  // saving closes the form; the next Add spell starts empty
  expect(screen.queryByRole('group', { name: 'New spell' })).not.toBeInTheDocument()
  userEvent.click(screen.getByRole('button', { name: /add spell/i }))
  expect(newSpell().getByLabelText('Name')).toHaveValue('')

  // Clear closes the form without saving
  const calls = onChange.mock.calls.length
  userEvent.type(newSpell().getByLabelText('Name'), 'Mage Hand')
  userEvent.click(newSpell().getByRole('button', { name: 'Clear' }))
  expect(screen.queryByRole('group', { name: 'New spell' })).not.toBeInTheDocument()
  expect(onChange).toHaveBeenCalledTimes(calls)

  // a homebrew cantrip sorts ahead of both
  userEvent.click(screen.getByRole('button', { name: /add spell/i }))
  userEvent.type(newSpell().getByLabelText('Name'), 'Spark')
  userEvent.type(newSpell().getByLabelText('Damage'), '1d4')
  userEvent.click(newSpell().getByRole('button', { name: 'Save spell' }))
  expect(spellList().getAllByRole('listitem').map((li) => li.textContent)).toEqual([
    'SparkCantrip · 1d4',
    'ShieldLevel 1',
    'FireballLevel 3 · Action · 150 feet · 8d6'
  ])

  userEvent.click(screen.getByRole('button', { name: 'Edit Shield' }))
  const edit = within(screen.getByRole('group', { name: 'Edit Shield' }))
  userEvent.type(edit.getByLabelText('Casting time'), 'Reaction')
  userEvent.click(edit.getByRole('button', { name: 'Save' }))
  expect(spellList().getByText('Level 1 · Reaction')).toBeInTheDocument()

  userEvent.click(screen.getByRole('button', { name: 'Remove Spark' }))
  expect(onChange).toHaveBeenLastCalledWith({
    spells: [expect.objectContaining({ name: 'Shield', castingTime: 'Reaction' }), expect.objectContaining({ name: 'Fireball' })]
  })
})

test('the modifier can follow an ability score, or go back to a typed value', () => {
  // INT 16 = +3
  const { onChange } = setup({ intelligence: 16, spellMod: 1 })
  const modifier = () => screen.getByLabelText('Modifier')

  expect(modifier()).toHaveValue(1)
  userEvent.selectOptions(screen.getByLabelText('Modifier from'), 'INT')
  expect(onChange).toHaveBeenLastCalledWith({ spellcastingAbility: 'INT' })
  expect(modifier()).toHaveValue(3)
  expect(screen.getByRole('button', { name: 'Increase Modifier' })).toBeDisabled()

  // the typed value is kept for when the tie is removed
  userEvent.selectOptions(screen.getByLabelText('Modifier from'), '')
  expect(modifier()).toHaveValue(1)
  userEvent.click(screen.getByRole('button', { name: 'Increase Modifier' }))
  expect(onChange).toHaveBeenLastCalledWith({ spellMod: 2 })
})
