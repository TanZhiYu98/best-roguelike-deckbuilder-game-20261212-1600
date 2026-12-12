import { legalActions, dispatch } from './run.js'
import { definition } from './cards.js'
import { aliveEnemies } from './combat.js'
import { collection } from './render-screens.js'
import { turnEffects } from './fx.js'
import { inside, enemyRects, handCardRects, mapNodePos, openRect, backRect, stockRect, roomRect,
  rewardCardRects, shopCardRects, listRect, relicRect, END_TURN_RECT, SKIP_RECT, ROUTE_STRIP_RECT,
  BOOK_RECT, PLAYER_RECT, DECK_PILE_RECT, DISCARD_PILE_RECT, SUNK_RECT, ENERGY_ORB, TIDE_GAUGE } from './layout.js'
import { nodeAt } from './sea-chart.js'

export function bindInput(canvas,r,v,render) {
  let pointer=null
  const status=document.getElementById('status')
  function hint(text) {
    v.message=text
    v.expires=v.clock+1600
    status.textContent=text
  }
  function highlight(key) {
    if (key!==v.hover) v.hoverStart=v.clock
    v.hover=key
    if (v.target!=null && key?.startsWith('enemy')) v.target=Number(key.slice(5))
  }
  function clear() {
    v.selected=v.target=v.overlay=pointer=null
    v.page=0
    v.message=''
    highlight(null)
  }
  function overlay(name) {
    const close=v.overlay===name
    clear()
    v.overlay=close?null:name
  }
  function act(a) {
    if (v.busy) return
    const old=r.combat?structuredClone(r):null
    const result=dispatch(r,a)
    if (!result.ok) { hint(result.reason); return }
    clear()
    v.effects=[]
    if (old) {
      const c=old.combat
      const origin=handCardRects(c.zones.hand.length)[c.zones.hand.indexOf(a.uid)]
      v.effects=turnEffects(c,result.events,origin,v.clock,v.reduced)
      if (a.type==='endTurn' || !r.combat) {
        v.busy=true
        v.previous=old
        v.until=v.clock+(v.reduced?120:a.type==='endTurn'?aliveEnemies(c).length*380+150:550)
      }
    }
    if (a.type==='newVoyage') {
      try { localStorage.setItem('brinewake.seed',String(r.seed)) } catch {}
    }
    status.textContent=r.screen+', '+r.hp+' health'+(r.combat?', turn '+r.combat.turn+', '+r.combat.energy+' energy. '+r.combat.zones.hand.map(id=>definition(r.combat.cards[id]).name).join(', '):'')
  }
  function select(uid) {
    const c=r.combat
    if (!c?.zones.hand.includes(uid)) return
    const d=definition(c.cards[uid])
    if (d.cost===null || d.cost>c.energy) {
      hint(d.cost===null?'Brine is unplayable':'Not enough energy')
      return
    }
    v.selected=uid
    v.message=''
    v.target=d.target==='enemy'?aliveEnemies(c)[0].uid:null
    highlight('card'+uid)
    status.textContent=d.name+(v.target?' • Choose a target':' • Play with Enter')
  }
  function play() {
    if (v.selected) act({type:'play',uid:v.selected,targetUid:v.target})
  }
  function controls() {
    const list=[]
    const add=(key,area,activate,focus=true)=>list.push({key,area,activate,focus})
    const action=(key,area,a)=>add(key,area,()=>act(a))
    if (v.overlay) {
      if (v.overlay!=='map') {
        const all=collection(r,v.overlay)
        all.slice(v.page*20,v.page*20+20).forEach(({uid,upgraded},i)=>{
          const key='entry'+i,p=listRect(i)
          if (v.overlay==='upgrade' && !upgraded) action(key,p,{type:'rest',choice:'upgrade',uid})
          if (v.overlay==='cut') action(key,p,{type:'shrine',choice:'cut',uid})
          if (v.overlay==='remove') action(key,p,{type:'removeCard',uid})
        })
        if (v.page) add('prev',{...backRect,x:306},()=>{v.page--; highlight(null)})
        if ((1+v.page)*20<all.length) add('next',{...backRect,x:974},()=>{v.page++; highlight(null)})
      }
      add('back',backRect,clear)
      return list
    }
    const choices=legalActions(r)
    switch (r.screen) {
      case 'title': case 'victory': case 'defeat':
        action('start',openRect,choices[0])
        return list
      case 'map':
        choices.forEach(a=>{
          const n=nodeAt(r.chart,a.nodeId)
          const p=mapNodePos(n.row,n.col)
          if(n.row!==8) { p.x-=62; p.w=184 }
          action('node'+a.nodeId,p,a)
        })
        break
      case 'reward':
        rewardCardRects.forEach((p,i)=>action('pick'+i,p,choices[i]))
        action('skip',SKIP_RECT,{type:'skipReward'})
        break
      case 'shop':
        for (const a of choices) if (a.type==='buy') action('buy'+a.slot,shopCardRects[a.slot]??stockRect(0),a)
        if (choices.some(a=>a.type==='removeCard')) add('remove',stockRect(1),()=>overlay('remove'))
        action('leave',stockRect(2),{type:'leave'})
        break
      case 'shrine':
        if (choices.some(a=>a.choice==='cut')) add('first',roomRect(0),()=>overlay('cut'))
        if (choices.some(a=>a.choice==='carve')) action('second',roomRect(1),{type:'shrine',choice:'carve'})
        action('row',roomRect(2),{type:'shrine',choice:'row'})
        break
      case 'lighthouse':
        action('first',roomRect(0),{type:'rest',choice:'heal'})
        if (choices.length>1) add('second',roomRect(1),()=>overlay('upgrade'))
        break
      case 'combat': {
        const hand=r.combat.zones.hand
        const foes=aliveEnemies(r.combat)
        handCardRects(hand.length).forEach((p,i)=>{
          const uid=hand[i],key='card'+uid
          if (v.hover===key || v.selected===uid) { p.y-=22; p.h+=44 }
          if (hand.length>5 && i<hand.length-1) {
            p.w=731/(hand.length-1)
            p.x-=(172-p.w)/2
          }
          add(key,p,()=>{ if (v.selected===uid && !v.target) play(); else select(uid) })
        })
        enemyRects(foes.length).forEach((p,i)=>add('enemy'+foes[i].uid,p,()=>{
          if (v.target) { v.target=foes[i].uid; play() }
          else hint('Select an attack first')
        },false))
        action('end',END_TURN_RECT,{type:'endTurn'})
        add('draw',DECK_PILE_RECT,()=>overlay('draw'))
        add('discard',DISCARD_PILE_RECT,()=>overlay('discard'))
        add('sunk',SUNK_RECT,()=>overlay('sunk'))
        for (const [id,p] of [['energy',ENERGY_ORB],['tide',TIDE_GAUGE],['hero',PLAYER_RECT]]) add(id,p,()=>highlight(id),false)
        break
      }
    }
    if (r.screen!=='map') add('map',ROUTE_STRIP_RECT,()=>overlay('map'))
    add('deck',BOOK_RECT,()=>overlay('deck'))
    r.relics.forEach((_,i)=>add('relic'+i,relicRect(i),()=>highlight('relic'+i),false))
    return list
  }
  function hitTest(e) {
    const b=canvas.getBoundingClientRect()
    const x=(e.clientX-b.left)*1280/b.width, y=(e.clientY-b.top)*720/b.height
    return {x,y,hit:controls().find(item=>inside(item.area,x,y))}
  }
  function interact() {
    if (v.busy) return false
    v.frozen=false
    return true
  }
  canvas.addEventListener('contextmenu',e=>{e.preventDefault(); if (interact()) { clear(); render() }})
  canvas.addEventListener('pointerleave',()=>{
    if (!v.busy && !v.frozen && !pointer) { highlight(null); render() }
  })
  canvas.addEventListener('pointermove',e=>{
    if (v.busy || v.frozen && !pointer) return
    const {hit}=hitTest(e)
    highlight(hit?.key)
    canvas.style.cursor=hit?'pointer':'default'
    render()
  })
  canvas.addEventListener('pointerdown',e=>{
    if (e.button!==0 || !interact()) return
    canvas.setPointerCapture(e.pointerId)
    pointer=hitTest(e)
    const key=pointer.hit?.key
    highlight(key)
    if (key?.startsWith('card')) {
      const uid=Number(key.slice(4))
      pointer.again=v.selected===uid
      select(uid)
    }
    render()
  })
  canvas.addEventListener('pointercancel',clear)
  canvas.addEventListener('pointerup',e=>{
    if (!pointer || v.busy) return
    const {hit,y}=hitTest(e)
    const start=pointer
    pointer=null
    const key=start.hit?.key
    if (key?.startsWith('card')) {
      if (v.selected===Number(key.slice(4))) {
        if (v.target && hit?.key.startsWith('enemy')) hit.activate()
        else if (!v.target && (start.again && hit?.key===key || y<462 && start.y-y>24)) play()
      }
    } else if (hit && key===hit.key) hit.activate()
    else if (!hit && !v.overlay) clear()
    render()
  })
  window.addEventListener('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || !interact()) return
    const k=e.key.toLowerCase()
    const arrows=['arrowleft','arrowright','arrowdown','arrowup','tab']
    const go=k==='enter'||k===' '
    const menu=controls().filter(it=>it.focus)
    const step=k==='arrowleft'||k==='arrowup'||e.shiftKey?-1:1
    const i=menu.findIndex(item=>item.key===v.hover)
    if (k==='escape') clear()
    else if (k==='f') {
      if (document.fullscreenElement) document.exitFullscreen()
      else document.documentElement.requestFullscreen().catch(()=>hint('Fullscreen unavailable'))
    } else if (k==='d' && (menu.some(a=>a.key==='deck') || v.overlay==='deck')) overlay('deck')
    else if (k==='m' && (menu.some(a=>a.key==='map') || v.overlay==='map')) overlay('map')
    else if (r.combat && !v.overlay && k==='e') act({type:'endTurn'})
    else if (r.combat && !v.overlay && /^[0-9]$/.test(k)) select(r.combat.zones.hand[(Number(k)+9)%10])
    else if (!v.overlay && r.screen==='reward' && '123s'.includes(k)) menu['123s'.indexOf(k)].activate()
    else if (go && v.selected) play()
    else if (go) menu[Math.max(0,i)]?.activate()
    else if (arrows.includes(k)) {
      if (v.target) {
        const foes=aliveEnemies(r.combat)
        const j=foes.findIndex(foe=>foe.uid===v.target)
        v.target=foes[(j+step+foes.length)%foes.length].uid
      } else {
        v.selected=null
        const j=i<0?(step>0?0:menu.length-1):(i+step+menu.length)%menu.length
        highlight(menu[j].key)
      }
    } else return
    e.preventDefault()
    render()
  })
  return controls
}
