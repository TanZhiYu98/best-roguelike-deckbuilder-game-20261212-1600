import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createRun } from '../game/src/run.js'
import { createRng, deriveSeed } from '../game/src/rng.js'
import { createCombat, playCard, endPlayerTurn } from '../game/src/combat.js'
import { CARD_DEFS } from '../game/src/cards.js'
import { ENCOUNTERS } from '../game/src/enemies.js'
import { addToDeck, rollCardReward } from '../game/src/rewards.js'
import { greedyPolicy, randomLegalPolicy, autoplayUntil } from '../game/src/autoplay.js'

const arg = key => process.argv.includes(key) ? process.argv[process.argv.indexOf(key)+1] : null
const only = arg('--probe')
const want = (...ids) => !only || ids.includes(only)
const sample = (size,fn) => Array.from({length:Number(arg('--seeds')) || size},(_,i)=>fn(i+1))
const sum = values => values.reduce((a,n)=>a+n,0)
const mean = values => sum(values)/values.length
const percent = n => Math.round(n*10000)/100
const fmt = values => values.map(n=>n.toFixed(2)).join(' / ')
const between = (n,a,b) => n>=a && n<=b
function report(id,label,values,target,pass) {
  console.log(id+' '+label+' '+fmt(values)+' (target '+target+') '+(pass?'PASS':'MISS'))
  if (!pass) process.exitCode = 1
}

function encounter(seed,ids,cards=0,opening=false,aggressive=false) {
  const r = createRun(seed)
  for (let i=0; i<cards; i++) {
    const offers = rollCardReward(r.rngs.reward,'fight')
    offers.sort((a,b)=>CARD_DEFS[b].aiScore-CARD_DEFS[a].aiScore)
    addToDeck(r,offers[0])
  }
  r.screen = 'combat'
  const c = r.combat = createCombat(r,ids,deriveSeed(seed,'combat:0'))
  if (aggressive) c.enemies[0].hp = c.enemies[0].maxHp = 999
  let incoming=0, damage=0, phases=0
  while (!c.outcome && c.turn<200) {
    const a = greedyPolicy(r,{aggressive})
    if (a.type==='endTurn') {
      if (opening) break
      phases++
      endPlayerTurn(c)
      for (const event of c.events) if (event.kind==='damage') incoming += event.raw
    } else {
      playCard(c,a.uid,a.targetUid)
      for (const event of c.events) if (event.kind==='damage') damage += event.amount
    }
  }
  return {damage,block:c.player.block,incoming,phases,turns:c.turn,loss:r.maxHp-c.player.hp,win:c.outcome==='won'}
}

if (want('P1')) {
  const output = sample(1000,s=>encounter(s,['reefCrab'],0,true))
  const attack = mean(sample(1000,s=>encounter(s,['reefCrab'],0,true,true).damage))
  const dmg = mean(output.map(f=>f.damage)), block = mean(output.map(f=>f.block))
  report('P1','opening attack / greedy damage / block',[attack,dmg,block],'13–16 / 8–13 / 3–8',
    between(attack,13,16)&&between(dmg,8,13)&&between(block,3,8))
}
if (want('P2')) {
  const fights = ENCOUNTERS.early.flatMap(ids=>{
    const group = sample(1000,s=>encounter(s,ids))
    console.log('  '+ids.join('+')+' mean turns / HP lost '+fmt([mean(group.map(f=>f.turns)),mean(group.map(f=>f.loss))]))
    return group
  })
  const turns = mean(fights.map(f=>f.turns)), losses = fights.map(f=>f.loss).sort((a,b)=>a-b)
  const loss = mean(losses), p90 = losses[Math.ceil(losses.length*.9)-1], wins = percent(mean(fights.map(f=>+f.win)))
  report('P2','first fight turns / loss / p90 / win %',[turns,loss,p90,wins],'3.5–5 / 5–14 / ≤20 / ≥99',
    between(turns,3.5,5)&&between(loss,5,14)&&p90<=20&&wins>=99)
}
if (want('P3')) {
  for (const [tier,n,min,max] of [['early',0,6,10],['late',3,9,13],['elite',5,11,16],['boss',6,12,18]]) {
    const groups = ENCOUNTERS[tier]
    const fights = sample(500,s=>encounter(s,groups[(s-1)%groups.length],n))
    const raw = sum(fights.map(f=>f.incoming))/sum(fights.map(f=>f.phases))
    const turns = mean(fights.map(f=>f.turns)), loss = mean(fights.map(f=>f.loss))
    report('P3',tier+' raw / turns / loss',[raw,turns,loss],min+'–'+max+(tier==='boss'?' / 6–10':tier==='elite'?' / any / 15–30':''),
      between(raw,min,max)&&(tier!=='boss'||between(turns,6,10))&&(tier!=='elite'||between(loss,15,30)))
  }
}

