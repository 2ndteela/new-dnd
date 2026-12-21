import { useEffect, useState } from 'react'
import { getAllWeapons, getWeaponMasteries, getWeaponProperties, searchForWeapon } from '../assets/services'
import { cached, cachedValue, hasItems, resetDnd5eCache } from './dnd5eCache'

// Weapon data from dnd5eapi, fetched once per page load and shared app-wide (see dnd5eCache.js)

// [{ index, name, url }]
export const loadWeaponList = () => cached('weapons', async () => {
  const data = await getAllWeapons()
  return Array.isArray(data?.equipment) ? data.equipment : []
}, hasItems)
// ['Ammunition', 'Finesse', ...]
export const loadWeaponProperties = () => cached('properties', getWeaponProperties, hasItems)
// ['Cleave', 'Graze', ...]
export const loadWeaponMasteries = () => cached('masteries', getWeaponMasteries, hasItems)
// Full /equipment/{index} response (or magic item), or null
export const loadWeaponDetails = (index) => cached(`details:${index}`, () => searchForWeapon(index), Boolean)

// For tests: forget everything so each test starts from an empty cache
export const resetWeaponDataCache = resetDnd5eCache

// { weapons, properties, masteries } start as [] (or cached values) and fill in as each request lands.
// getWeaponDetails(index) resolves to that weapon's details, cached per weapon.
export default function useWeaponData() {
  const [weapons, setWeapons] = useState(() => cachedValue('weapons') || [])
  const [properties, setProperties] = useState(() => cachedValue('properties') || [])
  const [masteries, setMasteries] = useState(() => cachedValue('masteries') || [])

  useEffect(() => {
    let active = true
    loadWeaponList().then((list) => { if (active) setWeapons(list) })
    loadWeaponProperties().then((list) => { if (active) setProperties(list) })
    loadWeaponMasteries().then((list) => { if (active) setMasteries(list) })
    return () => { active = false }
  }, [])

  return { weapons, properties, masteries, getWeaponDetails: loadWeaponDetails }
}
