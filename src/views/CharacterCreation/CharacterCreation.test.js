import React from 'react'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CharacterCreation from './CharacterCreation'
import { readLocal, removeLocal, writeLocal } from '../../assets/storage'

jest.mock('../../assets/services', () => ({
  getAllClasses: async () => [{ index: 'rogue', name: 'Rogue' }, { index: 'wizard', name: 'Wizard' }],
  getAllLanguages: async () => ['Common', 'Dwarvish', 'Elvish'],
  getAllWeapons: async () => ({ equipment: [] }),
  searchForWeapon: async () => null,
  getWeaponProperties: async () => [],
  getWeaponMasteries: async () => [],
  getAllArmor: async () => [],
  getAllSpells: async () => ({ results: [] }),
  searchForSpell: async () => null,
  getFromDnd5eApi: async () => null
}))

test('every sheet field is editable and saves to the character, with suggestions shown as guidance', async () => {
  removeLocal('character')
  render(<CharacterCreation />)
  await waitFor(() => expect(screen.getByLabelText('Class').list).not.toBeNull())

  userEvent.type(within(screen.getByRole('region', { name: 'Identity' })).getByLabelText('Name'), 'Thistle')
  expect(readLocal('character').name).toBe('Thistle')

  // classes come from ClassTable (covered in its own tests); total level drives the proficiency bonus
  userEvent.type(screen.getByLabelText('Class'), 'Rogue')
  userEvent.type(screen.getByLabelText('Level'), '3')
  userEvent.click(screen.getByRole('button', { name: 'Multiclass' }))
  userEvent.type(screen.getAllByLabelText('Class')[1], 'Hexblade Knight')
  userEvent.type(screen.getAllByLabelText('Level')[1], '2')
  expect(readLocal('character')).toMatchObject({ level: 5, class: 'Rogue 3 / Hexblade Knight 2' })

  // an ability score shows its modifier, and accepts any value
  userEvent.type(screen.getByLabelText('Dexterity'), '16')
  expect(readLocal('character').dex).toBe(16)
  expect(screen.getByLabelText('Dexterity modifier')).toHaveTextContent('+3')

  // an empty skill suggests modifier, plus proficiency bonus once checked (level 5 → +3)
  const stealth = screen.getByLabelText('Stealth bonus')
  expect(stealth).toHaveAttribute('placeholder', '+3')
  userEvent.click(screen.getByLabelText('Stealth proficiency'))
  expect(readLocal('character').skillProficiencies).toEqual(['stealth'])
  expect(stealth).toHaveAttribute('placeholder', '+6')

  // the suggestion never overrides what the user enters
  userEvent.type(stealth, '9')
  expect(readLocal('character').stealth).toBe(9)
  expect(stealth).toHaveValue(9)

  // clearing a field leaves it empty rather than 0
  userEvent.clear(stealth)
  expect(readLocal('character').stealth).toBe('')

  // removing a class drops its levels from the total and the proficiency bonus (level 3 → +2)
  userEvent.click(screen.getByRole('button', { name: 'Remove Hexblade Knight' }))
  expect(readLocal('character')).toMatchObject({ level: 3, class: 'Rogue 3' })
  expect(stealth).toHaveAttribute('placeholder', '+5')
})

test('with Update skills on, changing a score shifts its filled-in skills by the modifier change', async () => {
  removeLocal('character')
  render(<CharacterCreation />)
  await waitFor(() => expect(screen.getByLabelText('Class').list).not.toBeNull())
  const strength = screen.getByLabelText('Strength')
  const athletics = screen.getByLabelText('Athletics bonus')
  const acrobatics = screen.getByLabelText('Acrobatics bonus')

  // a custom athletics bonus: +2 on top of a +0 modifier
  userEvent.type(athletics, '2')

  // raising strength 10 → 14 (+2 modifier) moves athletics with it, keeping the custom +2
  userEvent.type(strength, '14')
  expect(athletics).toHaveValue(4)
  expect(readLocal('character').athletics).toBe(4)

  // skills of other abilities don't move, and empty skills stay empty with a matching suggestion
  expect(acrobatics).toHaveValue(null)
  userEvent.clear(athletics)
  expect(athletics).toHaveAttribute('placeholder', '+2')
  userEvent.type(athletics, '4')

  // with the box unchecked, scores change without touching skills
  userEvent.click(screen.getByRole('checkbox', { name: 'Update skills' }))
  userEvent.clear(strength)
  userEvent.type(strength, '18')
  expect(athletics).toHaveValue(4)
})

