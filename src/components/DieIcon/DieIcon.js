import React from 'react'
import './DieIcon.css'

// Same silhouettes as the dice roller (DiceRollerDialog.css), in a 100x100 viewBox.
// textY nudges the number toward the visual centre of shapes that aren't symmetric top-to-bottom.
const SHAPES = {
  4: { points: '50,3 97,92 3,92', textY: 66 },
  6: { rect: true, textY: 50 },
  8: { points: '50,0 100,50 50,100 0,50', textY: 50 },
  10: { points: '50,0 100,56 50,100 0,56', textY: 56 },
  12: { points: '50,0 98,36 80,98 20,98 2,36', textY: 58 },
  20: { points: '25,3 75,3 100,50 75,97 25,97 0,50', textY: 50 },
  // Circle (not the roller's d10 kite) so d100 is easy to tell from d10 at small sizes
  100: { circle: true, textY: 50 }
}

// Die silhouette with its max value inside. sides: one of KEYPAD_DICE; anything else also draws a circle.
// With no sides, draws an empty rounded square as a placeholder.
// filled: solid accent shape with the number knocked out in the surface color behind it.
export default function DieIcon({ sides, size = 24, filled, className }) {
  const shape = SHAPES[sides]
  const classes = ['die-icon', filled && 'die-icon-filled', !sides && 'die-icon-empty', className].filter(Boolean).join(' ')

  return (
    <svg className={classes} width={size} height={size} viewBox='0 0 100 100' aria-hidden='true' focusable='false'>
      {!sides || shape?.rect ? (
        <rect x='6' y='6' width='88' height='88' rx='18' />
      ) : shape && !shape.circle ? (
        <polygon points={shape.points} />
      ) : (
        <circle cx='50' cy='50' r='46' />
      )}
      {sides && (
        <text x='50' y={shape?.textY ?? 50} fontSize={sides >= 100 ? 30 : 40}>
          {sides}
        </text>
      )}
    </svg>
  )
}
