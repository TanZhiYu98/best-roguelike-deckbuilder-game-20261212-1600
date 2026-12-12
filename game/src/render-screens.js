import { sea as s, serif, sans, typeColors } from './theme.js'
import { label, number, star, box, stroke, button, disc, plaque, glow, wash } from './paint.js'
import { openRect, backRect, rewardCardRects, SKIP_RECT, shopCardRects, stockRect, roomRect, listRect } from './layout.js'
import { compassRose, icon } from './symbols.js'
import { seascape, lighthouse } from './seascape.js'
import { drawEnemy } from './sea-monsters.js'
import { lamplighter, lantern } from './lamplighter.js'
import { drawCard } from './render-card.js'
import { drawSeaChart, hud } from './render-map.js'
import { drawCombatScreen } from './render-combat.js'
import { definition, CARD_DEFS, cardRulesText, getCardDef } from './cards.js'
import { RELIC_DEFS } from './relics.js'
import { nodeAt } from './sea-chart.js'
import { intentPreview } from './intents.js'

function heading(g,title,y,size=42) {
  label(g,title,640,y,size,s.white,serif,755,'center',6)
  const span=Math.min(400,g.measureText(title).width/2+24)
  for(const side of [-1,1]) {
    const x=640+side*span
    star(g,x,y,8,s.sun)
    stroke(g,x+side*11,y,x+side*95,y,s.brass,2)
    star(g,x+side*100,y,3,s.gold)
  }
}

function title(g,r,v) {
  seascape(g)
  lamplighter(g,206,376,1.32)
  drawEnemy(g,'undertow',1029,362,1.05)
  box(g,0,0,1280,400,0,wash(g,0,275,'#03111ed9','#05132100'))
  compassRose(g,640,98,64,s.gold)
  heading(g,'Brinewake',200,98)
  label(g,'Voyage of the Lamplighter',640,286,29,s.sun,serif,520,'center',6)
  label(g,'Relight the archipelago. Face the Undertow.',640,409,26,s.white,serif)
  label(g,'Tide rises every turn. Ride it with Swell or spend it with Ebb.',640,455,19,s.foam)
  button(g,openRect,'Set sail',v.hover==='start',true)
  label(g,'Enter to begin    •    Voyage '+r.seed,640,637,17,s.muted)
  label(g,'1–0   Select card        ← →   Aim        Enter   Play        E   End turn        M   Map        D   Deck        F   Fullscreen',640,686,16,s.white)
}

function keywordLine(g,y) {
  label(g,'Sink leaves battle after play. Moored stays in hand. A Power lasts until the fight ends.',640,y,17,s.foam)
}

function reward(g,r,v) {
  const elite=nodeAt(r.chart,r.position).type==='elite'
  heading(g,elite?'Elite defeated':'Reef cleared',108,43)
  const trinket=r.reward.relic
  const x=trinket?337:488
  icon(g,'pearl',x-24,157,15)
  label(g,'+'+r.reward.pearls+' Pearls',x,157,21,s.sun,sans,153,'left')
  label(g,'Choose 1 of 3 cards',x+154,157,21,s.white,sans,244,'left')
  if (trinket) {
    icon(g,trinket,769,157,18,s.gold)
    label(g,RELIC_DEFS[trinket][0],800,157,21,s.gold,sans,210,'left')
  }
  rewardCardRects.forEach((p,i)=>{
    const chosen=v.hover==='pick'+i
    drawCard(g,CARD_DEFS[r.reward.cards[i]],{...p,y:p.y-(chosen?9:0)},null,+chosen)
  })
  const n=r.deck.length
  label(g,'Deck  '+n+' cards',640,565,22,s.sun,serif)
  label(g,'Chance to open with a specific card      5/'+n+'   →   5/'+(n+1),640,601,18,s.muted)
  button(g,SKIP_RECT,'Skip   S',v.hover==='skip')
  keywordLine(g,700)
}

function shop(g,r,v) {
  heading(g,'Salvage Hulk',114)
  const items=r.shop.stock
  shopCardRects.forEach(({x,w},i)=>{
    const item=items[i], active=v.hover==='buy'+i
    drawCard(g,CARD_DEFS[item.defId],{x,w,y:304},null,+active,item.sold)
    button(g,{x,y:472,w:184,h:43},item.sold?'Sold':item.price+' pearls',active,false,item.sold||r.pearls<item.price)
  })
  const item=items[5]
  if (item) {
    const [name,desc]=RELIC_DEFS[item.relic]
    icon(g,item.relic,110,544,16,s.gold)
    label(g,desc,328,544,16,s.muted,sans,390)
    button(g,stockRect(0),item.sold?'Sold':name+'  •  120 pearls',v.hover==='buy5',false,item.sold||r.pearls<120)
  }
  button(g,stockRect(1),r.shop.removed?'Removed':'Remove  •  60 pearls',v.hover==='remove',false,r.shop.removed||r.pearls<60)
  button(g,stockRect(2),'Leave',v.hover==='leave',true)
}

function sanctuary(g,r,v) {
  const rest=r.screen==='lighthouse'
  if (rest) lighthouse(g,640,285,1.05)
  else {
    glow(g,640,199,167,'#7f66e391')
    compassRose(g,640,192,93,s.violet)
    icon(g,'shrine',640,194,52,s.sun,s.panel)
  }
  heading(g,rest?'Lighthouse':'Driftwood Shrine',302)
  button(g,roomRect(0),rest?'Rest   •   Heal 21 HP':'Cut it loose   •   Remove a card for 6 HP',
    v.hover==='first',rest,!rest && r.hp<=6)
  button(g,roomRect(1),rest?'Upgrade a card':'Carve it   •   Random upgrade',
    v.hover==='second',!rest,!r.deck.some(copy=>!copy.upgraded))
  if (!rest) button(g,roomRect(2),'Row on',v.hover==='row')
  label(g,rest?'One last light before the Maelstrom.':'Choose a single offering.',640,657,21,s.muted,serif)
}

