import { rollCardReward, rollRelic, addToDeck } from './rewards.js'
import { upgradeCard } from './cards.js'
import { pick } from './rng.js'

export function createShop(rng,owned) {
  const stock = rollCardReward(rng,'shop').map((defId,i) => ({defId,price:[45,45,45,70,110][i]}))
  const relic = rollRelic(rng,owned)
  if (relic) stock.push({relic,price:120})
  return {stock,removed:false}
}

export function buyShopItem(r,slot) {
  const item = r.shop.stock[slot]
  if (!Number.isInteger(slot) || !item || item.sold || item.price > r.pearls) return false
  r.pearls -= item.price
  item.sold = true
  if (item.relic) r.relics.push(item.relic)
  else addToDeck(r,item.defId)
  return true
}

function remove(r,uid) {
  const index = r.deck.findIndex(c=>c.uid===uid)
  if (index<0 || r.deck.length===1) return false
  r.deck.splice(index,1)
  return true
}

export function removeCardForPearls(r,uid) {
  if (r.shop.removed || r.pearls<60 || !remove(r,uid)) return false
  r.pearls -= 60
  r.shop.removed = true
  return true
}

export function lighthouseHeal(r) {
  r.hp = Math.min(r.maxHp,r.hp+Math.round(.3*r.maxHp))
  return true
}

export const lighthouseUpgrade = (r,uid) => upgradeCard(r.deck.find(c=>c.uid===uid))

export function shrineChoice(r,choice,uid) {
  if (choice === 'carve') return upgradeCard(pick(r.rngs.event,r.deck.filter(c=>!c.upgraded)))
  if (choice === 'cut' && r.hp>6 && remove(r,uid)) {
    r.hp -= 6
    return true
  }
  return choice === 'row'
}
