import { ENEMY_DEFS } from './enemies.js'
import { computeAttackDamage } from './statuses.js'

export function chooseNextIntent(enemy,c) {
  const cycle = ENEMY_DEFS[enemy.defId].cycle
  if (enemy.defId === 'undertow' && !enemy.rage && enemy.hp <= enemy.maxHp/2) {
    enemy.rage = true
    enemy.intent = {label:'Rage Maw',dmg:8,hits:3}
  } else {
    enemy.intent = cycle[enemy.cycleIndex++ % cycle.length]
    if (enemy.intent.summon && c.enemies.filter(e => e.hp && e.defId === 'kelpTendril').length >= 2)
      enemy.intent = {label:'Entwine',block:8,dmg:0,hits:1}
  }
}

export function intentPreview(enemy,c) {
  const m = enemy.intent
  const parts = []
  let total = 0
  if (m.dmg) {
    // Soaked wears off before retaliation. Earlier foes can reapply it.
    let soaked = Math.max(0,(c.player.statuses.soaked || 0)-1)
    for (const prior of c.enemies) {
      if (prior === enemy) break
      if (prior.hp) soaked += prior.intent.soaked || 0
    }
    const single = computeAttackDamage(enemy,{statuses:{soaked}},m.dmg)
    total = single*m.hits
    parts.push(['attack',single+(m.hits > 1 ? '×'+m.hits : '')])
  }
  for (const key of ['block','edge','soaked','brittle','brine','summon']) {
    if (m[key]) parts.push([key,key === 'summon' ? '+1' : String(m[key])])
  }
  return {label:m.label,icon:parts[0][0],value:parts[0][1],parts,total}
}
