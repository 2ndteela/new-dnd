import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MdPlayArrow, MdChevronRight } from 'react-icons/md'
import { GiDiceTwentyFacesTwenty, GiSpikedDragonHead } from 'react-icons/gi'
import CharacterSelect from '../../CharacterSelect/CharacterSelect'
import Button from '../../../components/Button/Button'
import { getEncounters } from '../../../assets/services'
import { summarizeEncounter } from '../../../components/InitiativeTracker/encounterData'
import { useDiceRoller } from '../../../components/DiceRollerDialog/DiceRollerProvider'
import './Resources.css'

const RECENT_ENCOUNTERS = 3

function describeEncounter({ turnNumber, round, counts }) {
  const status = turnNumber > 0 ? `Round ${round}` : 'Not started'
  const total = counts.characters + counts.monsters + counts.events
  return total > 0 ? `${status} · ${total} in the order` : status
}

function DmTools() {
  const navigate = useNavigate()
  const { openDiceRoller } = useDiceRoller()
  const [encounters, setEncounters] = useState(null)

  useEffect(() => {
    let cancelled = false
    getEncounters()
      .then((records) => {
        if (cancelled) return
        const list = Object.entries(records).map(([key, record]) => summarizeEncounter(key, record))
        // Most recently saved first; in-progress fights break ties
        list.sort((a, b) => (b.updatedAt - a.updatedAt) || (b.turnNumber > 0) - (a.turnNumber > 0))
        setEncounters(list.slice(0, RECENT_ENCOUNTERS))
      })
      .catch(() => !cancelled && setEncounters([]))
    return () => { cancelled = true }
  }, [])

  return (
    <section className='home-section home-dm-tools' aria-labelledby='dm-tools-title'>
      <h2 id='dm-tools-title' className='home-section-title'>DM Tools</h2>
      <div className='home-dm-panel'>
        <div className='home-encounters'>
          <h3 className='home-subtitle'>Recent encounters</h3>
          {encounters === null && <div className='hint-text'>Loading encounters…</div>}
          {encounters?.length === 0 && <div className='hint-text'>No encounters yet. Create one in the initiative tracker.</div>}
          {encounters?.map((enc) => (
            <Button
              key={enc.key}
              variant='flat'
              fullWidth
              className='home-encounter'
              onClick={() => navigate(`/monsters?encounter=${encodeURIComponent(enc.key)}`)}
            >
              <span className='home-encounter-text'>
                <span className='home-encounter-name'>{enc.name}</span>
                <span className='home-encounter-detail'>{describeEncounter(enc)}</span>
              </span>
              <span className={`home-encounter-action${enc.turnNumber > 0 ? ' resume' : ''}`}>
                {enc.turnNumber > 0 ? <><MdPlayArrow aria-hidden='true' />Resume</> : <>Open<MdChevronRight aria-hidden='true' /></>}
              </span>
            </Button>
          ))}
        </div>
        <div className='home-tool-buttons'>
          <Button fullWidth className='home-tool' onClick={() => navigate('/monsters')}>
            <GiSpikedDragonHead aria-hidden='true' />
            Monsters &amp; Initiative
          </Button>
          <Button variant='flat' fullWidth className='home-tool' onClick={openDiceRoller}>
            <GiDiceTwentyFacesTwenty aria-hidden='true' />
            Dice roller
          </Button>
        </div>
      </div>
    </section>
  )
}

// Home page: your characters, plus DM tools (beside them on desktop, below them on phones)
export default function Resources() {
  return (
    <div className='page-content home-page'>
      <div className='home-layout'>
        <section className='home-section home-characters' aria-labelledby='characters-title'>
          <h2 id='characters-title' className='home-section-title'>Characters</h2>
          <CharacterSelect />
        </section>
        <DmTools />
      </div>
    </div>
  )
}
