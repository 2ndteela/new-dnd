import React, { useState } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ChipSelect from './ChipSelect'

function setup({ suggestions, maxSelections, allowCustomInput } = {}) {
  const onChange = jest.fn()
  function Harness() {
    const [values, setValues] = useState([])
    return (
      <ChipSelect
        label='Skills'
        values={values}
        suggestions={suggestions}
        maxSelections={maxSelections}
        allowCustomInput={allowCustomInput}
        onChange={(next) => { onChange(next); setValues(next) }}
      />
    )
  }
  render(<Harness />)
  return { onChange, input: screen.getByLabelText('Skills') }
}

const itemsIn = (name, role) => {
  const list = screen.queryByRole('list', { name })
  return list ? within(list).queryAllByRole(role).map((el) => el.textContent) : []
}
const chipNames = () => itemsIn('Skills', 'listitem')

test('without suggestions, typed text becomes a chip only through Enter or the add button', () => {
  const { onChange, input } = setup()

  // no add button until something is typed
  expect(screen.queryByRole('button', { name: /^add/i })).not.toBeInTheDocument()

  // typing alone doesn't change values, but shows an add button for the typed text
  userEvent.type(input, 'Basket Weaving')
  expect(onChange).not.toHaveBeenCalled()
  const addButton = screen.getByRole('button', { name: 'Add Basket Weaving' })

  // blurring with unsubmitted text tells the user how to add it; refocusing clears the message
  userEvent.tab()
  expect(screen.getByText('Press Enter or the add button to add it')).toBeInTheDocument()
  userEvent.click(input)
  expect(screen.queryByText('Press Enter or the add button to add it')).not.toBeInTheDocument()

  // add button turns the text into a chip and clears the input
  userEvent.click(addButton)
  expect(onChange).toHaveBeenLastCalledWith(['Basket Weaving'])
  expect(input).toHaveValue('')

  // Enter adds too, with surrounding whitespace trimmed
  userEvent.type(input, '  Cartography {enter}')
  expect(onChange).toHaveBeenLastCalledWith(['Basket Weaving', 'Cartography'])
  expect(chipNames()).toEqual(['Basket Weaving', 'Cartography'])

  // adding a duplicate doesn't create a second chip
  userEvent.type(input, 'Cartography{enter}')
  expect(chipNames()).toEqual(['Basket Weaving', 'Cartography'])

  // clear button dismisses a chip
  userEvent.click(screen.getByRole('button', { name: 'Remove Basket Weaving' }))
  expect(onChange).toHaveBeenLastCalledWith(['Cartography'])
  expect(chipNames()).toEqual(['Cartography'])
})