function voyages(n,policy={},bonus) {
  const sizes=[], purses=[]
  let skipped=0, offers=0
  const wins = sample(n,seed=>{
    const r = createRun(seed), rng = createRng(deriveSeed(seed,'policy'))
    if (bonus) addToDeck(r,bonus)
    let shop=false, boss=false
    autoplayUntil(r,run=>{
      if (!shop && run.screen==='shop') { purses.push(run.pearls); shop=true }
      if (!boss && run.floor===8) { sizes.push(run.deck.length); boss=true }
      const a = policy.uniform ? randomLegalPolicy(run,rng) : greedyPolicy(run,policy)
      if (run.screen==='reward' && run.deck.length>=15) {
        offers++
        if (a.type==='skipReward') skipped++
      }
      return a
    })
    return +(r.screen==='victory')
  })
  return {rate:percent(mean(wins)),reach:percent(sizes.length/wins.length),deck:mean(sizes),pearls:mean(purses),
    skips:percent(skipped/offers),offers,shops:purses.length,bosses:sizes.length}
}
if (want('P4','P5','P9')) {
  const v = voyages(500)
  if (want('P4')) report('P4','deck at boss (n='+v.bosses+') / first shop pearls (n='+v.shops+')',[v.deck,v.pearls],
    '14–18 / 70–130',between(v.deck,14,18)&&between(v.pearls,70,130))
  if (want('P5')) {
    const random = voyages(500,{uniform:true}).rate
    report('P5','greedy win / reach boss / uniform win %',[v.rate,v.reach,random],'30–60 / ≥60 / ≤10, gap ≥25',
      between(v.rate,30,60)&&v.reach>=60&&random<=10&&v.rate-random>=25)
  }
  if (want('P9')) report('P9','skip % at 15+ (n='+v.offers+')',[v.skips],'10–40',between(v.skips,10,40))
}
if (want('P8','P10','P10b')) {
  const base = voyages(300).rate
  if (want('P8')) {
    const all = voyages(300,{ebb:0}).rate, none = voyages(300,{ebb:6}).rate
    report('P8','Ebb always / 3+ / never %',[all,base,none],'3+ leads by ≥3 or spread ≤10',
      base>=Math.max(all,none)+3 || Math.max(all,base,none)-Math.min(all,base,none)<=10)
  }
  if (want('P10')) {
    const buy = voyages(300,{buyFirst:true}).rate
    report('P10','remove / buy %',[base,buy],'gap ≤10',Math.abs(buy-base)<=10)
  }
  if (want('P10b')) {
    const heal = voyages(300,{heal:2}).rate, half = voyages(300,{heal:.5}).rate
    report('P10b','heal / below half %',[heal,half],'gap ≤15',Math.abs(heal-half)<=15)
  }
}
if (want('P11')) {
  const base = voyages(200).rate
  const changes = Object.values(CARD_DEFS).filter(d=>d.cost!=null).map(d=>[d.name,voyages(200,{},d.id).rate-base])
  changes.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))
  report('P11','largest of '+changes.length+' changes, '+changes[0][0]+' pp',[changes[0][1]],'absolute ≤25',Math.abs(changes[0][1])<=25)
}
if (want('P12')) {
  const file = fileURLToPath(new URL('../tests/sea-chart.test.mjs',import.meta.url))
  const result = spawnSync(process.execPath,[file],{encoding:'utf8'})
  if (result.status!==0) console.error(result.stderr,result.stdout)
  report('P12','sea charts',[10000],'all structural checks',result.status===0)
}
