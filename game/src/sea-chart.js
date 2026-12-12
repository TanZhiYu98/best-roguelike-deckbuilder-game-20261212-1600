import { nextInt, pick, shuffleInPlace } from './rng.js'

export const roomNames = {fight:'Fight',shrine:'Shrine',shop:'Salvage',lighthouse:'Lighthouse',elite:'Elite',boss:'Maelstrom'}

function roomType(rng,row) {
  if (row === 8) return 'boss'
  if (row === 7) return 'lighthouse'
  if (!row) return 'fight'
  const roll = nextInt(rng,1,100)
  if (roll > 86 && row >= 2) return 'shop'
  if (roll > 70 && row >= 3) return 'elite'
  return roll > 50 && roll <= 70 ? 'shrine' : 'fight'
}

export function generateSeaChart(rng) {
  const rows = [], edges = []
  let lanes = [0,1,2,3]
  for (let row=0; row<=8; row++) {
    const columns = [...new Set(lanes)]
    rows.push(columns.map(col => ({id:row*4+col,row,col,type:roomType(rng,row)})))
    if (row === 8) break
    // Four walks can meet and split again, but never swap their relative order.
    let next = []
    for (const col of lanes) {
      const step = nextInt(rng,-1,1)
      next.push(Math.min(3,Math.max(0,next.at(-1) ?? 0,col+step)))
    }
    if (new Set(next).size === 1) next = lanes.slice()
    if (row === 7) next.fill(1)
    const routes = []
    function connect(a,b) {
      if (routes.some(([x,y]) => (a===x && b===y) || (a-x)*(b-y)<0)) return
      routes.push([a,b])
      edges.push([row*4+a,row*4+4+b])
    }
    lanes.forEach((col,i) => connect(col,next[i]))
    if (row < 7) {
      for (const a of shuffleInPlace(rng,columns)) {
        for (const b of new Set(next)) if (Math.abs(a-b)<=1 && nextInt(rng,0,2)) connect(a,b)
      }
    }
    lanes = next
  }
  const middle = rows.slice(1,7).flat()
  for (const [type,min] of [['elite',3],['shop',2],['shrine',1]]) {
    if (middle.some(n=>n.type===type)) continue
    const options = middle.filter(n=>n.row>=min && (n.type==='fight' || middle.some(m=>m!==n && m.type===n.type)))
    pick(rng,options).type = type
  }
  return {rows,edges}
}

export function reachableNodes(chart,position) {
  if (position == null) return chart.rows[0].map(n => n.id)
  return chart.edges.filter(([from])=>from===position).map(([,to])=>to).sort((a,b)=>a-b)
}

export function nodeAt(chart,id) {
  return chart.rows[Math.floor(id/4)]?.find(n=>n.id===id)
}