test('with string suggestions, typing filters the options and only a picked option becomes a chip', () => {
  const { onChange, input } = setup({ suggestions: ['Arcana', 'Athletics', 'History', 'Stealth'] })

  // typing shows matching suggestions, not an add button, and doesn't change values
  userEvent.type(input, 'a')
  expect(onChange).not.toHaveBeenCalled()
  expect(screen.queryByRole('button', { name: /^add/i })).not.toBeInTheDocument()
  expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Arcana', 'Athletics', 'Stealth'])

  // text that matches nothing can't be added with Enter
  userEvent.type(input, 'xyz{enter}')
  expect(screen.getByText('No matches')).toBeInTheDocument()
  expect(onChange).not.toHaveBeenCalled()

  // blurring with unpicked text tells the user to pick from the list, and hides the options
  userEvent.clear(input)
  userEvent.type(input, 'th')
  userEvent.tab()
  expect(screen.getByText('Pick an option from the list')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Athletics' })).not.toBeInTheDocument()

  // picking an option adds it and clears the input
  userEvent.click(input)
  userEvent.click(screen.getByRole('button', { name: 'Athletics' }))
  expect(onChange).toHaveBeenLastCalledWith(['Athletics'])
  expect(input).toHaveValue('')

  // a picked option no longer shows in the suggestions; Enter picks the first remaining match
  userEvent.type(input, 'a')
  expect(screen.queryByRole('button', { name: 'Athletics' })).not.toBeInTheDocument()
  userEvent.type(input, '{enter}')
  expect(onChange).toHaveBeenLastCalledWith(['Athletics', 'Arcana'])

  // clear button dismisses a chip
  userEvent.click(screen.getByRole('button', { name: 'Remove Athletics' }))
  expect(onChange).toHaveBeenLastCalledWith(['Arcana'])
  expect(chipNames()).toEqual(['Arcana'])
})

test('with object suggestions, picking an option stores the whole option and shows its label', () => {
  const { onChange, input } = setup({ suggestions: [{ key: 'aniHand', label: 'Animal Handling' }, { key: 'arcana', label: 'Arcana' }] })

  userEvent.type(input, 'anim')
  userEvent.click(screen.getByRole('button', { name: 'Animal Handling' }))
  expect(onChange).toHaveBeenLastCalledWith([{ key: 'aniHand', label: 'Animal Handling' }])
  expect(chipNames()).toEqual(['Animal Handling'])

  userEvent.click(screen.getByRole('button', { name: 'Remove Animal Handling' }))
  expect(onChange).toHaveBeenLastCalledWith([])
})

test('with maxSelections, the input disables at the cap and re-enables when a chip is removed', () => {
  const { onChange, input } = setup({ suggestions: ['Arcana', 'History', 'Stealth'], maxSelections: 2 })

  // count starts empty and the input accepts picks below the cap
  expect(screen.getByText('0 of 2 selected')).toBeInTheDocument()
  userEvent.type(input, 'arc{enter}')
  userEvent.type(input, 'his{enter}')
  expect(onChange).toHaveBeenLastCalledWith(['Arcana', 'History'])
  expect(screen.getByText('2 of 2 selected')).toBeInTheDocument()

  // at the cap the input disables, so no third chip can be added
  expect(input).toBeDisabled()
  userEvent.type(input, 'ste{enter}')
  expect(chipNames()).toEqual(['Arcana', 'History'])

  // removing a chip re-enables the input
  userEvent.click(screen.getByRole('button', { name: 'Remove Arcana' }))
  expect(input).toBeEnabled()
  userEvent.type(input, 'ste{enter}')
  expect(chipNames()).toEqual(['History', 'Stealth'])
})

test('with suggestions and an empty field, the dropdown arrow shows every unpicked option', () => {
  const { onChange, input } = setup({ suggestions: ['Arcana', 'History', 'Stealth'] })
  const arrow = screen.getByRole('button', { name: 'Show options' })
  const optionNames = () => itemsIn('Skills suggestions', 'button')

  // closed until the arrow is clicked, then lists every option
  expect(arrow).toHaveAttribute('aria-expanded', 'false')
  expect(optionNames()).toEqual([])
  userEvent.click(arrow)
  expect(arrow).toHaveAttribute('aria-expanded', 'true')
  expect(optionNames()).toEqual(['Arcana', 'History', 'Stealth'])

  // picking keeps the list open without the picked option
  userEvent.click(screen.getByRole('button', { name: 'History' }))
  expect(onChange).toHaveBeenLastCalledWith(['History'])
  expect(optionNames()).toEqual(['Arcana', 'Stealth'])

  // clicking the arrow again closes the list
  userEvent.click(arrow)
  expect(optionNames()).toEqual([])

  // the arrow hides while there's text and comes back when the field is cleared
  userEvent.type(input, 'st')
  expect(screen.queryByRole('button', { name: 'Show options' })).not.toBeInTheDocument()
  userEvent.clear(input)
  expect(screen.getByRole('button', { name: 'Show options' })).toBeInTheDocument()
})

test('with allowCustomInput and no suggestions, typed text is added as a string', () => {
  const { onChange, input } = setup({ allowCustomInput: true })

  userEvent.type(input, 'Basket Weaving{enter}')
  expect(onChange).toHaveBeenLastCalledWith(['Basket Weaving'])
  expect(chipNames()).toEqual(['Basket Weaving'])
})

test('with allowCustomInput and string suggestions, typed text is added as a string unless it names a suggestion', () => {
  const { onChange, input } = setup({ suggestions: ['Light Armor', 'Shields'], allowCustomInput: true })

  // partial text shows the matching option and an add button; Enter adds the text itself, not the match
  userEvent.type(input, 'Light')
  expect(screen.getByRole('button', { name: 'Light Armor' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Add Light' })).toBeInTheDocument()
  userEvent.type(input, '{enter}')
  expect(onChange).toHaveBeenLastCalledWith(['Light'])

  // text matching a suggestion's label adds that suggestion, with no add button offered
  userEvent.type(input, 'shields')
  expect(screen.queryByRole('button', { name: 'Add shields' })).not.toBeInTheDocument()
  userEvent.type(input, '{enter}')
  expect(onChange).toHaveBeenLastCalledWith(['Light', 'Shields'])

  // blurring with unsubmitted text says to press Enter or add, since the list isn't required
  userEvent.type(input, 'Bone Armor')
  userEvent.tab()
  expect(screen.getByText('Press Enter or the add button to add it')).toBeInTheDocument()

  // the add button adds custom text too
  userEvent.click(screen.getByRole('button', { name: 'Add Bone Armor' }))
  expect(onChange).toHaveBeenLastCalledWith(['Light', 'Shields', 'Bone Armor'])
  expect(chipNames()).toEqual(['Light', 'Shields', 'Bone Armor'])
})

test('with allowCustomInput and object suggestions, typed text is added as an object with a generated key', () => {
  const { onChange, input } = setup({ suggestions: [{ key: 'aniHand', label: 'Animal Handling' }], allowCustomInput: true })

  // custom text becomes { key, label } with a generated key
  userEvent.type(input, 'Basket Weaving{enter}')
  const [custom] = onChange.mock.lastCall[0]
  expect(custom).toEqual({ key: expect.stringMatching(/^custom-/), label: 'Basket Weaving' })

  // picked options sit alongside it as objects
  userEvent.type(input, 'anim')
  userEvent.click(screen.getByRole('button', { name: 'Animal Handling' }))
  expect(onChange).toHaveBeenLastCalledWith([custom, { key: 'aniHand', label: 'Animal Handling' }])

  // the same custom text can't be added twice
  userEvent.type(input, 'basket weaving{enter}')
  expect(chipNames()).toEqual(['Basket Weaving', 'Animal Handling'])

  // a custom chip is removed by its key
  userEvent.click(screen.getByRole('button', { name: 'Remove Basket Weaving' }))
  expect(onChange).toHaveBeenLastCalledWith([{ key: 'aniHand', label: 'Animal Handling' }])
})
