import { nextInt } from './rng.js'

const move = (label,dmg,extra={}) => ({label,dmg,hits:1,...extra})
const creature = (name,min,max,...cycle) => ({name,hp:[min,max],cycle})

export const ENEMY_DEFS = {
  reefCrab: creature('Reef Crab',34,38,move('Pinch',9),move('Shell Up',5,{block:5})),
  brineImpA: creature('Brine Imp',18,22,move('Spit',5),move('Sting',3,{brittle:1})),
  brineImpB: creature('Brine Imp',18,22,move('Claw',6),move('Huddle',0,{block:5})),
  gullSwarm: creature('Gull Swarm',28,32,move('Peck',3,{hits:3}),move('Flock',0,{edge:2})),
  chorister: creature('Drowned Chorister',54,58,move('Dirge',0,{brine:2,zone:'discard'}),move('Toll',11),move('Wail',6,{hits:2})),
  tideEel: creature('Tide-Eel',48,52,move('Coil',0,{block:10,edge:3}),move('Lunge',12)),
  barnacleKnight: creature('Barnacle Knight',44,48,move('Brace',0,{block:12}),move('Mace',10),move('Mace',10)),
  kelpHag: creature('Kelp Hag',86,90,move('Sprout',0,{summon:'kelpTendril'}),move('Drench',8,{soaked:2}),move('Strangle',16)),
  kelpTendril: creature('Kelp Tendril',12,12,move('Lash',4)),
  lanternShark: creature('Lantern Shark',78,82,move('Snap',6,{hits:3}),move('Glow',0,{edge:4}),move('Bite',20)),
  undertow: creature('The Undertow',160,160,move('Whirl',6,{hits:2,brine:2,zone:'deck'}),move('Crushing Fathom',22),move('Recede',0,{edge:3,block:15}))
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
