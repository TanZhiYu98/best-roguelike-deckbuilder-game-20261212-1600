import { withBrowser } from './chromium.mjs'
import { createRun, dispatch, hashRunState } from '../game/src/run.js'
import { greedyPolicy } from '../game/src/autoplay.js'
import { aliveEnemies } from '../game/src/combat.js'
import { writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'

await withBrowser(async ({send,open,resize,evaluate,jpeg})=>{
  const seed=Number(process.argv[2] || 3)
  const r=createRun(seed)
  const key=async key=>{
    await send('Input.dispatchKeyEvent',{type:'keyDown',key})
    await send('Input.dispatchKeyEvent',{type:'keyUp',key})
  }
  const read=async()=>JSON.parse(await evaluate('window.render_game_to_text()'))
  const advance=async()=>evaluate('window.advanceTime(2400)')
  const look=async name=>writeFileSync(join(tmpdir(),'brinewake-'+name+'.jpg'),await jpeg())
  let ratio=1,top=0
  const coords=async name=>{
    const state=await read()
    const item=state.controls.find(([key])=>key===name)
    if (!item) throw Error('Missing '+name+' in '+JSON.stringify(state))
    return {x:item[1]*ratio,y:item[2]*ratio+top}
  }
  const mouse=(type,p)=>send('Input.dispatchMouseEvent',{type,...p,button:'left',clickCount:1})
  async function click(name,destination) {
    const pos=await coords(name)
    await mouse('mouseMoved',pos)
    await mouse('mousePressed',pos)
    const last=typeof destination==='string'?await coords(destination):destination??pos
    if (destination) await mouse('mouseMoved',last)
    await mouse('mouseReleased',last)
  }
  const seen=new Set()
  await open('?seed='+seed)
  await advance()
  let count=0,dragged=0,guarded=0
  while (count<800) {
    const stage=r.floor===8 && r.combat?'undertow':r.screen
    if (!seen.has(stage)) {
      seen.add(stage)
      await look(stage)
      console.log('Visited',stage)
      if (stage==='map') {
        await resize(800,600,2)
        ratio=.625
        top=75
        await advance()
        await look('scaled')
      }
      if (stage==='combat') {
        await resize()
        ratio=1
        top=0
        await advance()
        for (const k of ['m','d']) {
          await key(k)
          assert.ok((await read()).overlay)
          await key('Escape')
        }
        for (const pile of ['draw','discard','sunk']) {
          await click(pile)
          assert.equal((await read()).overlay,pile)
          await click('back')
        }
      }
    }
    if (['victory','defeat'].includes(r.screen)) break
    const a=greedyPolicy(r)
    switch (a.type) {
      case 'start': await key('Enter'); break
      case 'travel': await click('node'+a.nodeId); break
      case 'play': {
        const c=r.combat
        if (count%3===0) {
          await click('card'+a.uid,a.targetUid?'enemy'+a.targetUid:{x:412,y:302})
          dragged++
        } else if (count%3===1) {
          await key(String((c.zones.hand.indexOf(a.uid)+1)%10))
          if (a.targetUid) for (const e of aliveEnemies(c)) {
            if (e.uid===a.targetUid) break
            await key('ArrowRight')
          }
          await key('Enter')
        } else {
          await click('card'+a.uid)
          await click(a.targetUid?'enemy'+a.targetUid:'card'+a.uid)
        }
        break
      }
      case 'endTurn':
        if (count%2) await click('end')
        else await key('e')
        if ((await read()).busy) {
          await key('1')
          await key('e')
          guarded++
        }
        break
      case 'pickCard': await key(String(1+a.index)); break
      case 'skipReward': await key('s'); break
      case 'buy': await click('buy'+a.slot); break
      case 'leave': await click('leave'); break
      case 'removeCard': await click('remove'); break
      case 'shrine': await click(({cut:'first',carve:'second',row:'row'})[a.choice]); break
      case 'rest': await click(a.choice==='heal'?'first':'second'); break
    }
    if (a.type!=='play' && a.uid) await click('entry'+r.deck.findIndex(copy=>copy.uid===a.uid))
    dispatch(r,a)
    await advance()
    const result=await read()
    assert.equal(result.hash,hashRunState(r),'At action '+count+' '+JSON.stringify(a)+' '+JSON.stringify(result))
    count++
  }
  assert.ok(['victory','defeat'].includes(r.screen))
  console.log({seed,count,dragged,guarded,result:r.screen,hash:hashRunState(r)})
  await click('start')
  const next=await read()
  assert.equal(next.seed,seed+1)
  assert.equal(next.screen,'map')
})
