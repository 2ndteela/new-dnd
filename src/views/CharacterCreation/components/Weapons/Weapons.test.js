import React, { useState } from 'react'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Weapons from './Weapons'
import { getAllWeapons, searchForWeapon } from '../../../../assets/services'
import { weaponRolls } from '../../../../assets/weapons'
import { resetWeaponDataCache } from '../../../../hooks/useWeaponData'

jest.mock('../../../../assets/services', () => ({
  getAllWeapons: jest.fn(),
  searchForWeapon: jest.fn(),
  getWeaponProperties: async () => ['Ammunition', 'Finesse', 'Light', 'Thrown', 'Two-Handed', 'Versatile'],
  getWeaponMasteries: async () => ['Nick', 'Sap', 'Vex']
}))

const mockedWeapons = {
  "index": "weapons",
  "name": "Weapons",
  "equipment": [
    {
      "index": "dagger",
      "name": "Dagger",
      "url": "/api/2024/equipment/dagger"
    },
    {
      "index": "shortbow",
      "name": "Shortbow",
      "url": "/api/2024/equipment/shortbow"
    },
    {
      index: 'longsword',
      name: "Longsword",
      url: ''
    }
  ]
}

const daggerDetails = {
  "description": [],
  "notes": [],
  "index": "dagger",
  "name": "Dagger",
  "equipment_categories": [
    {
      "index": "melee-weapons",
      "name": "Melee Weapons",
      "url": "/api/2024/equipment-categories/melee-weapons"
    },
    {
      "index": "simple-melee-weapons",
      "name": "Simple Melee Weapons",
      "url": "/api/2024/equipment-categories/simple-melee-weapons"
    },
    {
      "index": "simple-weapons",
      "name": "Simple Weapons",
      "url": "/api/2024/equipment-categories/simple-weapons"
    },
    {
      "index": "weapons",
      "name": "Weapons",
      "url": "/api/2024/equipment-categories/weapons"
    }
  ],
  "cost": {
    "quantity": 2,
    "unit": "gp"
  },
  "damage": {
    "damage_dice": "1d4",
    "damage_type": {
      "index": "piercing",
      "name": "Piercing",
      "url": "/api/2024/damage-types/piercing"
    }
  },
  "mastery": {
    "index": "nick",
    "name": "Nick",
    "url": "/api/2024/weapon-mastery-properties/nick"
  },
  "properties": [
    {
      "index": "finesse",
      "name": "Finesse",
      "url": "/api/2024/weapon-properties/finesse"
    },
    {
      "index": "light",
      "name": "Light",
      "url": "/api/2024/weapon-properties/light"
    },
    {
      "index": "thrown",
      "name": "Thrown",
      "url": "/api/2024/weapon-properties/thrown"
    }
  ],
  "range": {
    "normal": 5
  },
  "throw_range": {
    "normal": 20,
    "long": 60
  },
  "weight": 1,
  "url": "/api/2024/equipment/dagger",
  "updated_at": "2026-04-23T07:06:26.985Z",
  "contents": [],
  "craft": [],
  "utilize": []
}

