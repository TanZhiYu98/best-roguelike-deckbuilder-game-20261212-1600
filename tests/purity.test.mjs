import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'

test('simulation needs neither a browser nor ambient entropy', () => {
  const files = 'rng cards statuses enemies relics deck-zones combat effects intents run rooms sea-chart rewards autoplay shots'
  for (const file of files.split(' ')) {
    const code = readFileSync(new URL('../game/src/'+file+'.js',import.meta.url),'utf8')
    assert.doesNotMatch(code,/Math\.random|\b(Date|performance|document|window)\b/,file)
  }
})
