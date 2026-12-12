import { sea as s } from './theme.js'
import { local, path, disc, oval, stroke, wash, star, tau } from './paint.js'

const shapes = {
  fight:'M-15 -15L-6 -12L12 9L15 7L17 10L10 17L7 15L9 12L-12 -6Z M15 -15L12 -6L5 0L0 -5L6 -12Z M-4 8L-10 13L-8 16L-11 18L-18 11L-16 8L-13 10L-8 4Z',
  attack:'M-16 13L3 -6L-4 -8L16 -17L10 5L7 -2L-12 17L-10 10Z',
  block:'M0 -17L16 -11Q15 9 0 18Q-15 9 -16 -11Z',
  heart:'M0 15L-14 1C-25 -13 -5 -21 0 -10C5 -21 25 -13 14 1Z',
  edge:'M-16 1V-7L0 -17L16 -7V1L0 -9Z M-16 16V8L0 -2L16 8V16L0 6Z',
  soaked:'M0 -18C5 -10 14 -4 14 4A14 14 0 0 1 -14 4C-14 -4 -5 -10 0 -18',
  brittle:'M-13 -12L-1 -18L-5 -1L2 1L-4 17L-15 3Z M4 -17L16 -9L13 6L0 18L7 -2L0 -5Z',
  brine:'M-6 -17H6V-13H4V-7L11 0V14L7 17H-7L-11 14V0L-4 -7V-13H-6Z',
  summon:'M-1 17L-3 4Q-17 4 -17 -12Q0 -11 0 0Q3 -14 17 -16Q16 2 3 3L4 17Z',
  shop:'M-17 5L-11 14H11L17 5Z M-2 -17L-13 1H-2Z M1 -16L15 1H1Z',
  lighthouse:'M-10 17L-6 -1H6L10 17Z M-6 -4V-10H6V-4Z M-10 -12L0 -19L10 -12Z M9 -9L18 -12V-2L9 -5Z M-9 -9L-18 -12V-2L-9 -5Z',
  shrine:'M0 -19L12 0L0 15L-12 0Z M-15 9L-6 16H-17Z M15 9L6 16H17Z',
  elite:'M-14 0Q-16 -15 0 -15Q16 -15 14 0L12 8L7 9L6 16H-6L-7 9L-12 8Z M-10 -9L-19 -17L-13 -1Z M10 -9L19 -17L13 -1Z',
  anchor:'M-2 -9H2V10L11 5L8 2L18 -1L16 10L13 8L0 18L-13 8L-16 10L-18 -1L-8 2L-11 5L-2 10Z M-9 -6H9V-2H-9Z',
  deck:'M-14 -12L6 -16L11 11L-9 15Z M10 -13L15 -11L16 14L5 16L14 12Z',
  gullFeather:'M-14 17Q0 -17 16 -17Q17 -9 13 -5L3 -2L12 -2L6 5L0 6L3 8L-8 11Z',
  shipsBell:'M-16 10Q-9 6 -10 -4Q-9 -13 -3 -13L0 -18L3 -13Q9 -13 10 -4Q9 6 16 10Z M-5 13H5Q0 22 -5 13',
  whetstone:'M-16 0L0 -14L17 -5L16 2L-1 15L-16 8Z',
  stormGlass:'M-12 -16H12L4 -1L12 16H-12L-4 1Z',
  coralIdol:'M-4 16L-5 6L-16 -4L-15 -13L-10 -6L-9 -12L-6 -1L-3 0L0 -17L4 -11L2 -4L9 -5L13 -14L16 -12L14 -1L5 4L6 16Z'
}

export function icon(g,id,x,y,r,color=s.sun,cut=s.ink) {
  local(g,x,y,r/18,()=>{
    if (id==='pearl') {
      disc(g,0,0,15,wash(g,-15,15,'#fffdec','#cadfef','#8c8abc'),s.brass,2)
      disc(g,-5,-5,5,'#ffffff')
    } else if (id==='boss') {
      for (let i=0;i<5;i++) {
        path(g,'M-2 4Q-8 -12 16 -13Q5 -9 4 -2Q-4 -3 -2 4',color)
        g.rotate(tau/5)
      }
      disc(g,0,0,3,color)
    } else if (id==='brassCompass') {
      disc(g,0,0,14,null,color,2)
      path(g,'M-9 16L-4 -3L9 -16L4 3Z',color)
      disc(g,0,0,2,cut)
      star(g,-12,-8,4,color)
      star(g,12,8,4,color)
    } else {
      path(g,shapes[id==='saltJar'?'brine':id],color)
      if (id==='block') path(g,'M0 -12L11 -8Q10 6 0 12Z',cut)
      if (id==='shrine') star(g,0,-1,5,cut)
      if (id==='soaked') path(g,'M-8 -2Q-15 11 1 12Q-8 8 -8 -2',cut)
      if (id==='anchor') disc(g,0,-12,5,null,color,3)
      if (id==='deck') star(g,-2,-1,5,cut)
      if (id==='lighthouse') path(g,'M-7 4L6 0L7 4L-8 9ZM0 12V18',cut,cut,2)
      if (id==='brine' || id==='saltJar') stroke(g,-8,3,7,3,cut,3)
      if (id==='elite') {
        oval(g,-6,1,5,3,cut,null,1,.45)
        oval(g,6,1,5,3,cut,null,1,-.45)
        path(g,'M0 4L3 9H-3Z',cut)
      }
    }
  })
}

export function compassRose(g,x,y,r,color) {
  local(g,x,y,r/100,()=>{
    for (const radius of [46,65,75,83]) disc(g,0,0,radius,null,color,1.5)
    for (let i=0;i<48;i++) {
      stroke(g,0,66,0,i%3 ? 71 : 83,color,i%3?1:2)
      g.rotate(tau/48)
    }
    for (let i=0;i<8;i++) {
      const tip = i%2 ? 63 : 100
      path(g,'M-12 12L0 '+tip+'L12 12L0 0Z',null,color,2)
      path(g,'M0 0V'+tip+'L12 12Z',color)
      g.rotate(tau/8)
    }
    disc(g,0,0,10,s.panel,color,3)
  })
}