const shortBowDetails = {
  "description": [],
  "notes": [],
  "index": "shortbow",
  "name": "Shortbow",
  "equipment_categories": [
    {
      "index": "ranged-weapons",
      "name": "Ranged Weapons",
      "url": "/api/2024/equipment-categories/ranged-weapons"
    },
    {
      "index": "simple-ranged-weapons",
      "name": "Simple Ranged Weapons",
      "url": "/api/2024/equipment-categories/simple-ranged-weapons"
    },
    {
      "index": "simple-weapons",
      "name": "Simple Weapons",
      "url": "/api/2024/equipment-categories/simple-weapons"
    },
    {
      "index": "weapons",
      "name": "Weapons",
      "url": "/api/2024/equipment-categories/weapons"
    }
  ],
  "ammunition": {
    "index": "arrows",
    "name": "Arrows",
    "url": "/api/2024/equipment/arrows"
  },
  "cost": {
    "quantity": 25,
    "unit": "gp"
  },
  "damage": {
    "damage_dice": "1d6",
    "damage_type": {
      "index": "piercing",
      "name": "Piercing",
      "url": "/api/2024/damage-types/piercing"
    }
  },
  "range": {
    "normal": 80,
    "long": 320
  },
  "properties": [
    {
      "index": "ammunition",
      "name": "Ammunition",
      "url": "/api/2024/weapon-properties/ammunition"
    },
    {
      "index": "two-handed",
      "name": "Two-Handed",
      "url": "/api/2024/weapon-properties/two-handed"
    }
  ],
  "mastery": {
    "index": "vex",
    "name": "Vex",
    "url": "/api/2024/weapon-mastery-properties/vex"
  },
  "weight": 2,
  "url": "/api/2024/equipment/shortbow",
  "updated_at": "2026-04-23T07:06:26.985Z",
  "contents": [],
  "craft": [],
  "utilize": []
}

const longSwordDetails = {
  "description": [],
  "notes": [],
  "index": "longsword",
  "name": "Longsword",
  "equipment_categories": [
    {
      "index": "martial-melee-weapons",
      "name": "Martial Melee Weapons",
      "url": "/api/2024/equipment-categories/martial-melee-weapons"
    },
    {
      "index": "martial-weapons",
      "name": "Martial Weapons",
      "url": "/api/2024/equipment-categories/martial-weapons"
    },
    {
      "index": "melee-weapons",
      "name": "Melee Weapons",
      "url": "/api/2024/equipment-categories/melee-weapons"
    },
    {
      "index": "weapons",
      "name": "Weapons",
      "url": "/api/2024/equipment-categories/weapons"
    }
  ],
  "cost": {
    "quantity": 15,
    "unit": "gp"
  },
  "damage": {
    "damage_dice": "1d8",
    "damage_type": {
      "index": "slashing",
      "name": "Slashing",
      "url": "/api/2024/damage-types/slashing"
    }
  },
  "range": {
    "normal": 5
  },
  "weight": 3,
  "properties": [
    {
      "index": "versatile",
      "name": "Versatile",
      "url": "/api/2024/weapon-properties/versatile"
    }
  ],
  "mastery": {
    "index": "sap",
    "name": "Sap",
    "url": "/api/2024/weapon-mastery-properties/sap"
  },
  "two_handed_damage": {
    "damage_dice": "1d10",
    "damage_type": {
      "index": "slashing",
      "name": "Slashing",
      "url": "/api/2024/damage-types/slashing"
    }
  },
  "url": "/api/2024/equipment/longsword",
  "updated_at": "2026-04-23T07:06:26.985Z",
  "contents": [],
  "craft": [],
  "utilize": []
}
beforeEach(() => resetWeaponDataCache())

const detailsByIndex = { dagger: daggerDetails, shortbow: shortBowDetails, longsword: longSwordDetails }

function setup(character) {
  getAllWeapons.mockResolvedValue(mockedWeapons)
  searchForWeapon.mockImplementation(async (index) => detailsByIndex[index])
  const onChange = jest.fn()
  function Harness() {
    const [weapons, setWeapons] = useState([])
    return (
      <Weapons
        weapons={weapons}
        onChange={(next) => { onChange(next); setWeapons(next) }}
        character={character}
        profBonus={2}
      />
    )
  }
  render(<Harness />)
  return { onChange }
}

// Waits for the weapon list to load, then types a name; the exact match fills the form
const openNewWeapon = () => userEvent.click(screen.getByRole('button', { name: /add weapon/i }))

async function pickWeapon(name) {
  if (!screen.queryByRole('group', { name: 'New weapon' })) openNewWeapon()
  // The name field only becomes a combobox once the weapon list has loaded
  const nameInput = await screen.findByRole('combobox', { name: 'Name' })
  await waitFor(() => expect([...nameInput.list.options].map((o) => o.value)).toContain(name))
  userEvent.type(nameInput, name)
  await within(screen.getByRole('group', { name: 'Base' })).findByRole('button', { name: /^die: d\d+/i })
}

