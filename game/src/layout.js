export const rect = (x,y,w,h) => ({x,y,w,h})
export const inside = (p,x,y) => Math.abs(p.x-x)<=p.w/2 && Math.abs(p.y-y)<=p.h/2
export const END_TURN_RECT = rect(1186,519,156,60)
export const DECK_PILE_RECT = rect(91,671,162,66)
export const DISCARD_PILE_RECT = rect(1181,671,175,66)
export const SUNK_RECT = rect(1181,604,155,48)
export const ROUTE_STRIP_RECT = rect(761,32,506,58)
export const BOOK_RECT = rect(1164,32,204,48)
export const SKIP_RECT = rect(640,654,218,54)
export const PLAYER_RECT = rect(207,247,300,220)
export const ENERGY_ORB = rect(93,505,132,115)
export const TIDE_GAUGE = rect(93,598,164,64)

export function handCardRects(count) {
  const step = Math.min(183,731/Math.max(1,count-1))
  return Array.from({length:count},(_,i)=>{
    const offset = (i-(count-1)/2)*step
    return {...rect(640+offset,574+19*(offset/366)**2,172,221),angle:offset/4500}
  })
}
export function enemyRects(count) {
  const centers = count===1 ? [897] : count===2 ? [745,1058] : [613,873,1125]
  return centers.map(x=>rect(x,249,count===1?410:count===2?282:240,322))
}
export function mapNodePos(row,col) {
  return rect(row===8 ? 474 : 179+col*210+(row%2)*12,659-row*67,60,60)
}
export const rewardCardRects = [331,640,949].map(x=>rect(x,366,258,332))
export const shopCardRects = [190,415,640,865,1090].map(x=>rect(x,326,202,310))
export const openRect = rect(640,567,300,68)
export const backRect = rect(640,668,210,52)
export const roomRect = i => rect(640,382+i*86,480,62)
export const stockRect = i => rect([303,695,1038][i],591,[420,291,268][i],62)
export const listRect = i => rect(324+632*(i%2),167+Math.floor(i/2)*44,593,41)
export const relicRect = i => rect(340+39*i,32,38,47)
