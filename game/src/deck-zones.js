import { shuffleInPlace } from './rng.js'

export class ZoneError extends Error {}

export function checkZones(c) {
  const seen = new Set()
  for (const [zone,cards] of Object.entries(c.zones)) {
    for (const uid of cards) {
      if (seen.has(uid) || c.cards[uid]?.uid !== uid || zone === 'limbo')
        throw new ZoneError('Invalid copy '+uid+' in '+zone)
      seen.add(uid)
    }
  }
  for (const copy of Object.values(c.cards)) {
    if (!seen.has(copy.uid)) throw new ZoneError('Missing copy '+copy.uid)
  }
  if (seen.size !== c.initialSize + c.created) throw new ZoneError('Unexpected pile total '+seen.size)
}

export function moveCard(c,uid,from,to) {
  const source = c.zones[from], i = source.indexOf(uid)
  if (i < 0) throw new ZoneError('No '+uid+' in '+from)
  source.splice(i,1)
  c.zones[to].push(uid)
}

export function addCard(c,defId,zone) {
  const uid = c.nextUid++
  c.cards[uid] = {uid,defId,upgraded:false}
  c.created++
  c.zones[zone].push(uid)
}

export function drawCards(c,count) {
  const z = c.zones
  for (let i=0; i<count; i++) {
    if (!z.deck.length) {
      if (!z.discard.length) return
      z.deck = shuffleInPlace(c.rng,z.discard)
      z.discard = []
    }
    const overflow = z.hand.length >= 10
    const uid = z.deck.at(-1)
    moveCard(c,uid,'deck',overflow ? 'discard' : 'hand')
    if (overflow) c.log.push('washed overboard')
    else c.events.push({kind:'draw',uid})
  }
}
