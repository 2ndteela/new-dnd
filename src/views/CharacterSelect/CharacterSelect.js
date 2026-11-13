import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdAdd } from 'react-icons/md';
import { getCharacters } from '../../assets/services';
import { clearCurrentCharacter, writeCharacter } from '../../assets/utilities';
import { getClassIcon } from '../../assets/classIcons';
import Button from '../../components/Button/Button';
import './CharacterSelect.css'

// Same thresholds as the Slot health bar
function healthStatus(current, max) {
    const percent = max > 0 ? Math.max(0, Math.min(100, (current / max) * 100)) : 0
    if (percent > 50) return { percent, tone: 'good' }
    if (percent > 25) return { percent, tone: 'warn' }
    return { percent, tone: 'bad' }
}

function CharacterCard({ character, onOpen }) {
    const ClassIcon = getClassIcon(character.class)
    const maxHp = parseInt(character.health, 10)
    const currentHp = parseInt(character.currentHealth, 10)
    const hasHealth = maxHp > 0 && !Number.isNaN(currentHp)
    const health = hasHealth && healthStatus(currentHp, maxHp)

    return (
        <Button variant="flat" className="char-card" onClick={() => onOpen(character)}>
            <span className="char-card-top">
                <span className="char-card-icon" aria-hidden="true"><ClassIcon /></span>
                <span className="char-card-text">
                    <span className="char-card-name">{character.name || 'Unnamed character'}</span>
                    {character.class && <span className="char-card-detail">{character.class}</span>}
                    {character.race && <span className="char-card-detail">{character.race}</span>}
                </span>
                {character.level && <span className="char-card-badge" title="Level">Lv {character.level}</span>}
            </span>
            {hasHealth && (
                <span className="char-card-stats">
                    <span className="char-card-hp-bar" role="img" aria-label={`${currentHp} of ${maxHp} hit points`}>
                        <span className={`char-card-hp-fill ${health.tone}`} style={{ width: `${health.percent}%` }} />
                    </span>
                    <span className="char-card-hp-text">{currentHp} / {maxHp} HP</span>
                </span>
            )}
        </Button>
    )
}

export default function CharacterSelect() {
    const navigate = useNavigate()
    const [characters, setCharacters] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        clearCurrentCharacter()

        getCharacters().then(data => {
            const list = Object.entries(data?.characters || {}).map(([key, character]) => ({ ...character, key }))
            list.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')))
            setCharacters(list)
            setLoading(false)
        })
    }, [])

    function goToCharacter(char) {
        writeCharacter(char)
        navigate('/multi')
    }

    function createNewCharacter() {
        const char = {
            name: 'New Character',
            con: 10,
            dex: 10,
            str: 10,
            int: 10,
            wis: 10,
            char: 10,
            abilities: [],
            spellSlots: [],
            customFields: [],
            weapons: [],
            spells: []
        }

        writeCharacter(char)
        navigate('/character-create')
    }

    if (loading) return <div className="hint-text character-grid-status">Loading characters…</div>

    return (
        <>
            {characters.length === 0 && (
                <p className="character-grid-status">No characters yet. Create one to start your character sheet.</p>
            )}
            <div className="character-grid">
                {characters.map((char) => <CharacterCard key={char.key} character={char} onOpen={goToCharacter} />)}
                <Button variant="flat" className="new-character-card" onClick={createNewCharacter}>
                    <MdAdd aria-hidden="true" />
                    <span>New character</span>
                </Button>
            </div>
        </>
    );
}