test("skills can be grouped by ability, and each ability's highlight button marks the skills it drives", async () => {
  removeLocal('character')
  render(<CharacterCreation />)
  await waitFor(() => expect(screen.getByLabelText('Class').list).not.toBeNull())
  const skillRow = (name) => screen.getAllByRole('listitem').find((li) => within(li).queryByLabelText(`${name} bonus`))
  const highlightButton = (name) => screen.getByRole('button', { name: `Highlight ${name} skills` })

  // Constitution drives no skills, so it has no button
  expect(screen.queryByRole('button', { name: 'Highlight Constitution skills' })).not.toBeInTheDocument()

  // working in the score field doesn't highlight anything; only the button does
  userEvent.hover(screen.getByRole('spinbutton', { name: 'Dexterity' }))
  expect(skillRow('Stealth')).not.toHaveClass('sheet-skill-highlight')

  // hovering Dexterity's button highlights only Dexterity skills, until the pointer leaves
  userEvent.hover(highlightButton('Dexterity'))
  expect(skillRow('Stealth')).toHaveClass('sheet-skill-highlight')
  expect(skillRow('Acrobatics')).toHaveClass('sheet-skill-highlight')
  expect(skillRow('Athletics')).not.toHaveClass('sheet-skill-highlight')
  userEvent.unhover(highlightButton('Dexterity'))
  expect(skillRow('Stealth')).not.toHaveClass('sheet-skill-highlight')

  // clicking pins it (no hover on touch); clicking again unpins
  userEvent.click(highlightButton('Dexterity'))
  userEvent.unhover(highlightButton('Dexterity'))
  expect(highlightButton('Dexterity')).toHaveAttribute('aria-pressed', 'true')
  expect(skillRow('Stealth')).toHaveClass('sheet-skill-highlight')
  userEvent.click(highlightButton('Dexterity'))
  userEvent.unhover(highlightButton('Dexterity'))
  // clicking elsewhere moves focus off the button, which would otherwise keep previewing
  userEvent.click(document.body)
  expect(skillRow('Stealth')).not.toHaveClass('sheet-skill-highlight')

  // grouped, each skill sits under its ability; Constitution has none so gets no group
  expect(screen.queryByRole('list', { name: 'Dexterity' })).not.toBeInTheDocument()
  const sortBy = (order) => {
    userEvent.click(screen.getByRole('button', { name: 'Sort skills' }))
    userEvent.click(screen.getByRole('menuitemradio', { name: order }))
  }
  sortBy('By ability')
  // the menu closes after choosing, and marks the choice next time it opens
  expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  userEvent.click(screen.getByRole('button', { name: 'Sort skills' }))
  expect(screen.getByRole('menuitemradio', { name: 'By ability' })).toHaveAttribute('aria-checked', 'true')
  userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('menu')).not.toBeInTheDocument()

  const dexterity = within(screen.getByRole('list', { name: 'Dexterity' }))
  expect(dexterity.getByLabelText('Stealth bonus')).toBeInTheDocument()
  expect(dexterity.queryByLabelText('Athletics bonus')).not.toBeInTheDocument()
  expect(screen.queryByRole('list', { name: 'Constitution' })).not.toBeInTheDocument()

  // editing still works while grouped, and highlighting carries over
  userEvent.type(dexterity.getByLabelText('Stealth bonus'), '5')
  expect(readLocal('character').stealth).toBe(5)
  userEvent.hover(highlightButton('Strength'))
  expect(skillRow('Athletics')).toHaveClass('sheet-skill-highlight')
  expect(skillRow('Stealth')).not.toHaveClass('sheet-skill-highlight')

  // back to A - Z drops the groups
  sortBy('A - Z')
  expect(screen.queryByRole('list', { name: 'Dexterity' })).not.toBeInTheDocument()
})

test('languages are picked as chips but stay stored as the comma-separated text the history page edits', async () => {
  // existing free text shows as chips
  writeLocal('character', { languages: 'Common, Dwarvish' })
  render(<CharacterCreation />)
  await waitFor(() => expect(screen.getByLabelText('Class').list).not.toBeNull())
  const chips = () => within(screen.getByRole('list', { name: 'Languages' })).getAllByRole('listitem').map((li) => li.textContent)
  expect(chips()).toEqual(['Common', 'Dwarvish'])

  // SRD languages are suggested, and homebrew ones can be typed in
  const input = screen.getByRole('textbox', { name: 'Languages' })
  userEvent.type(input, 'Elv')
  userEvent.click(await screen.findByRole('button', { name: 'Elvish' }))
  userEvent.type(input, "Thieves' Cant{enter}")
  expect(chips()).toEqual(['Common', 'Dwarvish', 'Elvish', "Thieves' Cant"])
  expect(readLocal('character').languages).toBe("Common, Dwarvish, Elvish, Thieves' Cant")

  userEvent.click(screen.getByRole('button', { name: 'Remove Dwarvish' }))
  expect(readLocal('character').languages).toBe("Common, Elvish, Thieves' Cant")
})
