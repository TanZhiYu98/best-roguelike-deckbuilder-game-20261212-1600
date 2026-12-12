import { createRun, dispatch } from './run.js'
import { autoplayUntil, greedyPolicy } from './autoplay.js'

export const SHOT_NAMES = ['combat','map','reward','boss']

// Bookmarks are playable dispatch histories. No cards or stats are injected.
export function stageShot(name,seed) {
  const run=createRun(seed)
  const stop={
    combat:r=>r.previous==='barnacleKnight' && r.combat?.turn===2 && r.hp>=35 && r.hp<=65 && r.combat.enemies[1].hp>6,
    map:r=>r.screen==='map' && r.visited.length===3,
    reward:r=>r.screen==='reward' && r.floor>=2,
    boss:r=>r.floor===8 && r.combat?.turn===6
  }
  autoplayUntil(run,greedyPolicy,stop[name])
  if (run.combat && (name==='combat' || name==='boss')) {
    const c=run.combat
    const tryCard=(id,targetUid)=>{
      const uid=c.zones.hand.find(key=>c.cards[key].defId===id)
      return uid && dispatch(run,{type:'play',uid,targetUid}).ok
    }
    if (name==='combat' && c.zones.hand.length<6 && !tryCard('soundingLine')) tryCard('castTheNet')
    tryCard('gaffHook',c.enemies.at(-1).uid)
  }
  return run
}