const group = (name) => within(screen.getByRole('group', { name }))
// The base row's Type; bonus rows each have their own
const baseType = () => within(screen.getByRole('region', { name: 'Damage' })).getAllByLabelText('Type')[0]
const dieOf = (groupName) => group(groupName).getByRole('button', { name: /^die:/i })
const ranges = () => screen.queryAllByRole('group', { name: /^range \d+$/i }).map((row) => [
  within(row).getByLabelText('Type').value,
  within(row).getByLabelText('Feet').valueAsNumber
])
const chips = () => within(screen.getByRole('list', { name: 'Properties' })).getAllByRole('listitem').map((el) => el.textContent)

test('User can select a weapon (Long Sword) from the suggestions and it auto fills the name, damage dice, hit modifier and damage modifier (strength based) and weapon attributes', async () => {
  // STR +3, DEX +2
  const { onChange } = setup({ strength: 16, dex: 14 })
  await pickWeapon('Longsword')

  expect(screen.getByRole('combobox', { name: 'Name' })).toHaveValue('Longsword')
  expect(group('Base').getByLabelText('Dice')).toHaveValue(1)
  expect(dieOf('Base')).toHaveAccessibleName('Die: d8')
  // versatile adds the two-handed dice
  expect(dieOf('Two-handed')).toHaveAccessibleName('Die: d10')
  expect(baseType()).toHaveValue('Slashing')

  // tied to STR: hit is +3 + proficiency 2, damage just +3; both read-only while tied
  expect(group('Hit modifier').getByLabelText('Hit modifier')).toHaveValue(5)
  expect(group('Hit modifier').getByLabelText('Hit modifier')).toHaveAttribute('readonly')
  expect(screen.getByLabelText('Hit modifier ability')).toHaveValue('strength')
  expect(group('Hit modifier').getByLabelText(/add proficiency/i)).toBeChecked()
  expect(group('Damage modifier').getByLabelText('Damage modifier')).toHaveValue(3)
  expect(screen.getByLabelText('Damage modifier ability')).toHaveValue('strength')

  expect(chips()).toEqual(expect.arrayContaining(['Versatile']))
  expect(screen.getByRole('combobox', { name: 'Mastery' })).toHaveValue('Sap')
  expect(ranges()).toEqual([['melee', 5]])

  // untying keeps the number and makes it editable
  userEvent.click(group('Damage modifier').getByLabelText(/tie to ability/i))
  expect(screen.queryByLabelText('Damage modifier ability')).not.toBeInTheDocument()
  userEvent.click(group('Damage modifier').getByRole('button', { name: 'Increase Damage modifier' }))
  expect(group('Damage modifier').getByLabelText('Damage modifier')).toHaveValue(4)

  userEvent.click(screen.getByRole('button', { name: 'Save weapon' }))
  expect(onChange).toHaveBeenLastCalledWith([
    expect.objectContaining({
      name: 'Longsword',
      damage: { count: 1, sides: 8, type: 'Slashing' },
      twoHandedDamage: { count: 1, sides: 10 },
      hitModifier: { value: 5, ability: 'strength', proficient: true },
      damageModifier: { value: 4, ability: null },
      ranges: [{ kind: 'melee', distance: 5 }],
      mastery: 'Sap'
    })
  ])
  expect(within(screen.getByRole('list', { name: 'Weapons' })).getByText('Longsword')).toBeInTheDocument()
  expect(screen.getByText(/1d8 \+ 4 Slashing \(1d10 two-handed\)/)).toBeInTheDocument()
  // saving closes the form; the next Add weapon starts empty
  expect(screen.queryByRole('group', { name: 'New weapon' })).not.toBeInTheDocument()
  openNewWeapon()
  expect(screen.getByRole('combobox', { name: 'Name' })).toHaveValue('')
})

