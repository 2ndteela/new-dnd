import React, { useState, useEffect } from 'react';
import Input from '../../../components/Input/Input'
import CheckBox from '../../../components/CheckBox/CheckBox';
import { useCharacterContext } from '../../../components/MultiPanelViewer/CharacterContext';

import './style.css'
import { MdArrowDropDown, MdArrowDropUp, MdClose } from 'react-icons/md';
import {searchForSpell} from '../../../assets/services'
import Button from '../../../components/Button/Button';
import IconButton from '../../../components/IconButton/IconButton';

export default function Spells({editMode}) {

    const { character, updateCharacter, allSpells } = useCharacterContext()
    const [ spells ] = useState(character.spells ? character.spells : [])
    const [ filteredSpells, setFilteredSpells] = useState(character.spells ? character.spells : [])
    const [ filterTerm, setFilterTerm ] = useState('lowest')
    const [ searchTerm, setSearchTerm ] = useState('')
    const [ handbookSpellSearch, setHandbookSpellSearch ] = useState('')
    const [ filteredHandbookSpells, setfilteredHandbookSpells ] = useState([])
    const [ selectedSpell, setSelectedSpell ] = useState()
    const [ showSpellList, setShowSpellList ] = useState(false)

    useEffect(() => {
        try {
        const spells = [...character.spells]
        spells.forEach(s => {
            s.castingLevel = parseInt(s.level, 10)
        })
        setFilteredSpells(spells)
        }
        catch {
            setFilteredSpells([])
        }

    }, [character])

    useEffect(() => {
        if(!handbookSpellSearch)
            setfilteredHandbookSpells(allSpells.results)

        else if(selectedSpell) {
            setfilteredHandbookSpells([selectedSpell])
        }

        else 
            setfilteredHandbookSpells(allSpells.results.filter(s => s.name.toLowerCase().includes(handbookSpellSearch.toLocaleLowerCase())))
    }, [allSpells, handbookSpellSearch, selectedSpell])

    function updateState(val, field) {
        const newChar = {...character}
        newChar[field] = val

        updateCharacter(newChar)
    }

    function updateArray(val, field, idx, arr) {
        const charCopy = {...character}
        const toUpdate = character[arr]
        const temp = [...toUpdate]
        temp[idx][field] = val
        charCopy[arr] = temp

        updateState(temp, arr)
    }

    useEffect(() => {
        let arr = []
        let temp =[...spells]
        if(searchTerm)
            temp.forEach(s => {
                if(s.name.toUpperCase().includes(searchTerm.toUpperCase()) || s.description.toUpperCase().includes(searchTerm.toUpperCase())) arr.push(s)
            })
        else arr = temp

        if(filterTerm === 'lowest') arr.sort((a, b) => {
            if(a.level === 'Cantrip' && b.level !== 'Cantrip') return -1
            if(b.level === 'Cantrip' && a.level !== 'Cantrip') return 1 
            if(a.level === b.level) return a.name - b.name
            return a.level - b.level
        })
        else if (filterTerm === 'highest') arr.sort((a, b) => {
            if(a.level === 'Cantrip' && b.level !== 'Cantrip') return 1
            if(b.level === 'Cantrip' && a.level !== 'Cantrip') return -1 
            if(a.level === b.level) return a.name - b.name
            return b.level - a.level
            
        })
        
        else arr.sort((a, b) => (a.name - b.name))

        setFilteredSpells(arr)

    }, [searchTerm, filterTerm, spells])

    function addNewSpellToBook(spell) {
        const char = {...character}
        const newSpell = {
            name: spell.name,
            level: spell.level,
            range: spell.range,
            description: spell.description,
            con: spell.concentration,
            somatic: spell.components.indexOf('S') > -1,
            vocal: spell.components.indexOf('V') > -1,
            duration: spell.duration,
            castingTime: spell.casting_time,
        }

        if(spell?.damage?.damage_at_slot_level) {
            const keys = Object.keys(spell.damage.damage_at_slot_level)
            newSpell.damage = spell.damage.damage_at_slot_level[keys[0]]
            
            if(keys.length > 1)
                newSpell.description += '\n\nAt higher levels:'

            for(let i = 1; i < keys.length; i++)
                newSpell.description = `${newSpell.description}${i !== 1 ? ', ': ' '} ${keys[i]}: ${spell.damage.damage_at_slot_level[keys[i]]}`

        }

        // 2024 spells describe scaling in text rather than per-slot damage
        if(spell.higher_level)
            newSpell.description += `\n\nUsing a Higher-Level Spell Slot: ${spell.higher_level}`
        setSelectedSpell('')
        setHandbookSpellSearch('')
        char.spells.push(newSpell)

        updateCharacter(char)
    }

    function addBlankSpell() {
        const char = {...character}

        char.spells = [{
            name: '', 
            level: 0, 
            description: '',
            castingTime: '',
            duration: '',
            range: '',
            damage: ''
        }, ...char.spells]

        updateCharacter(char)
    }

    function removeSpell(idx) {
        const char = {...character}
        char.spells.splice(idx, 1)

        updateCharacter(char)
    }

    async function getSpellDetails(spell) {
        if(selectedSpell?.name === spell.name) {
            return
        }
        
        try {
            const val = await searchForSpell(spell.index)
            setHandbookSpellSearch(spell.name)
            setSelectedSpell(val)
        }
        catch(error) {
            console.error(error)
        }
    }

    function handleChipClose() {
        setSelectedSpell(null)
        setHandbookSpellSearch('')
    }

    function updateValue(val, field) {
        const char = {...character}

        char[field] = val

        updateCharacter(char)
    }

    return ( 
        <div id="spells-container">
                <div id="spells-list-container">
                    {
                        (editMode || character.spellSave || character.spellAtk || character.spellMod) && 
                        <div className='spell-casting-stats'>
                            <div className='full-width-row three-items'>
                                { editMode && <Input label="Spell Save DC" add val={character.spellSave} field='spellSave' onUpdate={updateValue} /> }
                                { editMode && <Input label="Spell Atk Bonus" add val={character.spellAtk} field='spellAtk' onUpdate={updateValue} /> }
                                { editMode && <Input label="Spell Modifier" val={character.spellMod} field='spellMod' onUpdate={updateValue} />}
                                {!editMode &&  
                                    (<div className='input-look-alike'>
                                        <div>Spell Save DC</div>
                                        <div>{character.spellSave ? character.spellSave : '-'}</div>
                                    </div>)
                                }
                                {!editMode &&  
                                    (<div className='input-look-alike'>
                                        <div>Spell Atk Bouns</div>
                                        <div>{character.spellAtk ? character.spellAtk : '-'}</div>
                                    </div>)
                                }
                                {!editMode &&  
                                    (<div className='input-look-alike'>
                                        <div>Spell Modifier</div>
                                        <div>{character.spellMod ? character.spellMod : '-'}</div>
                                    </div>)
                                }
                            </div>
                            
                        </div>
                    }
                    { !editMode && 
                    <div className="styled-input">
                        <select value={filterTerm} onChange={(e) => setFilterTerm(e.target.value)} >
                            <option value="lowest" >Lowest Level</option>
                            <option value="highest" >Highest Level</option>
                            <option value="alpha" >Alphabetical</option>
                        </select>
                        <span>Order</span>
                    </div>
                    }
                    { !editMode && <Input label="Search" val={searchTerm} onUpdate={setSearchTerm} ></Input>}
                    {editMode && <div id="search-new-spell">
                        <div className='full-width-row'>
                            <Input label="Search Handbook Spells" val={handbookSpellSearch} onUpdate={setHandbookSpellSearch} />
                            <IconButton variant='filled' size='sm' label={showSpellList ? 'Hide handbook spells' : 'Show handbook spells'} className='spell-list-toggle' onClick={() => setShowSpellList(!showSpellList)}>
                                {showSpellList ? <MdArrowDropUp /> : <MdArrowDropDown />}
                            </IconButton>
                        </div>
                        <div id="handbook-spell-list">
                            <div id="current-spell-list" className={(handbookSpellSearch || showSpellList) ? 'show-handbook-spells' : ''} >
                                {filteredHandbookSpells.map(s => (
                                    <div className='spell-in-list' onClick={() => getSpellDetails(s)} key={s.index} >
                                        {s?.name}
                                        {s?.name === selectedSpell?.name && (
                                            <IconButton size='sm' label='Clear selected spell' className='spell-chip-close' onClick={handleChipClose}>
                                                <MdClose />
                                            </IconButton>
                                        )}
                                    </div>
                                ))}
                            </div>
                        {selectedSpell && 
                        <div id="selected-spell-data">
                            <div className='full-width-row'>
                                <div className='selected-spell-details'>
                                    <div className='full-width-row' ><b>Range:</b> <div>{selectedSpell?.range}</div></div>
                                    <div className='full-width-row'> <b>School:</b> <div>{selectedSpell?.school?.name}</div></div>
                                    <div className='full-width-row'> <b>Level:</b><div>{selectedSpell?.level === 0 ? 'Cantrip': `Level ${selectedSpell.level}`}</div></div>
                                    <div className='full-width-row'> <b>Casting Time:</b> <div>{selectedSpell?.casting_time}</div></div>
                                    <div className='full-width-row'> <b>Duration:</b> <div>{selectedSpell?.duration}</div></div>
                                </div>
                                <Button onClick={() => addNewSpellToBook(selectedSpell)}>Add Spell</Button>
                                </div>
                                <div className='full-width-row spell-requirements'>
                                    {selectedSpell.concentration && <div className='spell-requirement'>Concentration</div>} 
                                    {selectedSpell?.components.includes('V') && <div className='spell-requirement'>Vocal</div>} 
                                    {selectedSpell?.components.includes('S') && <div className='spell-requirement'>Somatic</div>}
                                </div>
                                <div>
                                    {selectedSpell.description.split('\n').map(d => d.trim()).filter(Boolean).map(d => (
                                        <div key={d} className='selected-spell-paragraph'>{d}</div>
                                    ))}
                                </div>
                            </div>}
                        </div>
                    </div> }
                    {editMode && <div onClick={addBlankSpell} id="add-new-spell-box">New Blank Spell</div>}
                    { filteredSpells.map((s, i) => (
                        editMode ? 
                        <div key={`${i}-edit-spell`} className='edit-spell-item'>
                            <IconButton variant='filled' size='sm' label='Remove spell' className='spell-remove' onClick={() => removeSpell(i)}>
                                <MdClose />
                            </IconButton>
                            <div className='edit-spell-box'>
                                <div className='full-width-row' >
                                    <Input label="Name" val={s.name} field="name" idx={i} arr="spells" onUpdate={updateArray} />
                                </div>
                                <div className='full-width-row space-styled-inputs'>
                                    <Input label="Casting Time" val={s.castingTime} field='castingTime' idx={i} arr='spells' onUpdate={updateArray} ></Input>
                                    <Input label="Duration" val={s.duration} field='duration' idx={i} arr='spells' onUpdate={updateArray} ></Input>
                                </div>
                                <div className='full-width-row space-styled-inputs'> 
                                    <Input label="Range" val={s.range} field="range" idx={i} arr="spells" onUpdate={updateArray} />
                                    <Input label="Damage" val={s.damage} field="damage" idx={i} arr="spells" onUpdate={updateArray} />
                                    <Input add label="Level" val={s.level} field="level" idx={i} arr="spells" onUpdate={updateArray} />
                                </div>
                                <Input textarea label="Description" val={s.description} field="description" idx={i} arr="spells" onUpdate={updateArray} />
                                <div className='full-width-row'>
                                    <CheckBox arr='spells' field="con" idx={i} model={s.con} label="Concentration" onUpdate={updateArray} />
                                    <CheckBox arr='spells' field="somatic" idx={i} model={s.somatic} label="Somatic" onUpdate={updateArray} />
                                    <CheckBox arr='spells' field="vocal" idx={i} model={s.vocal} label="Vocal" onUpdate={updateArray} />
                                </div>
                            </div>
                        </div> :
                            <div className="spell-box" key={'spel-' + i}>
                                <div className="spell-header">
                                    <h3>{s.name}</h3>
                                    <span>{s.level === 'Cantrip' || s.level === 'cantrip' ? 'Cantrip' : 'Level ' + s.level}</span>
                                </div>
                                <div className='spell-description'>
                                    {s.description}
                                </div>
                                <div className="spell-stats">
                                    <div className={ s.damage ? "spell-stat-container" : 'spell-stat-container full-width-range'}>
                                        <div>{s.range}</div>
                                        <span>Range</span>
                                    </div>
                                    { s.damage &&  <div className="spell-stat-container">
                                        <div>{s.damage}</div>
                                        <span>Damage</span>
                                    </div>}
                                </div>
                                <div className='spell-requirements-row'>
                                    <div className='full-width-row' >
                                        { s.con && <div className='spell-requirement'>Concentration</div>}
                                        { s.somatic && <div className='spell-requirement'>Somatic</div>}
                                        { s.vocal && <div className='spell-requirement'>Vocal</div>}
                                    </div>
                                </div>
                            </div>
                        )
                    )}
            </div>
        </div>
    )
}