import { sea as s, serif, sans } from './theme.js'
import { path, plaque, label, number, glow, box, wash } from './paint.js'
import { icon } from './symbols.js'
import { intentPreview } from './intents.js'

const colors = {attack:s.coral,block:s.foam,brittle:s.violet,soaked:'#7fddff',brine:s.muted,edge:s.gold,summon:s.leaf}
export function drawIntent(g,enemy,c,x,active) {
  const info=intentPreview(enemy,c)
  const accent=colors[info.icon]
  const width=info.parts.length>1?190:info.label.length>11?218:154
  const y=109
  if (active) glow(g,x,y,103,'#ff8e3455')
  plaque(g,x,y+3,width,64,s.ink,s.ink,14)
  plaque(g,x,y,width,64,wash(g,78,138,'#182d3d','#071725'),active?s.sun:accent,14,2)
  path(g,'M'+(x-9)+' 141h18l-9 9Z',accent)
  info.parts.forEach(([key,value],i)=>{
    const u=x+(info.parts.length>1 ? (i?53:-36) : 0)
    const wide=value.length>2
    const tone=colors[key]
    icon(g,key,u-(wide?34:value.length>1?21:17),98,i?13:17,tone)
    number(g,value,u+(i?14:19),100,i?23:30,tone,wide?66:46)
  })
  label(g,info.label,x,126,16,s.white,sans,width-22)
}

export function drawHealth(g,e,x,name,wide=false) {
  const w=wide?259:202,y=375
  label(g,name,x,344,21,s.white,serif,w+16,'center',6)
  box(g,x-w/2,y-12,w,24,8,'#341f2b',s.ink,5)
  if (e.hp) box(g,x-w/2+2,y-10,Math.max(3,(w-4)*e.hp/e.maxHp),20,6,wash(g,y-9,y+9,'#fb795b','#bf332e'))
  box(g,x-w/2,y-12,w,24,8,null,'#e49c78',1.5)
  number(g,e.hp+' / '+e.maxHp,x,y+2,19,s.white,w-44,4)
  if (e.block) {
    const u=x-w/2-2
    icon(g,'block',u,y,25,s.ink)
    icon(g,'block',u,y,21,s.foam,s.foam)
    number(g,e.block,u,y,20,s.ink)
  }
  const chips=Object.entries(e.statuses).filter(([,amount])=>amount)
  if (e.powers) for (const p of e.powers) chips.push([({barnacleHide:'block',springTide:'soaked',maelstromHeart:'heart'})[p.id],p.amount])
  const compact=chips.length>2
  const step=compact?49:102
  chips.slice(0,5).forEach(([id,n],i)=>{
    const u=x+(i-(Math.min(5,chips.length)-1)/2)*step,tone=colors[id] ?? s.coral
    box(g,u-step/2+2,395,step-4,27,8,s.night,tone)
    icon(g,id,u-step/2+16,408,10,tone)
    label(g,(compact?'':id.charAt(0).toUpperCase()+id.slice(1)+' ')+n,u+10,408,15,tone,sans,step-34)
  })
}
