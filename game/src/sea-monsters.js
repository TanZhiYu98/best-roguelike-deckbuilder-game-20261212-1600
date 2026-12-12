import { sea as s } from './theme.js'
import { local, path, disc, glow, stroke, oval, wash, tau } from './paint.js'
import { wake } from './lamplighter.js'

const ink = s.ink
function eye(g,x,y,k,angle=0,hue='#ff9b36') {
  local(g,x,y,k,()=>{
    oval(g,0,0,13,9,ink,ink,3)
    glow(g,0,0,25,hue+'aa')
    oval(g,0,0,11,7,hue)
    oval(g,-3,-1,4,6,'#fffdd3')
  },angle)
}

function coral(g,x,y,k,color,angle=0) {
  local(g,x,y,k,()=>{
    path(g,'M-7 2L-9 -18L-24 -27L-28 -46L-22 -46L-16 -32L-8 -32L-15 -61L-8 -60L-1 -45L6 -72L11 -67L8 -36L18 -41L26 -60L29 -52L24 -35L7 -24L4 1Z',color,ink,3)
    path(g,'M-3 -6L-6 -45L-1 -36L3 -48L0 -19Z','#ffd49782')
  },angle)
}

function barnacles(g,x,y,k) {
  local(g,x,y,k,()=>{
    for (const [a,b,r] of [[-10,0,9],[6,-7,12],[12,6,7],[-4,10,6]]) {
      disc(g,a,b,r,'#6e8276',ink,2)
      disc(g,a-1,b-3,r*.76,'#e3d5a6')
      disc(g,a-2,b-4,r*.42,'#364552')
    }
  })
}

function knight(g) {
  coral(g,57,-105,.98,'#cc5138',.47)
  coral(g,-27,-106,.82,'#ed7949',-.53)
  path(g,'M-55 -75Q-42 -131 16 -115Q74 -123 90 -46L116 -2L-60 -1Z','#122433',ink,6)
  path(g,'M32 -100L77 -68L89 -31L111 -7L85 -15L63 -41L73 -9L49 -27Z','#285466')
  path(g,'M-38 -99L33 -90L43 -37L24 -3H-57L-66 -53Z','#395462',ink,5)
  for (const y of [-71,-56,-41]) path(g,'M-57 '+y+'l40 9l43 -15l-5 17l-39 12l-38 -9Z','#253947',ink,3)
  // Brass pressure suit and rusted faceplate.
  path(g,'M-64 -96L-62 -128Q-53 -166 -6 -161Q33 -161 45 -122L43 -93L10 -72L-34 -72Z',wash(g,-167,-75,'#e2ae65','#a86138','#493637'),ink,5)
  path(g,'M-39 -148Q10 -178 34 -126L10 -135L-15 -142Z','#fbcc7d')
  path(g,'M-18 -159L-5 -161L15 -131L17 -100L6 -91L5 -126Z','#774128',ink,2)
  oval(g,-34,-114,37,39,'#b27243',ink,5)
  oval(g,-37,-114,31,34,'#ffd481',ink,2)
  oval(g,-37,-114,26,29,ink)
  glow(g,-44,-107,47,'#f04e20a1')
  oval(g,-41,-112,20,19,wash(g,-131,-92,'#8a1816','#ff7421','#ffe98a'))
  for (const x of [-54,-42,-29]) stroke(g,x,-135,x-3,-91,ink,5)
  stroke(g,-61,-120,-13,-113,ink,5)
  for (let i=0;i<10;i++) disc(g,-36+29*Math.cos(i*tau/10),-114+32*Math.sin(i*tau/10),2,ink)
  path(g,'M-39 -77Q0 -69 34 -102L42 -82L-15 -55L-57 -72Z','#875138',ink,3)
  path(g,'M-51 -77L-16 -66L21 -87',null,s.gold,3)
  // Layered shell shoulder and gauntlet.
  path(g,'M2 -68Q0 -123 58 -123Q103 -112 99 -64L65 -50Z','#245563',ink,5)
  path(g,'M7 -83Q24 -131 75 -109L43 -107L24 -90L42 -97L19 -79Z','#509598')
  path(g,'M4 -76L62 -62L97 -77L100 -63L61 -47L2 -63Z','#aa6234',ink,4)
  stroke(g,10,-73,60,-60,s.sun,2)
  for (const x of [17,34,51,73,89]) disc(g,x,-55-Math.abs(x-60)*.24,3,s.sun)
  path(g,'M28 -58L82 -47L75 -16L52 3L15 -8L11 -35Z','#326471',ink,5)
  path(g,'M17 -43L68 -29L62 -14L10 -29Z M10 -22L58 -8L54 2L9 -8Z','#734938',ink,3)
  barnacles(g,49,-107,.83)
  barnacles(g,87,-84,.61)
  barnacles(g,23,-45,.55)
  barnacles(g,8,-147,.45)
  local(g,-78,-47,1,()=>{
    stroke(g,0,54,0,-58,ink,16)
    stroke(g,0,51,0,-59,'#956849',9)
    disc(g,0,-77,28,'#315265',ink,4)
    for (let i=0;i<8;i++) {
      const a=i*tau/8
      local(g,0,-77,1,()=>path(g,'M-6 -25L0 -44L7 -25Z','#caa577',ink,2),a)
    }
    disc(g,-2,-76,18,'#183343',s.brass,4)
    barnacles(g,-6,-83,.58)
    path(g,'M-18 -20H18L27 -6L17 14H-14L-20 0Z','#315566',ink,4)
    for(let j=0;j<3;j++) stroke(g,-14,-12+j*8,1,-12+j*8,'#132735',4)
  },-.23)
}

