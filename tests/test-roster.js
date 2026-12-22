'use strict'

const assert = require('node:assert/strict')
require('../src/roster.js')
require('../src/battle.js')

const { factions, classes, build, priorities } = Roster
const stats = ['hp', 'atk', 'def', 'haste', 'speed', 'range', 'skillPower']
const skillTypes = new Set()
let combinations = 0
let casts = 0

assert.equal(factions.length, 6)
for (const [f, faction] of factions.entries()) {
  assert.equal(faction.units.length, 10)
  for (const [i, unit] of faction.units.entries()) {
    assert.equal(unit.slots.length, 6)
    assert.equal(unit.base, build({ f, i }).cost)
    for (const slot of unit.slots) {
      assert.equal(slot.options.length, 3)
      assert.equal(new Set(slot.options.map(o => o.name)).size, 3)
      assert.equal(slot.options[0].cost, 0)
      for (const [j, option] of slot.options.entries()) {
        for (const text of [option.name, option.desc]) {
          assert(typeof text === 'string' && text.trim() && !text.includes('undefined'))
        }
        if (j === 0) continue
        assert(Number.isInteger(option.cost) && option.cost > 0)
        assert(Object.keys(option.extra).length || Object.values(option.delta).some(v => v !== 0))
      }
    }

    // Evaluate all 3^6 loadouts against the declared price and stat changes.
    for (let n = 0; n < 3 ** 6; n++) {
      const opts = [...n.toString(3).padStart(6, '0')].map(Number)
      const u = build({ f, i, pos: 0, opts })
      const selected = unit.slots.map((slot, j) => slot.options[opts[j]])
      assert.deepEqual(u.opts, opts)
      assert.equal(u.cost, selected.reduce((cost, option) => cost + option.cost, unit.base))
      assert(Number.isInteger(u.cost) && u.cost > 0)
      assert(classes[u.classId] && priorities[u.priority] && u.skill.desc)
      assert.equal(u.classId, selected[0].extra.classId ?? unit.classId)
      assert.equal(u.priority, selected[5].extra.priority ?? unit.priority)
      assert.deepEqual(u.skill, selected[4].extra.skill)
      for (const key of stats) {
        const expected = selected.reduce((sum, o) => sum + (o.delta[key] ?? 0), unit[key])
        assert.equal(u[key], expected)
        assert(Number.isInteger(u[key]) && u[key] > 0)
      }
      combinations++
    }

    // A durable low-damage opponent leaves time to cast even a healing technique.
    for (let option = 0; option < 3; option++) {
      const caster = build({ f, i, pos: 1, opts: [0, 0, 0, 0, option, 0] })
      const target = { ...build({ f: 0, i: 4, pos: 1 }), atk: 40, hp: 2400 }
      const { frames } = simulate([caster], [target])
      const { name, id } = caster.skill
      const type = id === 'heal' ? 'heal' : ['buff', 'shield', 'evade'].includes(id) ? 'buff' : 'skill'
      assert(frames.some(frame => frame.events.some(event =>
        event.from === 0 && event.type === type && event.label === name)), unit.name + ' 未施放 ' + name)
      skillTypes.add(id)
      casts++
    }
  }
}
assert.equal(skillTypes.size, 13)
console.log('六派 60 名兵将共 ' + combinations + ' 种配置通过，' +
  casts + ' 组兵将与招式实战覆盖 ' + skillTypes.size + ' 类效果')
