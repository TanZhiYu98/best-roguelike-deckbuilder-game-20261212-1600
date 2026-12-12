import { sea as s, serif } from './theme.js'
import { local, glow, star, path, box, disc, oval, label, number, plaque, wash, button } from './paint.js'
import { icon } from './symbols.js'
import { seascape } from './seascape.js'
import { lamplighter } from './lamplighter.js'
import { drawEnemy } from './sea-monsters.js'
import { drawCard } from './render-card.js'
import { drawIntent, drawHealth } from './render-intent.js'
import { hud } from './render-map.js'
import { aliveEnemies } from './combat.js'
import { definition } from './cards.js'
import { handCardRects, enemyRects, PLAYER_RECT, END_TURN_RECT, DECK_PILE_RECT, DISCARD_PILE_RECT, ENERGY_ORB, TIDE_GAUGE } from './layout.js'
import { aim, drawEffects, motionFor } from './fx.js'

function energy(g,c) {
  const {x,y}=ENERGY_ORB
  local(g,x,y,1,()=>{
    const lit=c.energy>0
    if (lit) glow(g,0,0,93,'#ffa12288')
    oval(g,0,-42,14,21,null,s.gold,4)
    path(g,'M-32 -41L-15 -53H15L32 -41L52 -24L46 28L29 44H-29L-46 28L-52 -24Z',s.panel,s.brass,4)
    disc(g,0,0,48,s.ink,lit?s.gold:s.muted,3)
    disc(g,0,0,42,lit?wash(g,-40,41,'#ffef9b','#ffbc3e','#e27520'):s.muted,s.sun,2)
    number(g,c.energy+'/'+c.maxEnergy,0,-2,32,s.ink,78)
    plaque(g,0,35,111,29,s.ink,lit?s.gold:s.muted,8)
    label(g,'Energy',0,34,17,s.sun)
    for(const side of [-1,1]) star(g,side*50,-5,7,s.sun)
    star(g,0,-29,7,s.white)
  })
  const p=TIDE_GAUGE
  label(g,'Tide '+c.tide+'/5',p.x,p.y-17,20,s.violet,serif)
  for(let i=0;i<5;i++) {
    const u=p.x+(i-2)*26
    if (i<c.tide) glow(g,u,p.y+10,24,'#9171ff99')
    icon(g,'soaked',u,p.y+10,13,i<c.tide?s.violet:'#345064')
  }
}

function pile(g,p,word,n,active) {
  const x=p.x-51,y=p.y
  for (let i=2;i>=0;i--) local(g,x-i*3,y-i*3,1,()=>{
    box(g,-18,-24,36,48,4,s.deep,s.ink,4)
    box(g,-17,-23,34,46,4,null,active?s.white:s.brass,2)
    if (i===0) {
      box(g,-14,-20,28,40,3,null,s.water)
      icon(g,word==='Deck'?'brassCompass':'anchor',0,0,12,s.sun)
    }
  },word==='Deck'?-.12:.12)
  label(g,word,p.x+17,y-15,18,active?s.gold:s.white)
  number(g,n,p.x+17,y+12,26,s.sun)
}

function drawHand(g,c,v,enemies,slots) {
  const ids=c.zones.hand, rects=handCardRects(ids.length)
  const selected=ids.indexOf(v.selected)
  const index=selected>=0?selected:ids.findIndex(uid=>v.hover==='card'+uid)
  const target=enemies.findIndex(e=>e.uid===v.target)
  const context={player:c.player,tide:c.tide,target:enemies[target]}
  const cardAt=(i,lift)=>{
    const rect=rects[i], copy=c.cards[ids[i]], d=definition(copy)
    const p={...rect,y:rect.y-lift*30,w:rect.w*(1+.105*lift),angle:rect.angle*(1-lift)}
    drawCard(g,d,p,d.target==='enemy'?context:{...context,target:null},lift,d.cost===null||c.energy<d.cost)
    return p
  }
  ids.forEach((uid,i)=>{ if (i!==index) cardAt(i,0) })
  if (index>=0) {
    const t=v.reduced||selected>=0?1:1-(1-Math.min(1,(v.clock-v.hoverStart)/180))**3
    const raised=cardAt(index,t)
    if (target>=0 && selected>=0) aim(g,raised,slots[target])
  }
}

export function drawCombatScreen(g,r,v) {
  const c=r.combat, boss=r.floor===8
  const enemies=aliveEnemies(c), slots=enemyRects(enemies.length)
  seascape(g,boss)
  hud(g,r,v)
  plaque(g,125,103,199,44,s.panel,s.brass)
  label(g,v.busy?'Enemy turn':'Turn '+c.turn,125,102,21,s.sun,serif)
  const px=PLAYER_RECT.x
  const hero=motionFor(v,0)
  if (hero.flash) g.filter='brightness(1.8)'
  lamplighter(g,px+hero.offset,317,.96)
  g.filter='none'
  drawHealth(g,c.player,px,'Lamplighter')
  enemies.forEach((e,i)=>{
    const {x}=slots[i]
    const active=e.uid===v.target || v.hover==='enemy'+e.uid
    const fx=motionFor(v,e.uid)
    if (active) {
      glow(g,x,256,144,'#ffac3559')
      oval(g,x,315,124,14,null,s.gold,3)
    }
    if (fx.flash) g.filter='brightness(2)'
    let scale=e.defId.startsWith('brineImp')?.91:e.defId==='kelpTendril'?.76:1
    if (enemies.length===3) scale*=.84
    if (boss) scale=.94
    drawEnemy(g,e.defId,x+fx.offset,316,scale)
    g.filter='none'
    drawIntent(g,e,c,x,active || fx.offset<0)
    drawHealth(g,e,x,e.name,boss)
  })
  energy(g,c)
  pile(g,DECK_PILE_RECT,'Deck',c.zones.deck.length,v.hover==='draw')
  pile(g,DISCARD_PILE_RECT,'Discard',c.zones.discard.length,v.hover==='discard')
  icon(g,'anchor',1135,603,15,s.muted)
  label(g,'Sunk '+c.zones.sunk.length,1204,604,18,v.hover==='sunk'?s.gold:s.muted)
  button(g,END_TURN_RECT,v.busy?'Resolving':'',v.hover==='end',true,v.busy)
  if (!v.busy) {
    label(g,'End turn',1169,518,22,s.ink,serif,94)
    box(g,1223,505,26,28,5,s.panel)
    number(g,'E',1236,520,17,s.sun)
  }
  drawHand(g,c,v,enemies,slots)
  drawEffects(g,v)
}
