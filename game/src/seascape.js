import { sea as s } from './theme.js'
import { path, box, disc, oval, star, glow, local, stroke, wash, tau } from './paint.js'
import { createRng, nextFloat } from './rng.js'

export function lighthouse(g,x,y,scale) {
  local(g,x,y,scale,()=>{
    path(g,'M-135 24L-101 1L-75 -4L-57 -25L-39 -29L-31 -46L21 -44L36 -39L39 -28L53 -29L85 8L127 19Z','#113544')
    path(g,'M-55 -22L-35 -28L-46 2L-26 -16L-24 -44L21 -42L2 -36L-5 -8L5 -13L22 -31L29 -11L47 -22L60 14L-77 13Z','#1b5260')
    path(g,'M-25 -40L-16 -124L15 -124L27 -40Z','#103242',s.ink,3)
    path(g,'M-16 -124L3 -124L13 -41L-25 -41Z',wash(g,-124,-40,'#ffda80','#bc9972','#245360'))
    path(g,'M-18 -101L4 -109L6 -98L-19 -90ZM-21 -71L9 -82L10 -69L-22 -58Z','#884f3b')
    for (let i=0;i<3;i++) box(g,-8,-112+i*26,5,10,2,s.sun)
    path(g,'M-21 -120L-26 -129H26L21 -120Z M-24 -153L0 -172L24 -153Z M-17 -151H17V-128H-17Z',s.ink)
    stroke(g,0,-166,0,-184,s.ink,3)
    glow(g,0,-140,83,'#ffab38bb')
    box(g,-13,-151,26,21,2,'#ffbd3c')
    for (const u of [-7,7]) stroke(g,u,-151,u,-130,s.brass,2)
    glow(g,0,-140,28,'#fff69d')
    star(g,0,-140,13,'#fffde1')
    path(g,'M-34 -45V-60H-13V-45ZM-42 -58L-27 -72L-10 -58Z M12 -40V-63H44V-40ZM6 -62L28 -79L50 -62Z',s.ink)
    for (const u of [-29,23,34]) box(g,u,-56,5,7,0,s.gold)
  })
}

function coast(g,random,y,color,amplitude) {
  let d = 'M-10 305'
  for (let x=-10;x<1310;) {
    const peak = (Math.cos(x*.013)+1)*.3 + random()*.45
    const height = y-peak*amplitude
    d+='L'+x+' '+height+'l10 -3l8 10'
    x += 19+random()*44
  }
  path(g,d+'V305Z',color)
}

function nightHarbor(g,boss) {
  const rng = createRng(boss?36:110)
  const rand = ()=>nextFloat(rng)
  box(g,0,0,1280,290,0,wash(g,30,290,'#07132b',boss?'#302a62':'#123354',boss?'#975788':'#45989d','#e2bb84'))
  const moon = boss ? '#fab0a1' : '#ffedbf'
  glow(g,434,158,258,boss?'#f984aa99':'#64e7e593')
  for (let i=0;i<215;i++) {
    const x=rand()*1280, y=rand()*200+40, r=rand()
    if (r>.935) star(g,x,y,2+rand()*2,'#ffe7accc')
    else disc(g,x,y,.2+r,'#b0dddfaa')
  }
  for (const radius of [74,82,105]) disc(g,434,158,radius,null,'#ffe9bd42')
  glow(g,434,158,123,'#ffe29d9c')
  disc(g,434,158,61,wash(g,98,219,moon,boss?'#ef8c73':'#fcda93'))
  for (let i=0;i<36;i++) {
    const a=rand()*tau, r=rand()*52
    disc(g,434+r*Math.cos(a),158+r*Math.sin(a),rand()*7,'#ce804716')
  }
  for (let i=0;i<36;i++) {
    const x=rand()*1500-100,y=rand()*156+75
    const color = i%3 ? '#68a1ac32' : '#dae2c93a'
    local(g,x,y,.5+rand(),()=>path(g,'M-104 4L-7 -1L15 -7L53 -6L80 -10L112 -8L36 -2L13 3Z',color))
  }
  coast(g,rand,282,boss?'#473962':'#2a6879',74)
  coast(g,rand,300,'#184457',65)
  path(g,'M0 87L45 110L56 175L86 190L124 267L201 292H0Z M1280 64L1236 121L1213 131L1191 214L1128 241L1090 283L1280 301Z','#0a283a')
  if (!boss) {
    path(g,'M469 189L950 63L1035 120L469 192Z','#ffe59948')
    path(g,'M469 193L145 120L112 152L469 195Z','#ffe5992e')
    lighthouse(g,468,277,.614)
    for (const [x,y,scale] of [[333,157,.7],[363,146,.51],[384,166,.76],[341,184,.4],[539,202,.4]])
      local(g,x,y,scale,()=>path(g,'M-16 -5Q-5 -5 0 1Q4 -7 17 -8Q3 -4 1 5Z',s.ink))
  }
  box(g,0,283,1280,437,0,wash(g,283,455,boss?'#744881':'#398898','#155565','#0e394a','#071d2b'))
  for (let i=0;i<950;i++) {
    const t=rand(), x=rand()*1280,y=284+t*179
    const lit=Math.abs(x-452)<rand()*(45+120*t)
    const color = lit ? (i%2 ? '#ffcc77aa':'#ffefac88') : (i%3 ? '#63cbd260':'#0829389c')
    oval(g,x,y,rand()*(20+t*24),.3+rand()*t*1.7,color)
  }
  for (let i=0;i<90;i++) {
    const x=rand()*1280,y=323+rand()*147
    local(g,x,y,.26+rand()*.7,()=>{
      path(g,'M-91 4Q-48 6 -27 -4Q-6 -12 2 -8Q-11 -4 -13 0Q18 8 69 6Q-7 19 -91 4','#0a2b3cc4')
      path(g,'M-55 2Q-20 0 -11 -5L0 -8Q-13 -11 -27 -4Z','#4aa6b999')
    })
  }
  box(g,0,310,1280,410,0,wash(g,315,478,'#051b2600','#071a2585','#061723'))
  for (let i=0;i<90;i++) {
    const x=rand()*1280,y=450+rand()*295
    oval(g,x,y,50+rand()*160,rand()*26,null,'#39707e1a')
  }
  const edge=g.createLinearGradient(0,0,1280,0)
  edge.addColorStop(0,'#020d1c88')
  edge.addColorStop(.21,'#08182800')
  edge.addColorStop(.8,'#08182800')
  edge.addColorStop(1,'#020d1c70')
  box(g,0,0,1280,720,0,edge)
}

const cache = new Map()
export function seascape(g,boss=false) {
  if (!cache.has(boss)) {
    const layer = new OffscreenCanvas(1920,1080)
    const brush = layer.getContext('2d')
    brush.scale(1.5,1.5)
    nightHarbor(brush,boss)
    cache.set(boss,layer)
  }
  g.drawImage(cache.get(boss),0,0,1280,720)
}
