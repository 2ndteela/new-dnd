import { parseDiceFormula } from './dice'

test('parseDiceFormula reads several dice groups and a modifier', () => {
  expect(parseDiceFormula('1d8 + 1d6 + 1d4 + 3')).toEqual({ dice: { 8: 1, 6: 1, 4: 1 }, modifier: 3 })
  // same sizes merge; modifiers anywhere add up
  expect(parseDiceFormula('2d6 + 2 + d6 - 1')).toEqual({ dice: { 6: 3 }, modifier: 1 })
  // single-group formulas read the same as before
  expect(parseDiceFormula('d20 + -1')).toEqual({ dice: { 20: 1 }, modifier: -1 })
  expect(parseDiceFormula('d20 + undefined')).toEqual({ dice: { 20: 1 }, modifier: 0 })
  expect(parseDiceFormula('5')).toBeNull()
  expect(parseDiceFormula('')).toBeNull()
})
