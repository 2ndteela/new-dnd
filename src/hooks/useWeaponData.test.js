import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import useWeaponData, { resetWeaponDataCache } from './useWeaponData'
import { getAllWeapons, getWeaponMasteries, getWeaponProperties, searchForWeapon } from '../assets/services'

jest.mock('../assets/services', () => ({
  getAllWeapons: jest.fn(),
  getWeaponProperties: jest.fn(),
  getWeaponMasteries: jest.fn(),
  searchForWeapon: jest.fn()
}))

beforeEach(() => {
  resetWeaponDataCache()
  jest.clearAllMocks()
})

function Consumer({ name }) {
  const { weapons, properties, masteries } = useWeaponData()
  return <p>{name}: {weapons.map((w) => w.name).join(',')} | {properties.join(',')} | {masteries.join(',')}</p>
}

test('every component shares one request per list, and a remount renders the cached data straight away', async () => {
  getAllWeapons.mockResolvedValue({ equipment: [{ index: 'dagger', name: 'Dagger' }] })
  getWeaponProperties.mockResolvedValue(['Finesse'])
  getWeaponMasteries.mockResolvedValue(['Nick'])

  const { unmount } = render(<><Consumer name='a' /><Consumer name='b' /></>)
  expect(await screen.findByText('a: Dagger | Finesse | Nick')).toBeInTheDocument()
  expect(screen.getByText('b: Dagger | Finesse | Nick')).toBeInTheDocument()
  unmount()

  render(<Consumer name='c' />)
  // no waiting: cached values are there on the first render
  expect(screen.getByText('c: Dagger | Finesse | Nick')).toBeInTheDocument()
  expect(getAllWeapons).toHaveBeenCalledTimes(1)
  expect(getWeaponProperties).toHaveBeenCalledTimes(1)
  expect(getWeaponMasteries).toHaveBeenCalledTimes(1)
})

test('a failed list is fetched again by the next component; weapon details are cached per weapon', async () => {
  getAllWeapons.mockResolvedValueOnce(undefined).mockResolvedValue({ equipment: [{ index: 'dagger', name: 'Dagger' }] })
  getWeaponProperties.mockResolvedValue([])
  getWeaponMasteries.mockResolvedValue([])
  searchForWeapon.mockImplementation(async (index) => (index === 'dagger' ? { name: 'Dagger' } : null))

  const { unmount } = render(<Consumer name='a' />)
  await waitFor(() => expect(getAllWeapons).toHaveBeenCalledTimes(1))
  unmount()
  render(<Consumer name='b' />)
  expect(await screen.findByText(/^b: Dagger/)).toBeInTheDocument()
  expect(getAllWeapons).toHaveBeenCalledTimes(2)

  let getWeaponDetails
  function Details() {
    getWeaponDetails = useWeaponData().getWeaponDetails
    return null
  }
  render(<Details />)
  await getWeaponDetails('dagger')
  expect(await getWeaponDetails('dagger')).toEqual({ name: 'Dagger' })
  expect(searchForWeapon).toHaveBeenCalledTimes(1)
  // a miss isn't cached
  await getWeaponDetails('unknown')
  await getWeaponDetails('unknown')
  expect(searchForWeapon).toHaveBeenCalledTimes(3)
})
