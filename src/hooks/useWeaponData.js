import { useEffect, useState } from 'react'
import { getAllWeapons, getWeaponMasteries, getWeaponProperties, searchForWeapon } from '../assets/services'

// Weapon data from dnd5eapi, fetched once per page load and shared by every component that asks.
// In-flight requests are shared too, so components mounting together make one request between them.
// A failed request (empty list / null) isn't kept, so the next caller tries again.
const pending = {}   // key -> promise
const resolved = {}  // key -> value, so a remount renders cached data on its first paint

function cached(key, load, isUsable) {
  if (!pending[key]) {
    pending[key] = load().then((value) => {
      if (isUsable(value)) resolved[key] = value
      else delete pending[key]
      return value
    })
  }
  return pending[key]
}

const hasItems = (list) => Array.isArray(list) && list.length > 0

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
export function resetWeaponDataCache() {
  Object.keys(pending).forEach((k) => delete pending[k])
  Object.keys(resolved).forEach((k) => delete resolved[k])
}

// { weapons, properties, masteries } start as [] (or cached values) and fill in as each request lands.
// getWeaponDetails(index) resolves to that weapon's details, cached per weapon.
export default function useWeaponData() {
  const [weapons, setWeapons] = useState(() => resolved.weapons || [])
  const [properties, setProperties] = useState(() => resolved.properties || [])
  const [masteries, setMasteries] = useState(() => resolved.masteries || [])

  useEffect(() => {
    let active = true
    loadWeaponList().then((list) => { if (active) setWeapons(list) })
    loadWeaponProperties().then((list) => { if (active) setProperties(list) })
    loadWeaponMasteries().then((list) => { if (active) setMasteries(list) })
    return () => { active = false }
  }, [])

  return { weapons, properties, masteries, getWeaponDetails: loadWeaponDetails }
}
