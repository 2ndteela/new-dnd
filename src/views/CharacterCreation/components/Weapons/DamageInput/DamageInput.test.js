import React, { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DamageInput from './DamageInput'

function setup(defaultValue) {
  const onChange = jest.fn()
  function Harness() {
    const [value, setValue] = useState(defaultValue)
    return <DamageInput value={value} onChange={(next) => { onChange(next); setValue(next) }} />
  }
  render(<Harness />)
  return { onChange }
}

test('Custom weapon input', () => {
  const { onChange } = setup({ count: 1, sides: null, type: 'Fire' })

  // count can't go below 1
  userEvent.click(screen.getByRole('button', { name: 'Decrease Dice' }))
  expect(screen.getByLabelText('Dice')).toHaveValue(1)
  userEvent.click(screen.getByRole('button', { name: 'Increase Dice' }))
  expect(screen.getByLabelText('Dice')).toHaveValue(2)

  userEvent.click(screen.getByRole('button', { name: 'Die: none' }))
  userEvent.click(screen.getByRole('menuitemradio', { name: /d12$/ }))
  // other fields pass through untouched
  expect(onChange).toHaveBeenLastCalledWith({ count: 2, sides: 12, type: 'Fire' })
})
