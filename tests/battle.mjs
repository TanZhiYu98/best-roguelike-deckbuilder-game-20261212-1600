import { createCombat } from '../game/src/combat.js'

export function battle(ids,foes=['reefCrab'],relics=[]) {
  const deck = ids.split(' ').map((defId,i) => ({defId,uid:i+1,upgraded:false}))
  return createCombat({hp:70,maxHp:70,deck,nextUid:deck.length+1,relics},foes,511)
}