test('Finesse weapon (dagger) selection auto fill', async () => {
  // DEX +3 beats STR +0, so the finesse dagger uses DEX
  setup({ strength: 10, dex: 16 })
  await pickWeapon('Dagger')

  expect(dieOf('Base')).toHaveAccessibleName('Die: d4')
  expect(screen.queryByRole('group', { name: 'Two-handed' })).not.toBeInTheDocument()
  expect(baseType()).toHaveValue('Piercing')
  expect(screen.getByLabelText('Hit modifier ability')).toHaveValue('dex')
  expect(group('Hit modifier').getByLabelText('Hit modifier')).toHaveValue(5)
  expect(group('Damage modifier').getByLabelText('Damage modifier')).toHaveValue(3)
  expect(chips()).toEqual(expect.arrayContaining(['Finesse', 'Light', 'Thrown']))
  expect(screen.getByRole('combobox', { name: 'Mastery' })).toHaveValue('Nick')
  // melee reach plus its thrown ranges
  expect(ranges()).toEqual([['melee', 5], ['short', 20], ['long', 60]])
})

test('Ranged weapon (short bow) auto fill', async () => {
  // STR is higher, but a ranged weapon always uses DEX
  setup({ strength: 18, dex: 12 })
  await pickWeapon('Shortbow')

  expect(dieOf('Base')).toHaveAccessibleName('Die: d6')
  expect(screen.getByLabelText('Hit modifier ability')).toHaveValue('dex')
  expect(group('Hit modifier').getByLabelText('Hit modifier')).toHaveValue(3)
  expect(group('Damage modifier').getByLabelText('Damage modifier')).toHaveValue(1)
  expect(chips()).toEqual(expect.arrayContaining(['Ammunition', 'Two-Handed']))
  expect(screen.getByRole('combobox', { name: 'Mastery' })).toHaveValue('Vex')
  expect(ranges()).toEqual([['short', 80], ['long', 320]])

  // turning proficiency off drops the bonus
  userEvent.click(group('Hit modifier').getByLabelText(/add proficiency/i))
  expect(group('Hit modifier').getByLabelText('Hit modifier')).toHaveValue(1)
})

test('Custom weapon with bonus damage dice of other types', async () => {
  // STR +3
  const { onChange } = setup({ strength: 16, dex: 10 })
  openNewWeapon()
  await screen.findByRole('combobox', { name: 'Name' })

  userEvent.type(screen.getByRole('combobox', { name: 'Name' }), 'Soulfire Blade')
  userEvent.click(dieOf('Base'))
  userEvent.click(screen.getByRole('menuitemradio', { name: /d8$/ }))
  userEvent.type(baseType(), 'Slashing')

  // 1d4 fire, then 1d6 necrotic
  for (const [die, type] of [['d4', 'Fire'], ['d6', 'Necrotic']]) {
    userEvent.click(screen.getByRole('button', { name: /add bonus damage/i }))
    const rows = screen.getAllByRole('group', { name: /^bonus damage \d+$/i })
    const row = within(rows[rows.length - 1])
    userEvent.click(row.getByRole('button', { name: 'Die: none' }))
    userEvent.click(screen.getByRole('menuitemradio', { name: new RegExp(`${die}$`) }))
    userEvent.type(row.getByLabelText('Type'), type)
  }

  // a bonus row with no die is dropped on save
  userEvent.click(screen.getByRole('button', { name: /add bonus damage/i }))

  userEvent.click(screen.getByRole('button', { name: 'Save weapon' }))
  const [saved] = onChange.mock.lastCall[0]
  expect(saved.bonusDamage).toEqual([
    { count: 1, sides: 4, type: 'Fire' },
    { count: 1, sides: 6, type: 'Necrotic' }
  ])
  // bonus dice don't get the ability modifier
  expect(weaponRolls(saved, { strength: 16 }, 2).damage).toBe('1d8 + 1d4 + 1d6 + 3')
  expect(screen.getByText(/1d8 \+ 3 Slashing \+ 1d4 Fire \+ 1d6 Necrotic/)).toBeInTheDocument()
})

