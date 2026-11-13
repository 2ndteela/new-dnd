import React, {useContext, createContext, useState, useEffect} from 'react' 
import { getAllSpells } from '../../assets/services'
import { loadCharacter, writeCharacter } from '../../assets/utilities'

export const CharacterContext = createContext()

export default function CharacterContextProvider({children}) {
    const [ character, setCharacter ] = useState(loadCharacter())
    const [ allSpells, setallSpells ] = useState([])

    useEffect(() => {
        async function doSpells() {
            const s = await getAllSpells()
            setallSpells(s)
        }

        doSpells()
    }, [])

    function updateCharacter(character) {
        writeCharacter(character)
        setCharacter(character)
    }

    return (
        <CharacterContext.Provider value={{character, updateCharacter, allSpells}}  >
            {children}
        </CharacterContext.Provider>
    )
}

export const useCharacterContext = () => useContext(CharacterContext)