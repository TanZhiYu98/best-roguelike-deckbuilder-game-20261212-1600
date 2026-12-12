import test from 'node:test'
import assert from 'node:assert/strict'
import { createRng } from '../game/src/rng.js'
import { generateSeaChart, reachableNodes } from '../game/src/sea-chart.js'

test('10,000 sea charts have connected noncrossing lanes and legal rooms', () => {
  for (let seed=1; seed<=10000; seed++) {
    const chart = generateSeaChart(createRng(seed))
    const nodes = chart.rows.flat()
    assert.equal(chart.rows.length,9)
    for (const type of ['elite','shop','shrine']) assert.ok(nodes.some(n=>n.type===type))
    let reachable = new Set(reachableNodes(chart,null))
    for (const [row,names] of chart.rows.entries()) {
      if (row === 8) {
        assert.deepEqual(names.map(n=>n.type),['boss'])
        assert.ok(reachable.has(names[0].id))
        continue
      }
      assert.ok(names.length>=2 && names.length<=4)
      const next = new Set()
      let last = -1
      for (const {id,type} of names) {
        if (!row) assert.equal(type,'fight')
        if (row === 7) assert.equal(type,'lighthouse')
        if (type === 'shop') assert.ok(row>=2)
        if (type === 'elite') assert.ok(row>=3)
        assert.ok(reachable.has(id))
        const to = reachableNodes(chart,id)
        assert.ok(to.length && Math.min(...to)>=last)
        last = Math.max(...to)
        for (const dest of to) {
          assert.ok(chart.rows[row+1].some(n=>n.id===dest))
          next.add(dest)
        }
      }
      reachable = next
    }
  }
})
