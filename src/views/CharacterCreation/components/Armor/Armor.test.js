import React, { useState } from 'react'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Armor from './Armor'
import { getAllArmor, getFromDnd5eApi } from '../../../../assets/services'
import { resetDnd5eCache } from '../../../../hooks/dnd5eCache'
import { loadArmorList } from '../../../../hooks/useArmorData'

jest.mock('../../../../assets/services', () => ({
  getAllArmor: jest.fn(),
  getFromDnd5eApi: jest.fn()
}))

const armorList = [
  { index: 'breastplate', name: 'Breastplate', url: '/api/2024/equipment/breastplate' },
  { index: 'plate-armor', name: 'Plate Armor', url: '/api/2024/equipment/plate-armor' },
  { index: 'shield', name: 'Shield', url: '/api/2024/equipment/shield' }
]
const details = {
  '/equipment/breastplate': {
    index: 'breastplate',
    name: 'Breastplate',
    armor_class: { base: 14, dex_bonus: true, max_bonus: 2 },
    str_minimum: 0,
    stealth_disadvantage: false
  },
  '/equipment/plate-armor': {
    index: 'plate-armor',
    name: 'Plate Armor',
    armor_class: { base: 18, dex_bonus: false, max_bonus: 0 },
    str_minimum: 15,
    stealth_disadvantage: true
  },
  '/equipment/shield': {
    index: 'shield',
    name: 'Shield',
    armor_class: { base: 2, dex_bonus: false },
    str_minimum: 0,
    stealth_disadvantage: false
  }
}

beforeEach(() => {
  resetDnd5eCache()
  getAllArmor.mockResolvedValue(armorList)
  getFromDnd5eApi.mockImplementation(async (endpoint) => details[endpoint] ?? null)
})

function setup(character) {
  const onChange = jest.fn()
  function Harness() {
    const [armor, setArmor] = useState()
    return <Armor armor={armor} onChange={(next) => { onChange(next); setArmor(next) }} character={character} />
  }
  render(<Harness />)
  return { onChange }
}

const ac = () => screen.getByRole('figure', { name: /^armor class/i })
const row = (n) => within(screen.getByRole('group', { name: `Row ${n}` }))
// The component shares this request, so awaiting it lets the armor list land before typing
const armorLoaded = () => act(() => loadArmorList())

test('starts unarmored as 10 + DEX, and every row can be edited, added or removed', () => {
  // DEX +3
  const { onChange } = setup({ dex: 16 })

  expect(ac()).toHaveAccessibleName('Armor class 13')
  expect(row(1).getByLabelText('Label')).toHaveValue('Base')
  expect(row(1).getByLabelText('Value')).toHaveValue(10)
  expect(row(2).getByLabelText('Label')).toHaveValue('Dexterity')
  expect(row(2).getByLabelText('Value')).toHaveValue(3)

  // the monk example: Base 8 with a proficiency row
  userEvent.click(row(1).getByRole('button', { name: 'Decrease Value' }))
  userEvent.click(row(1).getByRole('button', { name: 'Decrease Value' }))
  userEvent.click(screen.getByRole('button', { name: /add row/i }))
  userEvent.type(row(3).getByLabelText('Label'), 'Proficiency')
  userEvent.click(row(3).getByRole('button', { name: 'Increase Value' }))
  userEvent.click(row(3).getByRole('button', { name: 'Increase Value' }))
  expect(ac()).toHaveAccessibleName('Armor class 13')
  expect(onChange).toHaveBeenLastCalledWith({
    rows: [{ name: 'Base', value: 8 }, { name: 'Dexterity', value: 3 }, { name: 'Proficiency', value: 2 }],
    properties: []
  })

  userEvent.click(screen.getByRole('button', { name: 'Remove row 3' }))
  expect(ac()).toHaveAccessibleName('Armor class 11')
  expect(screen.queryByRole('group', { name: 'Row 3' })).not.toBeInTheDocument()
})

test('naming a row after listed armor fills its AC, caps DEX, and adds the armor\'s properties', async () => {
  // DEX +3
  setup({ dex: 16 })
  await armorLoaded()

  userEvent.clear(row(1).getByLabelText('Label'))
  userEvent.type(row(1).getByLabelText('Label'), 'Plate Armor')
  await waitFor(() => expect(row(1).getByLabelText('Value')).toHaveValue(18))
  // heavy armor takes no DEX
  expect(row(2).getByLabelText('Value')).toHaveValue(0)
  expect(ac()).toHaveAccessibleName('Armor class 18')
  const properties = within(screen.getByRole('list', { name: 'Special properties' }))
  expect(properties.getByText('Disadvantage on Stealth checks')).toBeInTheDocument()
  expect(properties.getByText(/needs strength 15/i)).toBeInTheDocument()

  // the shield leaves DEX alone
  userEvent.click(screen.getByRole('button', { name: /add row/i }))
  userEvent.type(row(3).getByLabelText('Label'), 'shield')
  await waitFor(() => expect(ac()).toHaveAccessibleName('Armor class 20'))

  // medium armor caps DEX at +2
  userEvent.clear(row(1).getByLabelText('Label'))
  userEvent.type(row(1).getByLabelText('Label'), 'Breastplate')
  await waitFor(() => expect(row(1).getByLabelText('Value')).toHaveValue(14))
  expect(row(2).getByLabelText('Value')).toHaveValue(2)
  expect(ac()).toHaveAccessibleName('Armor class 18')

  // a picked value is still the player's to change
  userEvent.click(row(1).getByRole('button', { name: 'Increase Value' }))
  expect(ac()).toHaveAccessibleName('Armor class 19')
})

test('special properties are chips with suggestions plus anything typed', () => {
  const { onChange } = setup({ dex: 10 })
  const input = screen.getByLabelText('Special properties', { selector: 'input' })

  userEvent.type(input, 'critical')
  userEvent.click(screen.getByRole('button', { name: 'Immune to critical hits' }))
  userEvent.type(input, 'Resistance to cold damage{enter}')
  expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
    properties: ['Immune to critical hits', 'Resistance to cold damage']
  }))
})
