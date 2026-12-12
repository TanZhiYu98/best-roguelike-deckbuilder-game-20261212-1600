import { createRun, hashRunState } from './run.js'
import { paintGame } from './render-screens.js'
import { bindInput } from './input.js'
import { definition, cardRulesText } from './cards.js'
import { aliveEnemies } from './combat.js'
import { intentPreview } from './intents.js'
import { stageShot, SHOT_NAMES } from './shots.js'
import { turnEffects } from './fx.js'

const canvas=document.getElementById('stage')
const g=canvas.getContext('2d',{alpha:false})
const query=new URLSearchParams(location.search)
let seed=query.get('seed')
if (seed==null) {
  try { seed=localStorage.getItem('brinewake.seed') } catch {}
}
const shot=query.get('shot')
const seeded=Number(seed??1)
const run=SHOT_NAMES.includes(shot)?stageShot(shot,seeded):createRun(seeded)
const view={
  selected:null,target:null,hover:null,overlay:null,page:0,clock:0,hoverStart:-200,
  busy:false,effects:[],frozen:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches
}
if (SHOT_NAMES.includes(shot)) {
  view.frozen=true
  view.clock=327
  if (run.combat && (shot==='combat' || shot==='boss')) {
    const c=run.combat
    const attack=shot==='boss'?'stormSurge':'undertowStrike'
    const hold=c.zones.hand.find(uid=>c.cards[uid].defId===attack)
    if (hold) {
      view.selected=hold
      view.target=aliveEnemies(c).at(-1).uid
      view.hover='card'+hold
    }
    view.effects=turnEffects(c,c.events,null,0,view.reduced)
  }
}

function render() {
  if (view.busy && view.clock>=view.until) {
    view.previous=null
    view.busy=false
  }
  g.save()
  paintGame(g,view.previous??run,view)
  g.restore()
}

function resize() {
  const factor=Math.max(1,canvas.clientWidth*devicePixelRatio/1280)
  canvas.width=Math.round(1280*factor)
  canvas.height=Math.round(720*factor)
  g.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0)
  render()
}
const controls=bindInput(canvas,run,view,render)
window.render_game_to_text=()=>{
  const r=view.previous??run,c=r.combat
  return JSON.stringify({
    screen:r.screen,overlay:view.overlay,seed:r.seed,hash:hashRunState(r),busy:view.busy,
    coordinates:'1280 by 720. Centers from upper left. Right and down positive.',
    hp:r.hp,pearls:r.pearls,relics:r.relics,deck:r.deck.length,room:r.floor+1,
    route:r.visited,chart:r.chart.rows[r.floor+1],reward:r.reward,shop:r.shop,
    hover:view.hover,selected:view.selected,target:view.target,
    controls:view.busy?[]:controls().map(({key,area})=>[key,area.x,area.y]),
    battle:c && {
      turn:c.turn,energy:c.energy,tide:c.tide,block:c.player.block,status:c.player.statuses,
      draw:c.zones.deck.length,discard:c.zones.discard.length,sunk:c.zones.sunk.length,
      hand:c.zones.hand.map(uid=>{
        const d=definition(c.cards[uid])
        return {uid,name:d.name,cost:d.cost,target:d.target,text:cardRulesText(d)}
      }),
      foes:aliveEnemies(c).map(e=>({uid:e.uid,name:e.name,hp:e.hp,block:e.block,status:e.statuses,intent:intentPreview(e,c)}))
    }
  })
}
window.advanceTime=ms=>{
  view.manual=true
  if (!view.frozen) view.clock+=Math.max(0,ms)
  render()
}
let lastFrame
function frame(now) {
  if (!view.frozen && !view.manual) {
    const previous=view.clock
    view.clock+=lastFrame==null?0:now-lastFrame
    if (view.busy || view.effects.some(fx=>previous<=fx.start+710) ||
        previous<=view.hoverStart+190 || previous<=view.expires) render()
  }
  lastFrame=now
  requestAnimationFrame(frame)
}
window.addEventListener('resize',resize)
resize()
if (view.frozen) window.__shotReady=true
requestAnimationFrame(frame)
