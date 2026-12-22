'use strict'

const assert = require('node:assert/strict')
require('../src/battle.js')

// Fixed seed allows any failed match to be reproduced in a standalone run.
let seed = 37493
function rand(n) {
  seed = (seed * 48271) % 2147483647
  return seed % n
}
const roles = ['guard', 'cavalry', 'support', 'ranged', 'infantry', 'spear', 'assassin']
const skills = ['heal', 'shield', 'charge', 'burst', 'stun', 'aoe', 'poison',
  'buff', 'pierce', 'snipe', 'bleed', 'slow', 'evade']
const eventsSeen = new Set()

function team(n, faction) {
  const slots = [...Array(9).keys()]
  return Array.from({ length: n }, (_, i) => {
    const classId = roles[rand(roles.length)]
    const pos = slots.splice(rand(slots.length), 1)[0]
    const skill = skills[rand(skills.length)]
    const f = faction ?? rand(6)
    return {
      pos, f, i, name: f + '_' + pos, classId, skill: { id: skill, name: skill },
      priority: ['near', 'weak', 'strong', 'back'][rand(4)],
      atk: 80 + rand(40), hp: 700 + rand(600), speed: 80 + rand(60),
      haste: 90 + rand(30), def: 10 + rand(20),
      range: { ranged: 4, support: 3, spear: 2 }[classId] || 1
    }
  })
}

function check(a, b) {
  const input = JSON.stringify([a, b])
  const first = simulate(a, b)
  assert.equal(JSON.stringify([a, b]), input, 'simulation mutated the input')
  assert.deepEqual(first, simulate(a, b), 'replay changed')
  const reverse = simulate(b, a)
  const army = [...a, ...b]
  assert(first.frames.length > 1 && first.frames.length <= 126)
  assert.equal(first.frames.length, reverse.frames.length)
  assert.equal(reverse.winner, first.winner === -1 ? -1 : 1 - first.winner)
  const health = army.map(u => u.hp + (u.f === 3 ? Math.round(u.hp * 0.1) : 0))
  const defeated = new Set()
  for (const [t, { units, events }] of first.frames.entries()) {
    const occupied = new Set()
    assert.equal(units.length, army.length)
    // Check the displayed event values against changes in health plus shields.
    for (const e of events) {
      assert(units[e.from] && units[e.to])
      assert(Number.isInteger(e.amount) && e.amount >= 0)
      eventsSeen.add(e.type)
      if (e.type === 'death') {
        assert.equal(health[e.to], 0)
        assert(!defeated.has(e.to))
        defeated.add(e.to)
      } else if (e.type === 'heal' || e.type === 'buff') {
        health[e.to] += e.amount
      } else {
        health[e.to] -= e.amount
      }
    }
    for (const [i, u] of units.entries()) {
      assert.equal(u.id, i)
      const v = reverse.frames[t].units[i < a.length ? i + b.length : i - a.length]
      assert.equal(u.hp, v.hp)
      assert.equal(u.shield, v.shield)
      assert.equal(u.x, 6 - v.x)
      assert.equal(u.y, 10 - v.y)
      assert(Number.isInteger(u.x) && u.x >= 0 && u.x < 7)
      assert(Number.isInteger(u.y) && u.y >= 0 && u.y < 11)
      assert(u.hp >= 0 && u.hp <= army[i].hp && u.shield >= 0)
      assert.equal(u.hp + u.shield, health[i])
      assert.equal(u.hp === 0, defeated.has(i))
      if (!u.hp) continue
      const cell = u.y * 7 + u.x
      assert(!occupied.has(cell), 'two living units share a cell')
      occupied.add(cell)
    }
  }
  const totals = [0, 0]
  for (const u of first.frames.at(-1).units) totals[Number(u.id >= a.length)] += u.hp
  if (first.frames.length < 126) assert(totals.includes(0))
  assert.equal(first.winner, totals[0] === totals[1] ? -1 : Number(totals[1] > totals[0]))
  return (first.frames.length - 1) * 0.4
}

for (const n of [1, 3, 5, 7, 9]) {
  const times = []
  for (let i = 0; i < 100; i++) {
    const a = team(n, rand(6))
    times.push(check(a, i % 10 ? team(n, rand(6)) : a))
  }
  times.sort((a, b) => a - b)
  console.log(n + ' 队对战 100 场，中位用时 ' + ((times[49] + times[50]) / 2).toFixed(1) + ' 秒')
}
for (let i = 0; i < 100; i++) check(team(1 + rand(9)), team(1 + rand(9)))
assert.deepEqual(eventsSeen, new Set(['melee', 'range', 'skill', 'buff', 'heal', 'dot', 'death']))
assert.throws(() => simulate(Array(10).fill({}), team(1)), RangeError)
console.log('600 场对战的重播、换边、逐帧事件与胜负校验通过')
