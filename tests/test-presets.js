'use strict'

const assert = require('node:assert/strict')
require('../src/roster.js')
require('../src/battle.js')

const { factions, preset, build } = Roster
assert.equal(factions.length, 6)
const armies = factions.map(({ units }, f) => {
  const picks = preset(f)
  assert.equal(picks.length, 7)
  assert.equal(new Set(picks.map(p => p.pos)).size, picks.length)
  for (const p of picks) {
    assert.equal(p.f, f)
    assert(Number.isInteger(p.pos) && p.pos >= 0 && p.pos < 9)
    assert.equal(p.opts.length, 6)
    assert(p.opts.every((n, i) => Number.isInteger(n) && units[p.i].slots[i].options[n]))
  }
  const team = picks.map(build)
  assert.equal(team.filter(u => u.i === 0).length, 1)
  assert.equal(team.filter(u => u.i > 0 && u.i < 4).length, 1)
  const spare = 3000 - team.reduce((sum, u) => sum + u.cost, 0)
  assert(spare >= 0)
  assert(units.slice(4).some(u => u.cost <= spare), 'preset should allow one extra troop')
  return team
})

// Each ordered pairing runs once. Reuse the other half of the matrix for mirror checks.
const matrix = armies.map(a => armies.map(b => simulate(a, b)))
const times = []
for (const [i, a] of armies.entries()) {
  const line = []
  let wins = 0
  for (const [j, b] of armies.entries()) {
    const { frames, winner } = matrix[i][j]
    const reverse = matrix[j][i]
    assert(frames.length > 1 && frames.length < 126, 'preset match hit the time limit')
    assert.equal(frames.length, reverse.frames.length)
    assert.equal(winner === -1, i === j)
    assert.equal(reverse.winner, winner === -1 ? -1 : 1 - winner)
    for (const [t, { units }] of frames.entries()) {
      const occupied = new Set()
      assert.equal(units.length, a.length + b.length)
      for (const u of units) {
        const other = u.id < a.length ? u.id + b.length : u.id - a.length
        const v = reverse.frames[t].units[other]
        assert.equal(u.hp, v.hp)
        assert.equal(u.shield, v.shield)
        assert.equal(u.x, 6 - v.x)
        assert.equal(u.y, 10 - v.y)
        assert(u.hp >= 0 && u.shield >= 0)
        if (!u.hp) continue
        const cell = u.y * 7 + u.x
        assert(!occupied.has(cell))
        occupied.add(cell)
      }
    }
    const totals = [0, 0]
    for (const u of frames.at(-1).units) totals[Number(u.id >= a.length)] += u.hp
    assert(totals.includes(0))
    assert.equal(winner, totals[0] === totals[1] ? -1 : Number(totals[1] > totals[0]))
    if (winner === 0) wins++
    const seconds = (frames.length - 1) * 0.4
    if (i < j) times.push(seconds)
    line.push((winner === -1 ? '平' : winner ? '负' : '胜') + seconds.toFixed(1) + '秒')
  }
  assert(wins === 2 || wins === 3, factions[i].name + ' preset balance changed')
  console.log(factions[i].name, a.reduce((n, u) => n + u.cost, 0) + '分', line.join('  '))
}
console.log('36 组预设对战通过，15 组跨派对战用时 ' +
  Math.min(...times).toFixed(1) + ' 至 ' + Math.max(...times).toFixed(1) + ' 秒')