function imp(g,hue) {
  const blue=hue?'#158792':'#7952b0',lit=hue?'#6cffe0':'#de9bff'
  path(g,'M-22 -20Q16 -47 47 -26Q81 -23 70 -64L107 -92L100 -49L119 -35L84 -31Q87 13 -33 0Z',blue,ink,5)
  path(g,'M63 -25L77 -43L105 -43L82 -39L74 -20Z',lit)
  path(g,'M-37 -50L-84 -45L-99 -58L-93 -40L-106 -34L-88 -27L-46 -26L-29 -7L-56 3H40L34 -26L65 -25L84 -39L69 -36L73 -53L58 -42L26 -65Z',blue,ink,4)
  path(g,'M-43 -56Q-53 -13 -5 -5L23 -11Q30 -24 9 -54Z',lit)
  for (const sign of [-1,1]) {
    g.save()
    g.scale(sign,1)
    path(g,'M30 -99L92 -126L71 -99L90 -96L62 -82L75 -70L40 -68Z',blue,ink,4)
    path(g,'M38 -88L79 -116L53 -90L73 -92L53 -82L66 -76L41 -75Z',lit)
    g.restore()
  }
  path(g,'M-39 -104Q-57 -128 -31 -149L-22 -130Q-5 -150 28 -151L8 -125Q37 -139 60 -128L34 -103Z',blue,ink,4)
  path(g,'M-35 -107L-38 -139L-22 -118L15 -143L-7 -114L39 -127L16 -104Z',lit)
  path(g,'M-72 -70Q-72 -116 -19 -119Q48 -122 51 -80Q50 -34 -19 -30Q-73 -28 -72 -70Z',blue,ink,5)
  path(g,'M-65 -86Q-48 -119 1 -113L29 -101L-4 -105L-26 -97L-17 -106L-56 -94Z',lit)
  path(g,'M-64 -82L-24 -66L33 -92Q25 -38 -23 -35Q-63 -40 -64 -82Z',ink)
  eye(g,-45,-73,1,.48,'#ffbb26')
  eye(g,6,-74,1.36,-.42,'#ffbb26')
  path(g,'M-54 -57L-44 -47L-42 -53L-33 -42L-30 -49L-21 -43L-18 -50L-9 -41L-5 -51L1 -46L16 -61Q-16 -45 -54 -57',s.white)
  for(const [a,b] of [[-57,-88],[29,-72],[35,-81],[16,-97]]) disc(g,a,b,2.5,lit)
}

function maw(g) {
  glow(g,0,-84,207,'#af62ff99')
  for(const sign of [-1,1]) {
    g.save()
    g.scale(sign,1)
    path(g,'M30 -7Q111 -51 130 -156Q142 -214 174 -168Q181 -152 153 -132Q174 -166 157 -165Q149 -164 151 -120Q148 -68 122 -30Q172 -70 190 -119Q194 -41 147 0Z','#372759',ink,5)
    path(g,'M107 -42Q136 -91 134 -144Q142 -188 161 -176Q143 -178 141 -129Q143 -75 107 -42M132 -25L183 -97L169 -60Z','#a75bba')
    for (let i=0;i<7;i++) disc(g,151-i*i*.69,-141+i*15,3+i*.52,'#2a1f50','#ec88b6',2)
    g.restore()
  }
  for(let i=0;i<13;i++) local(g,0,-75,1,()=>{
    path(g,'M-50 -85Q-13 -144 66 -114Q24 -111 12 -55Z','#4e3e8f',ink,4)
    path(g,'M-30 -96Q4 -122 43 -116L-8 -103L14 -105L-10 -85Z','#9777de')
  },i*tau/13)
  disc(g,0,-75,86,ink,'#da597c',7)
  for(let i=0;i<27;i++) local(g,0,-75,1,()=>{
    path(g,'M-11 -83L1 -79L10 -83Q3 -52 -18 -41Q-8 -57 -11 -83Z',i%2?'#fde9c1':'#b8e5df',ink,2)
  },i*tau/27)
  for(let i=0;i<9;i++) local(g,0,-75,1,()=>path(g,'M-14 -62Q38 -58 41 -12Q15 -45 -14 -33Z','#77215f','#e35c91',2),i*tau/9)
  glow(g,0,-75,66,'#ff3f3f')
  oval(g,0,-75,33,21,'#ffbc46',ink,4)
  oval(g,0,-75,11,21,ink)
  disc(g,-9,-82,5,s.white)
}

