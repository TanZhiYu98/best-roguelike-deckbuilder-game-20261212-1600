import { sea as s } from './theme.js'
import { number, local, path, stroke, glow, tau, star } from './paint.js'
import { enemyRects, PLAYER_RECT } from './layout.js'
import { aliveEnemies } from './combat.js'
import { definition } from './cards.js'
import { drawCard } from './render-card.js'

export function turnEffects(c,events,origin,clock,reduced) {
  const effects=[]
  const living=aliveEnemies(c)
  const slots=enemyRects(living.length)
  const slot=uid=>slots[living.findIndex(e=>e.uid===uid)] ?? PLAYER_RECT
  let sequence=-1
  for (const event of events) {
    if (event.kind==='intent') {
      sequence++
      effects.push({kind:'act',uid:event.sourceUid,start:clock+sequence*380})
    }
    const start=clock+Math.max(sequence,0)*380
    if (event.kind==='damage' || event.kind==='block') {
      const p=slot(event.targetUid), i=event.hit ?? 0
      const sign = event.targetUid===0 ? 1:-1
      effects.push({...event,start:start+(reduced?0:90+i*90),x:p.x+sign*(115-i*29),y:p.y-35-i*20})
    }
    if (event.kind==='cardPlayed' && !reduced && origin) {
      effects.push({kind:'flight',d:definition(c.cards[event.uid]),from:origin,to:slot(event.targetUid),start})
    }
  }
  return effects
}

export function motionFor(v,uid) {
  let offset=0, flash=false
  if (!v.reduced) for (const event of v.effects) {
    const t=v.clock-event.start
    if (t<0) continue
    if (event.kind==='act' && event.uid===uid && t<290) offset-=Math.sin(t/290*Math.PI)*27
    if (event.kind==='damage' && event.targetUid===uid && t<150) {
      flash=t<90
      offset+=Math.sin(t/21)*(event.raw>=15?6:2)
    }
  }
  return {offset,flash}
}

export function drawEffects(g,v) {
  for (const fx of v.effects) {
    const age=v.clock-fx.start
    if (age<0) continue
    if (fx.kind==='flight' && age<220) {
      const t=age/220
      g.globalAlpha=1-t
      drawCard(g,fx.d,{x:fx.from.x*(1-t)+fx.to.x*t,y:fx.from.y*(1-t)+fx.to.y*t-75*Math.sin(t*Math.PI),w:130*(1-t)+34,angle:.4*t})
      g.globalAlpha=1
    }
    if (age>=700 || !['damage','block'].includes(fx.kind)) continue
    const t=v.reduced?0:age/700, defend=fx.kind==='block' || !fx.amount
    local(g,fx.x,fx.y-40*t,1+.4*Math.max(0,1-t*3),()=>{
      g.globalAlpha=Math.min(1,(1-t)*4)
      const color=defend?s.foam:s.coral
      glow(g,0,0,48,defend?'#46eee966':'#ff4c2366')
      for (let i=0;i<7;i++) local(g,0,0,1,()=>stroke(g,0,31+t*23,0,39+t*39,color,3),tau*i/7)
      number(g,fx.amount ? (defend?'+':'−')+fx.amount : 'Guard',0,0,fx.amount?39:21,color,92,7)
    },-.14)
  }
}

export function aim(g,from,to) {
  const a=from.x,b=from.y-124,x=to.x-90,y=to.y+20
  // Approach through the water between foes, below their nameplates.
  const gap=x-74
  const curve='M'+a+' '+b+'C'+(a+(gap-a)*.45)+' '+(b-18)+' '+(gap-24)+' 438 '+gap+' 363Q'+(gap+23)+' '+(y+10)+' '+x+' '+y
  path(g,curve,null,'#241e17bd',8)
  path(g,curve,null,s.gold,4)
  g.setLineDash([3,14])
  path(g,curve,null,s.white,3)
  g.setLineDash([])
  local(g,x,y,1,()=>{
    glow(g,0,0,42,'#ffe3789d')
    path(g,'M15 0L-19 -13L-10 0L-19 13Z',s.gold,s.ink,3)
    star(g,0,0,5,s.white)
  },-.2)
}
