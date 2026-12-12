import { sea as s, frameColors, typeColors, sans, serif } from './theme.js'
import { box, stroke, disc, local, path, label, number, star, wash, glow, tau, plaque } from './paint.js'
import { icon } from './symbols.js'
import { lantern } from './lamplighter.js'
import { lighthouse } from './seascape.js'
import { cardRulesText } from './cards.js'

function breaker(g,x,y,k,light,body) {
  local(g,x,y,k,()=>{
    path(g,'M-135 32Q-80 23 -34 -13Q7 -51 36 -31Q51 -21 37 -9Q38 -20 26 -20C3 -18 4 31 130 16V71H-135Z',body,s.ink,2)
    path(g,'M-89 16Q-41 -5 -27 -23Q9 -52 34 -33L41 -33L38 -29Q51 -21 37 -8Q39 -22 27 -18L30 -13L19 -17L12 -9L10 -15L-7 -4L3 -20L-19 -7L-14 -18L-42 0L-35 -10Z',light)
    path(g,'M-85 31Q-42 18 -2 -5Q-23 19 -57 28L-21 20L-65 36ZM8 -8Q-12 17 42 30Q5 13 8 -8',light)
    for (let i=0;i<8;i++) disc(g,-44+i*13,-30+Math.sin(i*5)*13,1+i%3,light)
  })
}

function oar(g,x,y,angle) {
  local(g,x,y,1,()=>{
    path(g,'M-4 65V-8L-13 -16L-10 -61L0 -66L10 -61L13 -16L4 -8V65Z','#ad512b',s.ink,3)
    path(g,'M-8 -57L-1 -61V-12L-9 -19Z M0 64V-13L3 -7V64Z',s.sun)
    for (const v of [-32,-25,-18,4,10]) stroke(g,v>0?-4:-10,v,v>0?4:10,v-3,s.gold,3)
  },angle)
}

function illustration(g,d) {
  const {id,type} = d
  const attack=type==='attack', power=type==='power'
  const light=attack?'#ffcf80':power?'#e4c5ff':'#a5f7e7'
  const water=attack?'#88323a':power?'#604e99':'#217e89'
  box(g,-82,-48,164,96,0,wash(g,-44,39,s.ink,water,light))
  disc(g,0,2,34,null,light+'77')
  disc(g,0,2,30,light+'24',light+'77')
  for(let i=0;i<32;i++) local(g,0,2,1,()=>stroke(g,0,14,0,i%2?48:87,light+'50',i%2?1:2),tau*i/32)
  for(const side of [-1,1]) {
    g.save()
    g.scale(side,1)
    path(g,'M27 33L66 9L73 15L84 -3V47H-15Z',s.deep)
    path(g,'M33 37Q67 6 85 6L73 16L81 15L47 42Z',water)
    g.restore()
  }
  glow(g,0,-6,42,light+'77')
  switch(id) {
    case 'oarStrike': case 'sharpenedOar':
      path(g,'M-81 13L30 -23L-39 9L77 -17L-66 36L-15 9Z',light)
      if (id==='sharpenedOar') oar(g,-4,6,-.89)
      oar(g,1,4,.94)
      star(g,47,-22,10,s.white)
      break
    case 'brace': case 'mooredGuard': case 'barnacleHide': case 'breakwater':
      path(g,'M0 -40L35 -27L31 4Q24 27 0 39Q-28 24 -32 2L-35 -27Z',s.text,s.ink,4)
      path(g,'M0 -37L32 -24L27 4Q24 20 0 34Q-24 20 -27 4L-32 -24Z',s.panel,s.sun,3)
      path(g,'M0 -31L25 -20L20 3Q17 15 0 27Z',water)
      icon(g,id==='mooredGuard'?'anchor':id==='barnacleHide'?'elite':id==='breakwater'?'lighthouse':'brassCompass',0,-4,21,light)
      for (const u of [-23,23]) disc(g,u,-19,2,s.gold)
      break
    case 'gaffHook': case 'drowningPull': case 'soundingLine':
      local(g,0,-2,1,()=>{
        path(g,'M10 -40V13Q-9 54 -30 15L-36 -5L-12 8L-21 10Q-9 30 1 10L0 -40Z','#d3ece6',s.ink,3)
        disc(g,5,-29,10,s.ink,s.gold,5)
        path(g,'M-1 -27L9 -32M-1 -20L9 -25',null,s.brass,4)
      },.54)
      if (id==='soundingLine') icon(g,'anchor',24,13,15,light)
      if (id==='drowningPull') breaker(g,13,24,.55,s.white,water)
      break
    case 'harpoonVolley': case 'brineLash': case 'saltTheWound':
      for (let i=-1;i<=1;i++) {
        if (i && id!=='harpoonVolley') continue
        stroke(g,-44+i*26,44,24+i*26,-19,s.ink,9)
        stroke(g,-44+i*26,44,24+i*26,-19,s.gold,4)
        icon(g,'attack',19+i*26,-14,22,s.white)
      }
      if(id==='brineLash') icon(g,'brittle',-27,-14,16,s.foam)
      if(id==='saltTheWound') icon(g,'soaked',-27,-14,16,s.foam)
      break
    case 'castTheNet': case 'kelpWrap':
      for(let i=-4;i<=4;i++) {
        if (id==='castTheNet') {
          stroke(g,i*14-28,31,i*14+28,-30,s.sun,2)
          stroke(g,i*14+28,31,i*14-28,-30,s.sun,2)
        } else local(g,i*14,12,.6+Math.cos(i*2)*.23,()=>path(g,'M0 58Q-24 14 -6 -6Q4 -13 -7 -50Q22 -34 11 -8Q3 10 18 21Z',i%2?s.leaf:s.foam,s.ink,2))
      }
      break
    case 'lanternFlare': lantern(g,0,1,1.35); break
    case 'lighthouseBeam':
      path(g,'M-22 -22L88 -41V14Z',s.sun)
      lighthouse(g,-22,35,.405)
      break
    case 'maelstromHeart':
      icon(g,'boss',0,0,47,s.violet)
      icon(g,'heart',0,0,18,s.coral)
      break
    case 'bottledLightning': case 'brine': case 'bilgePump': case 'bailOut':
      icon(g,'brine',0,0,40,s.ink)
      icon(g,id==='bilgePump'?'anchor':id==='bailOut'?'block':'soaked',0,13,14,light)
      if (id==='bottledLightning') path(g,'M18 -40L-7 0H8L-17 40L-5 7H-20Z',s.gold,s.sun,2)
      break
    default:
      if (id==='springTide' || id==='highWater') disc(g,-26,-15,20,s.sun)
      if (id==='riptide' || id==='floodTheHold') breaker(g,29,-13,.7,light,s.deep)
      if (id==='stormSurge') path(g,'M-30 -46L-52 -15H-37L-54 16L-14 -24H-33L-16 -46Z',s.sun)
      breaker(g,id==='undertowStrike'?-8:0,8,1.02,s.white,water)
      if (id==='readTheSwell') star(g,-32,-20,9,s.sun)
  }
  for (const [a,b] of [[58,-19],[63,6],[-51,-27],[-59,10]]) star(g,a,b,3,s.white)
  path(g,'M-82 44L-82 31L-54 36L-36 32L-10 38L20 34L46 37L82 29V48Z',s.ink)
}