function crab(g) {
  for(const sign of [-1,1]) {
    g.save()
    g.scale(sign,1)
    for(let i=0;i<3;i++) local(g,39,-37+i*14,1,()=>path(g,'M0 -19L53 -32L77 40L47 -8L0 5Z','#d8563b',ink,4),i*.19)
    path(g,'M53 -44Q131 -39 143 -108Q134 -146 105 -152L111 -116L82 -146Q51 -111 97 -87L52 -75Z','#eb6746',ink,5)
    path(g,'M84 -137L102 -114L83 -120L86 -103L75 -113Z M114 -143L132 -127L137 -110Z','#ffbf72')
    g.restore()
  }
  path(g,'M-84 -19Q-98 -89 -58 -106L-43 -97Q0 -135 44 -97L62 -110Q100 -81 82 -23Q51 15 -36 -3Z','#b93d33',ink,5)
  path(g,'M-77 -61Q-65 -131 44 -92L77 -61L43 -73L-5 -55L-47 -77Z','#f6854f')
  eye(g,-34,-55,1.4,.4)
  eye(g,15,-55,1.4,-.4)
  barnacles(g,41,-90,.81)
  barnacles(g,70,-57,.44)
}

function deepFoe(g,id) {
  if (id==='gullSwarm') {
    for (const [x,y,k] of [[47,-112,.57],[-77,-80,.56],[16,-58,1]]) local(g,x,y,k,()=>{
      path(g,'M-7 -11Q-40 -68 -112 -58L-59 -25L-70 -26L-30 -4L-43 4L-20 7L4 26L43 17L25 9L74 -20L59 -20L118 -70Q36 -60 7 -12Z','#b2d0d3',ink,4)
      path(g,'M-25 -2L-36 13L-7 6L8 -14Z',s.gold,ink,3)
      eye(g,-11,-7,.52,.3)
    })
  } else if (id==='lanternShark') {
    path(g,'M-128 -47Q-68 -105 -23 -103L-7 -149L29 -104L85 -67L140 -112L125 -60L142 -18L88 -34L48 -20L-73 4Z','#376885',ink,5)
    path(g,'M-128 -47L-21 -36L-49 -14L-86 -9L-70 0L45 -23L-2 -49L-79 -65Z','#a1dcd6')
    path(g,'M-120 -48L-22 -45L-73 -6Z',ink)
    for(let i=0;i<6;i++) local(g,-104+i*13,-46,1,()=>path(g,'M0 0L6 14L12 0Z',s.white))
    eye(g,-52,-72,1,-.35)
    path(g,'M-32 -93Q-114 -181 -129 -96',null,ink,5)
    glow(g,-129,-96,50,s.foam)
    disc(g,-129,-96,9,s.white)
  } else if (id==='tideEel' || id==='kelpTendril') {
    const curve='M69 6C-78 -50 158 -68 29 -109Q-1 -123 -43 -90'
    for(const [w,color] of [[53,ink],[45,'#237f7d'],[23,'#50b19b'],[5,s.foam]]) path(g,curve,null,color,w)
    path(g,'M-88 -91Q-25 -147 3 -95L-21 -49L-84 -51L-47 -70Z','#237f7d',ink,4)
    eye(g,-41,-98,1.25,-.3)
  } else {
    const hag=id==='kelpHag'
    if (hag) for(let i=-2;i<=2;i++) coral(g,i*28,-78,1.3,'#41937e',i*.51)
    else disc(g,0,-102,67,null,s.sun,4)
    path(g,'M-113 2L-77 -41L-49 -65Q-61 -132 0 -158Q68 -124 52 -64L84 -37L110 2Z',hag?'#236c65':'#564880',ink,5)
    path(g,'M-46 -4L-17 -61L-40 -97L-7 -138L35 -95L14 -57L49 -2L16 -20L0 -3L-8 -27Z',ink,s.foam,3)
    eye(g,-21,-96,.8,.4)
    eye(g,8,-96,.8,-.4)
    for(const sign of [-1,1]) for(let i=0;i<4;i++) oval(g,sign*(40+i*8),-58+i*14,4,8,s.gold)
  }
}

export function drawEnemy(g,id,x,y,k) {
  const boss = id==='undertow'
  local(g,x,y,k,()=>{
    if (boss) {
      g.save()
      const surf=new Path2D()
      surf.rect(-240,-252,480,254)
      g.clip(surf)
      maw(g)
      g.restore()
    }
    else if (id==='barnacleKnight') knight(g)
    else if (id.startsWith('brineImp')) imp(g,id==='brineImpA')
    else if (id==='reefCrab') crab(g)
    else deepFoe(g,id)
    wake(g,0,0,boss?1.22:id.startsWith('brineImp')?.74:.92)
  })
}

