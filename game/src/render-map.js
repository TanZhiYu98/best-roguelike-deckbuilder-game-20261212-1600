import { sea as s, serif, sans } from './theme.js'
import { box, path, disc, stroke, number, star, label, glow, wash, plaque, tau, button } from './paint.js'
import { compassRose, icon } from './symbols.js'
import { nodeAt, reachableNodes, roomNames } from './sea-chart.js'
import { createRng, nextFloat } from './rng.js'
import { mapNodePos, relicRect, backRect } from './layout.js'

const roomColor = {fight:'#ff977d',elite:'#f46860',shop:s.sun,shrine:s.violet,lighthouse:s.foam,boss:'#fe96b8'}

export function drawRouteStrip(g,r,v) {
  const start=535, gap=46
  stroke(g,start,32,start+8*gap,32,'#48636a',4)
  if (r.floor>0) stroke(g,start,32,start+gap*r.floor,32,s.gold,4)
  for(let i=0;i<9;i++) {
    const x=start+gap*i, visited=i<=r.floor
    const type=visited ? nodeAt(r.chart,r.visited[i]).type : i===8?'boss':i===7?'lighthouse':null
    const active=i===r.floor
    if (active) glow(g,x,32,42,'#ffb1348c')
    disc(g,x,32,active?20:16,active?s.gold:s.night,visited?s.gold:type?roomColor[type]:'#4b737e',2)
    if (type) icon(g,type,x,32,active?15:12,active?s.ink:visited?s.sun:roomColor[type])
    else number(g,i+1,x,33,14,s.muted)
    if (active) path(g,'M'+(x-6)+' 7h12l-6 6Z',s.sun)
  }
  label(g,'Map  '+Math.max(0,r.floor+1)+'/9',971,31,19,v.hover==='map'?s.gold:s.white,sans)
}

export function hud(g,r,v) {
  box(g,0,0,1280,64,0,wash(g,0,64,'#102e3b','#071924'))
  stroke(g,0,63,1280,63,s.brass,2)
  stroke(g,0,58,1280,58,'#b68a4d42')
  for (const x of [15,181,301,503,1044,1265]) star(g,x,63,4,s.sun)
  icon(g,'heart',46,32,17,s.coral)
  number(g,r.hp+'/'+r.maxHp,116,34,23,s.white,99)
  icon(g,'pearl',211,32,17)
  number(g,r.pearls,259,34,23,s.sun,62)
  for (const u of [181,301,503,1044]) stroke(g,u,15,u,49,'#9ab6b44a')
  r.relics.forEach((id,i)=>{
    const {x,y}=relicRect(i)
    disc(g,x,y,17,s.panel,v.hover==='relic'+i?s.white:s.brass,1.5)
    icon(g,id,x,y,13,s.gold)
  })
  drawRouteStrip(g,r,v)
  const lit = v.hover==='deck'
  icon(g,'deck',1094,31,18,lit?s.gold:s.foam)
  label(g,'Decklist  '+r.deck.length,1173,31,19,lit?s.gold:s.white,sans,113)
  box(g,1232,19,26,26,5,s.panel,s.water)
  label(g,'D',1245,32,15,s.muted)
}

function islands(g,seed) {
  const rng = createRng(seed)
  const rand = () => nextFloat(rng)
  box(g,0,0,1280,720,0,wash(g,50,720,'#092332','#154652','#10323d'))
  for(let i=0;i<27;i++) {
    const x=rand()*1070,y=rand()*720
    const radius = 12+rand()*56
    const offset = rand()*tau
    for(let j=4;j>=0;j--) {
      const d=[]
      for(let a=0;a<tau;a+=.16) {
        const r=radius*(1+.24*Math.sin(offset+a*3)+.13*Math.cos(5*a)+.1*Math.sin(a*8+offset))+j*11
        d.push((x+Math.cos(a)*r)+' '+(y+Math.sin(a)*r*.66))
      }
      path(g,'M'+d.join('L')+'Z',j===0?'#19505882':null,j===0?'#4d898a86':'#49959b34',1.3)
    }
  }
  for(let i=0;i<6;i++) stroke(g,0,78+i*118,1280,78+i*118,'#b1d3cc18')
  for(let i=0;i<10;i++) stroke(g,44+i*124,70,44+i*124,720,'#b1d3cc18')
  compassRose(g,91,519,73,'#dfa76676')
}

const legend = [
  ['fight','Draft a card'],
  ['elite','Win a trinket'],
  ['shrine','Carve or cut'],
  ['shop','Trade pearls'],
  ['lighthouse','Heal or upgrade'],
  ['boss','The Undertow']
]
export function drawSeaChart(g,r,v) {
  islands(g,r.seed)
  const options = reachableNodes(r.chart,r.position)
  const pos = n=>mapNodePos(n.row,n.col)
  const nodes = r.chart.rows.flat()
  const byId = Object.fromEntries(nodes.map(n=>[n.id,pos(n)]))
  for (const [a,b] of r.chart.edges) {
    const taken = r.visited.includes(a) && r.visited.includes(b)
    const near = a===r.position
    const from=byId[a],to=byId[b]
    const past = nodeAt(r.chart,b).row<=r.floor
    g.setLineDash(taken?[]:[7,7])
    if (taken) stroke(g,from.x,from.y,to.x,to.y,'#bb712c80',10)
    stroke(g,from.x,from.y,to.x,to.y,taken?s.gold:near?s.sun:past?'#6288896e':'#76acb3',taken?5:near?4:2.5)
    g.setLineDash([])
  }
  for (const n of nodes) {
    const {x,y}=pos(n), id=n.id
    const visited=r.visited.includes(id), active=options.includes(id)
    const boss=n.type==='boss', chosen=v.hover==='node'+id, current=id===r.position
    const color=roomColor[n.type]
    if (active || current || boss) {
      glow(g,x,y,boss?83:59,boss?'#de357583':'#ffc44278')
      disc(g,x,y,boss?37:31,null,boss?color:s.gold,2)
    }
    if (n.row<=r.floor && !visited) g.globalAlpha=.52
    disc(g,x,y,boss?31:active||current?26:22,visited||chosen?s.gold:s.night,visited||active?s.sun:color,active?3:2)
    icon(g,n.type,x,y,boss?27:18,visited||chosen?s.ink:color)
    g.globalAlpha=1
    if (boss) {
      label(g,'The Undertow',x+48,y-3,26,s.white,serif,235,'left',5)
      label(g,'Maelstrom',x-49,y-2,22,color,serif,150,'right',5)
    }
    if (active && !boss) {
      plaque(g,x-96,y,117,36,chosen?s.gold:s.night,s.gold)
      label(g,roomNames[n.type],x-96,y,17,chosen?s.ink:s.sun,sans,106)
    }
  }
  plaque(g,1087,380,332,581,'#071c28ed',s.brass,21)
  compassRose(g,1087,144,38,s.gold)
  label(g,'Sea chart',1087,208,40,s.white,serif)
  label(g,v.overlay?'Current voyage':'Choose your route',1087,249,20,s.gold)
  stroke(g,954,278,1220,278,'#875f36')
  legend.forEach(([type,hint],i)=>{
    const y=317+i*56
    icon(g,type,963,y,18,roomColor[type])
    label(g,roomNames[type],998,y-10,19,s.white,serif,198,'left')
    label(g,hint,998,y+12,15,s.muted,sans,210,'left')
  })
  label(g,'Voyage '+r.seed,1087,640,16,s.muted)
  hud(g,r,v)
  if (v.overlay) button(g,backRect,'Back',true,true)
}
