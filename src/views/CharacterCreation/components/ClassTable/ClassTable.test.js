import React from 'react'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ClassTable from './ClassTable'
import { readLocal, removeLocal } from '../../../../assets/storage'

jest.mock('../../../../assets/services', () => ({
  getAllClasses: async () => [{ index: 'rogue', name: 'Rogue' }, { index: 'wizard', name: 'Wizard' }]
}))

// Values the input's datalist offers
const suggestions = (input) => within(input.list).queryAllByRole('option', { hidden: true }).map((o) => o.value)

// Waits for the class list to load so later updates happen inside the test
async function setup() {
  removeLocal('character')
  render(<ClassTable />)
  await waitFor(() => expect(suggestions(screen.getByLabelText('Class'))).toHaveLength(2))
}

const classInputs = () => screen.getAllByLabelText('Class')
const subclassInputs = () => screen.getAllByLabelText('Subclass')
const levelInputs = () => screen.getAllByLabelText('Level')
const totalLevel = () => screen.getByRole('status')
const multiclassButton = () => screen.queryByRole('button', { name: 'Multiclass' })

test("Display one row by default", async () => {
  await setup()

  expect(classInputs()).toHaveLength(1)
  expect(subclassInputs()).toHaveLength(1)
  expect(levelInputs()).toHaveLength(1)
  expect(screen.queryByRole('button', { name: /remove/i })).not.toBeInTheDocument()
})

test("Able to add a new multiclass after the first class has an name and levels", async () => {
  await setup()

  expect(screen.queryByText('Total Level:')).not.toBeInTheDocument()
  expect(multiclassButton()).not.toBeInTheDocument()

  // a name alone isn't enough
  userEvent.type(classInputs()[0], 'Rogue')
  expect(multiclassButton()).not.toBeInTheDocument()

  userEvent.type(levelInputs()[0], '3')
  expect(screen.getByText('Total Level:')).toBeInTheDocument()
  expect(multiclassButton()).toBeInTheDocument()

  userEvent.click(multiclassButton())
  expect(classInputs()).toHaveLength(2)
  expect(subclassInputs()).toHaveLength(2)
  expect(levelInputs()).toHaveLength(2)

  // can't stack empty rows: the new one has to be filled in first
  expect(multiclassButton()).not.toBeInTheDocument()
})

test("Can add multiple classes and the total level will add up and be displayed accurately", async () => {
  await setup()

  userEvent.type(classInputs()[0], 'Rogue')
  userEvent.type(subclassInputs()[0], 'Thief')
  userEvent.type(levelInputs()[0], '3')
  expect(totalLevel()).toHaveTextContent(/^Total Level:\s*3$/)

  userEvent.click(multiclassButton())
  userEvent.type(classInputs()[1], 'Wizard')
  userEvent.type(levelInputs()[1], '2')
  expect(totalLevel()).toHaveTextContent(/^Total Level:\s*5$/)

  // the stepper buttons change a row's level too
  userEvent.click(screen.getAllByRole('button', { name: 'Increase Level' })[1])
  expect(totalLevel()).toHaveTextContent(/^Total Level:\s*6$/)

  userEvent.click(multiclassButton())
  userEvent.type(classInputs()[2], 'Fighter')
  userEvent.type(levelInputs()[2], '1')
  expect(totalLevel()).toHaveTextContent(/^Total Level:\s*7$/)

  // the rest of the sheet reads the total and a summary of the classes
  expect(readLocal('character')).toMatchObject({
    classes: [
      { class: 'Rogue', subClass: 'Thief', level: 3 },
      { class: 'Wizard', subClass: '', level: 3 },
      { class: 'Fighter', subClass: '', level: 1 }
    ],
    level: 7,
    class: 'Rogue (Thief) 3 / Wizard 3 / Fighter 1'
  })

  // the first class can't be removed; removing another drops its levels
  expect(screen.queryByRole('button', { name: 'Remove Rogue' })).not.toBeInTheDocument()
  userEvent.click(screen.getByRole('button', { name: 'Remove Wizard' }))
  expect(classInputs()).toHaveLength(2)
  expect(totalLevel()).toHaveTextContent(/^Total Level:\s*4$/)
  expect(readLocal('character')).toMatchObject({ level: 4, class: 'Rogue (Thief) 3 / Fighter 1' })
})

test("Class name suggests SRD classes but accepts any text", async () => {
  await setup()

  expect(suggestions(classInputs()[0])).toEqual(['Rogue', 'Wizard'])

  userEvent.type(classInputs()[0], 'Hexblade Knight')
  userEvent.type(levelInputs()[0], '2')
  expect(readLocal('character').classes[0]).toMatchObject({ class: 'Hexblade Knight', level: 2 })

  // multiclass rows get the same suggestions
  userEvent.click(multiclassButton())
  expect(suggestions(classInputs()[1])).toEqual(['Rogue', 'Wizard'])
})
