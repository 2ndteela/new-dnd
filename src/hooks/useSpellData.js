import { useEffect, useState } from 'react'
import { getAllSpells, searchForSpell } from '../assets/services'
import { cached, cachedValue, hasItems } from './dnd5eCache'

// Spell data from dnd5eapi, fetched once per page load and shared app-wide (see dnd5eCache.js)

// [{ index, name, level, url }]
export const loadSpellList = () => cached('spells', async () => {
  const data = await getAllSpells()
  return Array.isArray(data?.results) ? data.results : []
}, hasItems)
// Full /spells/{index} response, or null
export const loadSpellDetails = (index) => cached(`spell:${index}`, async () => {
  const data = await searchForSpell(index)
  return data && !data.error ? data : null
}, Boolean)

// spells starts as [] (or the cached list) and fills in when the request lands.
// getSpellDetails(index) resolves to that spell's details, cached per spell.
export default function useSpellData() {
  const [spells, setSpells] = useState(() => cachedValue('spells') || [])

  useEffect(() => {
    let active = true
    loadSpellList().then((list) => { if (active) setSpells(list) })
    return () => { active = false }
  }, [])

  return { spells, getSpellDetails: loadSpellDetails }
}
