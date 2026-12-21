import { useEffect, useState } from 'react'
import { getAllArmor, getFromDnd5eApi } from '../assets/services'
import { cached, cachedValue, hasItems } from './dnd5eCache'

// Armor data from dnd5eapi, fetched once per page load and shared app-wide (see dnd5eCache.js)

// [{ index, name, url }], shield included
export const loadArmorList = () => cached('armor', getAllArmor, hasItems)
// Full /equipment/{index} response, or null
export const loadArmorDetails = (index) => cached(`armor:${index}`, async () => {
  const data = await getFromDnd5eApi(`/equipment/${index}`)
  return data && !data.error ? data : null
}, Boolean)

// armor starts as [] (or the cached list) and fills in when the request lands.
// getArmorDetails(index) resolves to that armor's details, cached per armor.
export default function useArmorData() {
  const [armor, setArmor] = useState(() => cachedValue('armor') || [])

  useEffect(() => {
    let active = true
    loadArmorList().then((list) => { if (active) setArmor(list) })
    return () => { active = false }
  }, [])

  return { armor, getArmorDetails: loadArmorDetails }
}
