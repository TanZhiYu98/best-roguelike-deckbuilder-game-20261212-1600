import { sea as s, serif, sans, heavy } from './theme.js'

export const tau = 2*Math.PI
export function local(g,x,y,scale,draw,angle=0) {
  g.save()
  g.translate(x,y)
  g.rotate(angle)
  g.scale(scale,scale)
  draw()
  g.restore()
}

function paint(g,p,fill,stroke,width) {
  if (fill) {g.fillStyle=fill;g.fill(p)}
  if (stroke) {
    g.lineWidth=width
    g.strokeStyle=stroke
    g.lineJoin=g.lineCap='round'
    g.stroke(p)
  }
  return p
}
export const path = (g,d,fill,line,w=1) => paint(g,new Path2D(d),fill,line,w)
export function oval(g,x,y,rx,ry,fill,line,w=1,angle=0) {
  const p=new Path2D()
  p.ellipse(x,y,rx,ry,angle,0,tau)
  return paint(g,p,fill,line,w)
}
export const disc = (g,x,y,r,fill,line,w=1) => oval(g,x,y,r,r,fill,line,w)
export function box(g,x,y,w,h,r,fill,line,weight=1) {
  const p=new Path2D()
  p.roundRect(x,y,w,h,r)
  return paint(g,p,fill,line,weight)
}
export function stroke(g,x,y,X,Y,color,w=1) {
  const p = new Path2D()
  p.moveTo(x,y)
  p.lineTo(X,Y)
  paint(g,p,null,color,w)
}
export function wash(g,top,bottom,...colors) {
  const grad=g.createLinearGradient(0,top,0,bottom)
  colors.forEach((color,i)=>grad.addColorStop(i/(colors.length-1),color))
  return grad
}
export function glow(g,x,y,r,color) {
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,color)
  grad.addColorStop(1,color.slice(0,7)+'00')
  disc(g,x,y,r,grad)
}
export function label(g,word,x,y,size=18,color=s.white,font=sans,max=1200,align='center',outline=0,weight=700) {
  g.font=weight+' '+size+'px '+font
  g.textAlign=align
  g.textBaseline='middle'
  if (outline) {
    g.strokeStyle=s.ink
    g.lineWidth=outline
    g.lineJoin='round'
    g.strokeText(word,x,y,max)
  }
  g.fillStyle=color
  g.fillText(word,x,y,max)
}
export const number = (g,value,x,y,size,color=s.white,max=130,outline=0) =>
  label(g,value,x,y,size,color,heavy,max,'center',outline,900)

export function star(g,x,y,r,color) {
  local(g,x,y,r,()=>path(g,'M0 -1.4L.22 -.22L1 0L.22 .22L0 1.4L-.22 .22L-1 0L-.22 -.22Z',color))
}

// Cut brass corners and inset rule used for navigational controls.
export function plaque(g,x,y,w,h,fill,rim,notch=9,width=2) {
  const a=w/2,b=h/2,m=a-notch,n=b-notch
  local(g,x,y,1,()=>path(g,'M-'+m+' -'+b+'H'+m+'L'+a+' -'+n+'V'+n+'L'+m+' '+b+'H-'+m+'L-'+a+' '+n+'V-'+n+'Z',fill,rim,width))
}

export function button(g,rect,word,active=false,primary=false,disabled=false) {
  const {x,y,w,h} = rect
  const bright=primary && !disabled
  if (active && !disabled) glow(g,x,y,w*.65,'#ffcc5b55')
  const fill = bright ? wash(g,y-h/2,y+h/2,active?'#fff5ae':s.sun,s.gold,'#e28a34') :
    disabled ? s.panel : active ? s.water : wash(g,y-h/2,y+h/2,'#215061',s.panel)
  plaque(g,x,y+4,w,h,s.ink,s.ink)
  plaque(g,x,y,w,h,fill,disabled?s.water:active?s.white:bright?s.sun:s.brass)
  plaque(g,x,y,w-8,h-8,null,bright?'#a66329':'#81b6b74d',6,1)
  label(g,word,x,y-1,Math.min(24,h*.49),disabled?s.muted:bright?s.text:s.white,serif,w-24)
}