function results(g,r,v) {
  const win=r.screen==='victory'
  if (win) lantern(g,640,131,1.92)
  else icon(g,'anchor',640,135,51,s.coral)
  heading(g,win?'Voyage complete':'Lost at sea',241,66)
  label(g,win?'The beacons burn again.':'The archipelago awaits another light.',640,309,24,s.sun,serif)
  r.visited.forEach((id,i)=>{
    const x=640+(i-(r.visited.length-1)/2)*77
    const color=i<r.stats.cleared?s.gold:s.coral
    if (i) stroke(g,x-77,398,x,398,s.gold,3)
    disc(g,x,398,29,s.ink,color,2)
    icon(g,nodeAt(r.chart,id).type,x,398,19,color)
  })
  label(g,r.stats.cleared+'/9 rooms cleared      •      '+r.stats.turns+' turns      •      '+r.deck.length+' cards',640,466,22)
  button(g,openRect,'New voyage',v.hover==='start',true)
  label(g,'Voyage '+r.seed,640,647,18,s.muted)
}

export function collection(r,overlay) {
  if (['draw','discard','sunk'].includes(overlay)) {
    const list=r.combat.zones[overlay==='draw'?'deck':overlay].map(id=>r.combat.cards[id])
    if (overlay==='draw') list.sort((a,b)=>a.defId.localeCompare(b.defId))
    return list
  }
  return r.deck
}

export function drawCollection(g,r,v) {
  const titles={deck:'Voyage deck',draw:'Draw pile • unordered',discard:'Discard pile',sunk:'Sunk',upgrade:'Choose an upgrade',remove:'Remove a card',cut:'Cut it loose'}
  const list=collection(r,v.overlay), page=v.page
  box(g,0,0,1280,720,0,'#051624fa')
  heading(g,titles[v.overlay]+'  ·  '+list.length,62,36)
  if (!list.length) label(g,'This pile is empty.',640,320,24,s.muted,serif)
  list.slice(page*20,page*20+20).forEach((copy,i)=>{
    const p=listRect(i), current=definition(copy)
    const d=v.overlay==='upgrade'?getCardDef(copy.defId,true):current
    const blocked=copy.upgraded && v.overlay==='upgrade'
    const active=v.hover==='entry'+i
    if (blocked) g.globalAlpha=.42
    box(g,p.x-p.w/2,p.y-20,p.w,40,5,active?s.water:s.panel,active?s.gold:s.deep)
    number(g,d.cost??'–',p.x-273,p.y+1,19,s.gold)
    label(g,d.name,p.x-249,p.y,16,typeColors[d.type],serif,158,'left')
    label(g,cardRulesText(d),p.x-81,p.y,15,s.white,sans,366,'left')
    g.globalAlpha=1
  })
  if (list.length>20) {
    button(g,{...backRect,x:306},'Previous',v.hover==='prev',false,!page)
    button(g,{...backRect,x:974},'Next',v.hover==='next',false,(page+1)*20>=list.length)
  }
  keywordLine(g,600)
  label(g,'Swell counts Tide without spending it. Ebb spends it all. Edge adds damage to each hit.',640,627,17,s.muted)
  button(g,backRect,'Back',v.hover==='back')
}

function help(g,r,v) {
  let message
  const key=v.hover??''
  if (key.startsWith('relic')) {
    const [name,desc]=RELIC_DEFS[r.relics[+key.slice(5)]]
    message=name+'  •  '+desc
    if (key==='relic0' && r.combat) message='Light '+r.combat.light+'  •  '+desc
  }
  if (key==='tide') message='Gain 1 Tide each turn. Swell adds Tide to a card. Ebb spends it all.'
  if (key==='energy') message='Energy refills each turn. The amber coin shows a card’s cost.'
  if (key.startsWith('enemy') && r.combat) {
    const foe=r.combat.enemies.find(e=>e.uid===+key.slice(5))
    if (foe && !v.selected) {
      const {label,parts}=intentPreview(foe,r.combat)
      message=label+'  •  '+parts.map(([id,n])=>n+' '+id).join('  +  ')
    }
  }
  if (key==='hero') message='Edge adds damage per hit. Soaked takes 50% more. Brittle deals 25% less.'
  if (v.message && v.clock<v.expires) message=v.message
  if (message) {
    const y=key.startsWith('relic')?100:302
    plaque(g,640,y,Math.min(904,message.length*10+60),43,s.night,s.brass)
    label(g,message,640,y,17,s.white,sans,Math.min(875,message.length*10+40))
  }
}

export function paintGame(g,r,v) {
  if (v.overlay==='map' || r.screen==='map' && !v.overlay) drawSeaChart(g,r,v)
  else if (v.overlay) drawCollection(g,r,v)
  else if (r.screen==='combat') drawCombatScreen(g,r,v)
  else if (r.screen==='title') title(g,r,v)
  else {
    seascape(g,r.screen==='defeat')
    box(g,0,0,1280,720,0,'#041923be')
    if (['victory','defeat'].includes(r.screen)) results(g,r,v)
    else {
      hud(g,r,v)
      if (r.screen==='reward') reward(g,r,v)
      else if (r.screen==='shop') shop(g,r,v)
      else sanctuary(g,r,v)
    }
  }
  if (!v.overlay) help(g,r,v)
}
