export const RELIC_DEFS = {
  brassCompass: ['Brass Compass','Start with 1 Tide. Each light adds 1 Edge and 2 Block per turn.'],
  whetstone: ['Whetstone','Begin battle with 1 Edge.'],
  stormGlass: ['Storm Glass','Draw two more on the first turn.'],
  gullFeather: ['Gull Feather','Start a turn at full Tide for 1 extra energy.'],
  saltJar: ['Salt Jar','Your Soaked lasts another turn.'],
  shipsBell: ["Ship’s Bell",'Draw on every third play each turn.'],
  coralIdol: ['Coral Idol','Recover 4 HP after battle.']
}

export function triggerEffects(c, signal) {
  const list = []
  for (const relic of c.relics) {
    if (signal === 'start') {
      if (relic === 'stormGlass' && c.turn === 1) list.push({op:'draw',n:2})
      if (relic === 'gullFeather' && c.tide === 5) list.push({op:'gainEnergy',n:1})
    }
    if (relic === 'shipsBell' && signal === 'play' && c.cardsPlayedThisTurn % 3 === 0)
      list.push({op:'draw',n:1})
    if (relic === 'saltJar' && signal === 'soaked')
      list.push({op:'apply',status:'soaked',amount:1,bonus:true})
  }
  for (const {id,amount} of c.player.powers) {
    if (id === 'springTide' && signal === 'start') list.push({op:'gainTide',n:amount})
    if (id === 'barnacleHide' && signal === 'end') list.push({op:'block',amount})
    if (id === 'maelstromHeart' && signal === 'sink')
      list.push({op:'damageAll',amount:5},{op:'block',amount:3})
  }
  for (const foe of c.enemies) {
    if (foe.hp && foe.triggers?.[signal]) list.push(...foe.triggers[signal])
  }
  return list
}
