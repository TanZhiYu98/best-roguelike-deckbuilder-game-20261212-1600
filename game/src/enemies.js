import { nextInt } from './rng.js'

const move = (label,dmg,extra={}) => ({label,dmg,hits:1,...extra})
const creature = (name,min,max,...cycle) => ({name,hp:[min,max],cycle})

export const ENEMY_DEFS = {
  reefCrab: creature('Reef Crab',34,38,move('Pinch',9),move('Shell Up',7,{block:5})),
  brineImpA: creature('Brine Imp',18,22,move('Spit',7),move('Sting',5,{brittle:1})),
  brineImpB: creature('Brine Imp',18,22,move('Claw',6),move('Huddle',0,{block:5})),
  gullSwarm: creature('Gull Swarm',30,34,move('Peck',4,{hits:3}),move('Flock',0,{edge:1})),
  chorister: creature('Drowned Chorister',49,53,move('Dirge',2,{brine:2,zone:'discard'}),move('Toll',13),move('Wail',7,{hits:2})),
  tideEel: creature('Tide-Eel',44,46,move('Coil',0,{block:6,edge:3}),move('Lunge',15)),
  barnacleKnight: creature('Barnacle Knight',44,46,move('Brace',0,{block:8}),move('Mace',11),move('Mace',11)),
  kelpHag: creature('Kelp Hag',78,81,move('Sprout',0,{summon:'kelpTendril'}),move('Drench',8,{soaked:2}),move('Strangle',14)),
  kelpTendril: creature('Kelp Tendril',10,10,move('Lash',4)),
  lanternShark: creature('Lantern Shark',78,80,move('Snap',6,{hits:3}),move('Glow',0,{edge:2}),move('Bite',19)),
  undertow: creature('The Undertow',160,160,move('Whirl',6,{hits:2,brine:2,zone:'deck'}),move('Crushing Fathom',22),move('Recede',0,{edge:2,block:12}))
}

export const ENCOUNTERS = {
  early:[['reefCrab'],['brineImpA','brineImpB'],['gullSwarm']],
  late:[['chorister'],['tideEel'],['barnacleKnight','brineImpA']],
  elite:[['kelpHag'],['lanternShark']],
  boss:[['undertow']]
}

export function spawnEnemy(rng,defId,uid) {
  const def = ENEMY_DEFS[defId], hp = nextInt(rng,...def.hp)
  return {defId,uid,name:def.name,hp,maxHp:hp,block:0,statuses:{},cycleIndex:0,rage:false}
}
