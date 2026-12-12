import { sea as s } from './theme.js'
import { path, glow, disc, oval, star, local, stroke, wash, box } from './paint.js'

export function lantern(g,x,y,k) {
  local(g,x,y,k,()=>{
    glow(g,0,0,95,'#ff931963')
    glow(g,0,0,54,'#ffbd279b')
    oval(g,0,-22,8,13,null,s.ink,3)
    path(g,'M-16 -12L-6 -21H6L16 -12L12 16H-12Z',s.brass,s.ink,3)
    path(g,'M-13 -10H13L10 14H-10Z',wash(g,-11,17,'#ff8121','#ffef72','#ff9618'))
    for (const u of [-8,8]) stroke(g,u,-10,.8*u,14,'#ae5021',2)
    path(g,'M-17 -11H17L8 -15H-8ZM-14 16H14L16 22H-16Z',s.ink)
    stroke(g,-11,17,11,17,s.sun,2)
    glow(g,0,2,27,'#ffdd3d')
    path(g,'M1 -8Q1 -1 -5 5Q0 17 5 6Z','#fffed4')
    for (const [u,v] of [[-18,-25],[26,-13],[18,15],[-28,12],[12,-40]]) star(g,u,v,2.4,s.sun)
  })
}

export function wake(g,x,y,k=1) {
  local(g,x,y,k,()=>{
    oval(g,0,0,124,12,'#061826b8')
    for (const sign of [-1,1]) {
      g.save()
      g.scale(sign,1)
      path(g,'M-6 7Q90 5 122 -10L110 -2L158 -5L137 0L174 1L107 9L103 6L64 13L71 9Z','#54a4af')
      path(g,'M29 4Q110 1 134 -22Q131 -14 125 -9L142 -12L104 3L118 2L85 8L91 5Z','#b6ebe2')
      for (const [a,b] of [[96,-20],[127,-12],[114,-27],[146,-8],[77,8],[51,11]]) oval(g,a,b,3,1.6,s.foam)
      g.restore()
    }
  })
}

export function lamplighter(g,x,y,scale) {
  local(g,x,y,scale,()=>{
    const ink=s.ink, ochre='#c37326', light='#ffc658', blue='#20627a'
    glow(g,58,-82,147,'#ffc1434f')
    // A trailing split cloak, lit from the open side of the hood.
    path(g,'M-31 -133C-73 -127 -72 -92 -124 -101Q-108 -81 -79 -84L-96 -75Q-67 -71 -49 -86Q-64 -52 -112 -49Q-74 -22 -34 -40L5 -65Z','#913b25',ink,5)
    path(g,'M-37 -126Q-80 -78 -112 -96Q-80 -68 -39 -108L-58 -87Z','#f17635')
    path(g,'M-45 -106L-5 -122L17 -65L-3 -20H-80L-58 -58Z','#125169',ink,5)
    path(g,'M-48 -97L-68 -28L-81 -33L-47 -117L-26 -126Z',blue)
    path(g,'M-15 -70L33 -61L42 -30L31 -21L12 -43L-22 -39L-44 -26L-63 -42Z','#132736',ink,5)
    path(g,'M-44 -119Q-15 -137 9 -107L35 -94L49 -120L65 -108Q56 -69 38 -67L7 -74L24 -45L-22 -49L-43 -62Z',ochre,ink,4)
    path(g,'M10 -103L36 -87L50 -118L60 -109L44 -79L25 -83L37 -76L17 -83L12 -73L19 -55L2 -59L-2 -84Z',light)
    path(g,'M-35 -100L-39 -79L-13 -62L7 -65L4 -73Z','#753920')
    path(g,'M-48 -85L6 -69L5 -60L-45 -74Z','#613525',ink,3)
    box(g,-17,-73,10,10,1,s.brass,ink,2)
    path(g,'M-38 -118Q-57 -151 -36 -177L-44 -190Q-4 -198 12 -171L30 -140L12 -120L3 -108Z','#0e4058',ink,5)
    path(g,'M-39 -186Q5 -191 14 -155Q-4 -168 -19 -155L-41 -136L-31 -161L-39 -154L-32 -175Z','#21728a')
    path(g,'M-41 -187Q3 -194 20 -148L28 -142L20 -137Q-4 -183 -41 -187Z',s.foam)
    path(g,'M-20 -139Q-11 -174 12 -154L24 -140L9 -119L-11 -118Z',ink,'#378aa0',3)
    path(g,'M15 -152L24 -142L17 -130L6 -123L16 -138Z',light)
    for (const u of [-5,10]) {
      glow(g,u,-139,10,'#ffa323aa')
      oval(g,u,-139,2.5,4.5,'#fff397')
    }
    path(g,'M-44 -135Q-14 -111 17 -127L6 -108L-32 -111L-48 -122Z','#b84025',ink,3)
    path(g,'M-39 -130Q-16 -115 15 -126L0 -116L7 -117L2 -112L-21 -120Z','#ff9844')
    path(g,'M-39 -113Q-54 -112 -60 -97L-38 -75L-17 -87L-33 -103Z',ochre,ink,4)
    path(g,'M-39 -111L-28 -103L-46 -98L-54 -95Z',light)
    // Weathered skiff, three strakes, copper rivets and the rowing sweep.
    path(g,'M-135 -54Q-30 -9 106 -42L147 -72L124 -8L92 2L-99 0Z','#573223',ink,5)
    path(g,'M-132 -51Q-35 -8 107 -42L143 -68L134 -46L105 -28Q-7 -5 -126 -39Z','#da9145',ink,3)
    path(g,'M-119 -32Q-14 0 99 -20L132 -39L118 -14L77 -4H-97Z','#203948')
    path(g,'M-126 -46Q-10 -2 109 -39L144 -68M-106 -21Q5 5 121 -23',null,'#f7bc69',2)
    for(let i=-4;i<=4;i++) disc(g,i*24,-12-(i*i*.64),2.2,s.brass)
    oval(g,116,-35,9,9,s.ink,s.gold,3)
    path(g,'M-132 9L-96 -36L-72 -41L23 -120L29 -114L-65 -31L-74 -11L-121 19Z','#844528',ink,4)
    stroke(g,-81,-31,24,-116,'#f5ba67',3)
    path(g,'M-125 9L-93 -32L-76 -37L-110 1L-90 -11Z','#cc8246')
    for (const [u,v] of [[-25,-79],[59,-114]]) {
      disc(g,u,v,10,'#252833',ink,3)
      stroke(g,u-4,v-6,u+4,v-5,s.brass,3)
    }
    lantern(g,73,-82,1.09)
    wake(g,0,1,1.05)
  })
}
