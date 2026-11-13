import React from 'react';
import './StatBox.css'
import { useDiceRoller } from '../DiceRollerDialog/DiceRollerProvider'

// badge: icon component shown in the top right corner (e.g. TbCircleNumber1); badgeLabel is its screen reader / hover text.
// highlightColor: border and badge color. Any CSS color works, including tokens like 'var(--color-accent)'.
function Block({ name, main, save, badge: Badge, badgeLabel, highlightColor }) {
    const style = { '--stat-box-highlight': highlightColor }
    return (
        <div className="stat-box" style={style}>
            {Badge && (
                <span className="stat-badge" title={badgeLabel}>
                    <Badge aria-hidden="true" />
                    {badgeLabel && <span className="stat-badge-label">{badgeLabel}</span>}
                </span>
            )}
            <span className="stat-name">{name}</span>
            <h2> {save > 0 ? '+' + save : save}</h2>
            <span className="stat-save">{main}</span>
        </div>
    )
}

export default function StatBox({ name, main, save, clickDisabled, ...highlight }) {
    const { rollDice } = useDiceRoller()
    return clickDisabled ? <Block {...{ name, main, save, ...highlight }} /> : (
        <button className='stat-box-wrapping-button' onClick={() => rollDice(`d20 + ${save}`, { label: `${name} save` })} >
            <Block {...{ name, main, save, ...highlight }} />
        </button>
    );
}