test('A saved weapon can be expanded, edited and saved in place, or the edit cancelled', async () => {
  // STR +3
  const { onChange } = setup({ strength: 16, dex: 10 })
  await pickWeapon('Longsword')
  userEvent.click(screen.getByRole('button', { name: 'Save weapon' }))
  await pickWeapon('Dagger')
  userEvent.click(screen.getByRole('button', { name: 'Save weapon' }))
  const [longsword, dagger] = onChange.mock.lastCall[0]

  // expanding loads the saved weapon into its own form
  userEvent.click(screen.getByRole('button', { name: 'Edit Longsword' }))
  expect(screen.getByRole('button', { name: 'Collapse Longsword' })).toHaveAttribute('aria-expanded', 'true')
  const edit = within(screen.getByRole('group', { name: 'Edit Longsword' }))
  expect(edit.getByRole('combobox', { name: 'Name' })).toHaveValue('Longsword')
  expect(within(edit.getByRole('group', { name: 'Base' })).getByRole('button', { name: /^die:/i })).toHaveAccessibleName('Die: d8')

  // change the dice count and add a bonus die, then save
  userEvent.click(within(edit.getByRole('group', { name: 'Base' })).getByRole('button', { name: 'Increase Dice' }))
  userEvent.click(edit.getByRole('button', { name: /add bonus damage/i }))
  userEvent.click(within(edit.getByRole('group', { name: 'Bonus damage 1' })).getByRole('button', { name: 'Die: none' }))
  userEvent.click(screen.getByRole('menuitemradio', { name: /d6$/ }))
  userEvent.type(within(edit.getByRole('group', { name: 'Bonus damage 1' })).getByLabelText('Type'), 'Fire')
  userEvent.click(edit.getByRole('button', { name: 'Save' }))

  // replaced in place: same id and position, other weapons untouched, form collapsed
  expect(onChange).toHaveBeenLastCalledWith([
    { ...longsword, damage: { ...longsword.damage, count: 2 }, bonusDamage: [{ count: 1, sides: 6, type: 'Fire' }] },
    dagger
  ])
  expect(screen.queryByRole('group', { name: 'Edit Longsword' })).not.toBeInTheDocument()
  expect(screen.getByText(/2d8 \+ 3 Slashing \+ 1d6 Fire/)).toBeInTheDocument()

  // cancelling throws the edit away
  const calls = onChange.mock.calls.length
  userEvent.click(screen.getByRole('button', { name: 'Edit Dagger' }))
  const daggerEdit = within(screen.getByRole('group', { name: 'Edit Dagger' }))
  userEvent.click(within(daggerEdit.getByRole('group', { name: 'Base' })).getByRole('button', { name: 'Increase Dice' }))
  userEvent.click(daggerEdit.getByRole('button', { name: 'Cancel' }))
  expect(screen.queryByRole('group', { name: 'Edit Dagger' })).not.toBeInTheDocument()
  expect(onChange).toHaveBeenCalledTimes(calls)
  userEvent.click(screen.getByRole('button', { name: 'Edit Dagger' }))
  expect(within(within(screen.getByRole('group', { name: 'Edit Dagger' })).getByRole('group', { name: 'Base' })).getByLabelText('Dice')).toHaveValue(1)
})

test('No form shows until Add weapon, and Clear closes it without saving anything', async () => {
  const { onChange } = setup({ strength: 16, dex: 10 })
  expect(screen.queryByRole('group', { name: 'New weapon' })).not.toBeInTheDocument()

  await pickWeapon('Longsword')
  userEvent.click(within(screen.getByRole('group', { name: 'New weapon' })).getByRole('button', { name: 'Clear' }))
  expect(screen.queryByRole('group', { name: 'New weapon' })).not.toBeInTheDocument()
  expect(onChange).not.toHaveBeenCalled()

  openNewWeapon()
  expect(screen.getByRole('combobox', { name: 'Name' })).toHaveValue('')
})
