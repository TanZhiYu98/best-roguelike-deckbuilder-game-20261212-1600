import { CARD_DEFS } from './cards.js'
import { RELIC_DEFS } from './relics.js'
import { nextInt, pick } from './rng.js'

const pools = {}
for (const def of Object.values(CARD_DEFS)) (pools[def.rarity] ??= []).push(def.id)

export function rollCardReward(rng,tier) {
  const result = []
  const [common,rare] = tier === 'elite' ? [45,15] : [65,5]
  const slots = tier === 'shop' ? ['common','common','common','uncommon','rare'] : [null,null,null]
  for (const slot of slots) {
    const roll = nextInt(rng,1,100)
    const rarity = slot ?? (roll<=common ? 'common' : roll>100-rare ? 'rare' : 'uncommon')
    result.push(pick(rng,pools[rarity].filter(id=>!result.includes(id))))
  }
  return result
}

export const rollPearls = (rng,tier) => tier === 'elite' ? nextInt(rng,32,40) : nextInt(rng,14,20)
export const rollRelic = (rng,owned) => pick(rng,Object.keys(RELIC_DEFS).filter(id=>!owned.includes(id))) ?? null

export function addToDeck(run,defId) {
  run.deck.push({uid:run.nextUid++,defId,upgraded:false})
}
