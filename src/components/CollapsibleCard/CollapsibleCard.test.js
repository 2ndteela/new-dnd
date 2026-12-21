import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CollapsibleCard from './CollapsibleCard'

test('the title toggles the body, showing the summary only while collapsed', () => {
  render(<CollapsibleCard title='Weapons' summary='3 weapons'><p>Longsword</p></CollapsibleCard>)
  const toggle = screen.getByRole('button', { name: 'Weapons' })

  expect(screen.getByRole('region', { name: 'Weapons' })).toBeInTheDocument()
  expect(toggle).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByText('Longsword')).toBeVisible()
  expect(screen.queryByText('3 weapons')).not.toBeInTheDocument()

  userEvent.click(toggle)
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
  expect(toggle).toHaveAccessibleName('Weapons 3 weapons')
  expect(screen.getByText('Longsword')).not.toBeVisible()

  userEvent.click(toggle)
  expect(screen.getByText('Longsword')).toBeVisible()
})
