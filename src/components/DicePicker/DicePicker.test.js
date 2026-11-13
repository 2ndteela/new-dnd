import React, { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DicePicker from './DicePicker'

function setup(defaultValue) {
  const onChange = jest.fn()
  function Harness() {
    const [value, setValue] = useState(defaultValue)
    return (
      <>
        <DicePicker label='Damage die' value={value} onChange={(next) => { onChange(next); setValue(next) }} />
        <p>Outside</p>
      </>
    )
  }
  render(<Harness />)
  return { onChange, trigger: () => screen.getByRole('button', { name: /^damage die/i }) }
}

const menu = () => screen.queryByRole('menu', { name: 'Damage die' })

test('picking a die reports its sides, closes the menu and shows it on the button', () => {
  const { onChange, trigger } = setup(null)

  expect(trigger()).toHaveAccessibleName('Damage die: none')
  expect(menu()).not.toBeInTheDocument()

  userEvent.click(trigger())
  expect(screen.getAllByRole('menuitemradio').map((el) => el.textContent))
    .toEqual(['4d4', '6d6', '8d8', '10d10', '12d12', '20d20', '100d100'])
  // nothing to clear yet
  expect(screen.queryByRole('menuitem', { name: 'Clear' })).not.toBeInTheDocument()

  userEvent.click(screen.getByRole('menuitemradio', { name: /d8$/ }))
  expect(onChange).toHaveBeenLastCalledWith(8)
  expect(menu()).not.toBeInTheDocument()
  expect(trigger()).toHaveAccessibleName('Damage die: d8')
  expect(trigger()).toHaveFocus()

  // reopening marks the current die and offers Clear
  userEvent.click(trigger())
  expect(screen.getByRole('menuitemradio', { name: /d8$/ })).toHaveAttribute('aria-checked', 'true')
  userEvent.click(screen.getByRole('menuitem', { name: 'Clear' }))
  expect(onChange).toHaveBeenLastCalledWith(null)
  expect(trigger()).toHaveAccessibleName('Damage die: none')
})

test('clicking outside or pressing Escape closes the menu without changing the value', () => {
  const { onChange, trigger } = setup(6)

  userEvent.click(trigger())
  expect(screen.getByRole('menuitemradio', { name: /d6$/ })).toHaveFocus()
  userEvent.click(screen.getByText('Outside'))
  expect(menu()).not.toBeInTheDocument()

  userEvent.click(trigger())
  userEvent.keyboard('{Escape}')
  expect(menu()).not.toBeInTheDocument()
  expect(trigger()).toHaveFocus()

  expect(onChange).not.toHaveBeenCalled()
  expect(trigger()).toHaveAccessibleName('Damage die: d6')
})

test('arrow keys move through the dice and wrap around', () => {
  setup(null)

  userEvent.click(screen.getByRole('button', { name: /^damage die/i }))
  expect(screen.getByRole('menuitemradio', { name: /d4$/ })).toHaveFocus()
  userEvent.keyboard('{ArrowLeft}')
  expect(screen.getByRole('menuitemradio', { name: /d100$/ })).toHaveFocus()
  userEvent.keyboard('{ArrowRight}{ArrowRight}')
  expect(screen.getByRole('menuitemradio', { name: /d6$/ })).toHaveFocus()
})