function ruleLines(g,words) {
  for (let size=17;size>=12;size--) {
    g.font='700 '+size+'px '+sans
    const lines = ['']
    for (const word of words.split(' ')) {
      const next = (lines.at(-1)+' '+word).trim()
      if (g.measureText(next).width>150) lines.push(word)
      else lines[lines.length-1]=next
    }
    if (lines.length<=3 || size===12) return {lines,size}
  }
}

export function drawCard(g,d,rect,ctx,focus=0,disabled=false) {
  const {x,y,w,angle=0} = rect
  const frame=frameColors[d.rarity], color=typeColors[d.type]
  local(g,x,y,w/172,()=>{
    if (focus) {
      g.shadowColor=s.gold
      g.shadowBlur=18*focus
    }
    box(g,-86,-106,172,222,12,inkBlack)
    box(g,-86,-111,172,222,12,s.ink,focus?s.sun:frame,focus?4:3)
    g.shadowBlur=0
    box(g,-81,-106,162,212,8,d.type==='status'?'#afc5b8':wash(g,20,108,'#fff6dd',s.paper,'#e1c797'))
    box(g,-81,-106,162,33,6,color)
    box(g,-81,-91,162,20,0,color)
    g.save()
    g.clip(box(g,-81,-73,162,88,0,s.panel))
    local(g,0,-29,1,()=>illustration(g,d))
    g.restore()
    label(g,d.name,16,-90,18,d.name.endsWith('+')?'#1a4934':s.ink,serif,119)
    plaque(g,0,17,138,25,s.panel,frame,9,1.6)
    label(g,d.type[0].toUpperCase()+d.type.slice(1),0,16,14,color,sans,85)
    for (const sign of [-1,1]) star(g,sign*51,17,4,frame)
    const text=cardRulesText(d,ctx)
    const split=text.replace(/\. (Draw|\+1 per Tide|Apply|Double)/g,'.\n$1').split('\n')
    let {lines,size}=ruleLines(g,text)
    if (split.length===2 && split.every(line=>line.length<=17)) {
      lines=split
      size=16
    }
    lines.forEach((text,i)=>{
      const tone = /Swell|Ebb/.test(text) ? '#4b3993' : /Soaked|Brittle|Edge/.test(text)?'#924124':s.text
      label(g,text,0,(ctx?65:59)+(i-(lines.length-1)/2)*(size+1),size,tone,sans,152)
    })
    if (!ctx) label(g,d.rarity,0,95,12,s.text,serif)
    else {
      for (const sign of [-1,1]) stroke(g,sign*15,98,sign*48,98,'#997d4e')
      star(g,0,98,5,'#8b6732')
    }
    for (const sign of [-1,1]) path(g,'M'+(sign*77)+' 85v15h'+(-sign*16)+'l'+(sign*10)+' -5Z','#ac884e')
    if (disabled) box(g,-81,-106,162,212,8,'#1023324d')
    disc(g,-72,-97,23,s.ink,focus?s.white:frame,2)
    disc(g,-72,-97,19,disabled?s.muted:wash(g,-115,-77,s.sun,s.gold,'#e18b30'),s.white,1)
    number(g,d.cost ?? '–',-72,-96,26,s.ink)
  },angle)
}

const inkBlack = '#020916c9'
