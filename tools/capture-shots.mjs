import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { withBrowser } from './chromium.mjs'
import { stageShot } from '../game/src/shots.js'
import { hashRunState } from '../game/src/run.js'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'

const shots=JSON.parse(readFileSync(new URL('../shots.json',import.meta.url)))
const destination=new URL('../screenshots/',import.meta.url)
mkdirSync(destination,{recursive:true})
// Preserve the full color resolution of small lettering. Only encode the
// untouched browser frame, without resampling, filters or overlays.
function encode(frame,q) {
  return execFileSync('ffmpeg',[
    '-loglevel','error','-i','pipe:0','-frames:v','1','-pix_fmt','yuvj444p',
    '-q:v',String(q),'-c:v','mjpeg','-f','image2pipe','pipe:1'
  ],{input:frame})
}

await withBrowser(async ({open,evaluate,send})=>{
  for (const {name,query} of shots) {
    const params=new URLSearchParams(query)
    await open(query,true)
    const expected=stageShot(params.get('shot'),Number(params.get('seed')))
    const actual=JSON.parse(await evaluate('window.render_game_to_text()'))
    assert.equal(actual.hash,hashRunState(expected))
    assert.deepEqual(await evaluate('[innerWidth,innerHeight,devicePixelRatio]'),[1280,720,1])
    const frame=Buffer.from((await send('Page.captureScreenshot',{format:'png'})).data,'base64')
    assert.equal(frame.readUInt32BE(16),1280)
    assert.equal(frame.readUInt32BE(20),720)
    let q=2,bytes=encode(frame,q)
    while (bytes.length>262144 && q<12) bytes=encode(frame,++q)
    assert.ok(bytes.length<=262144)
    assert.equal(bytes.readUInt16BE(0),0xffd8)
    assert.equal(bytes.readUInt16BE(bytes.length-2),0xffd9)
    writeFileSync(new URL(name,destination),bytes)
    console.log(name,bytes.length+' bytes','q',q,'state',actual.hash)
  }
})
