import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir, homedir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { setTimeout as wait } from 'node:timers/promises'

// Talk to a single ephemeral browser over its private CDP pipe.
export async function withBrowser(callback) {
  const chrome=process.env.CHROME || join(homedir(),'.cache/ms-playwright/chromium-1255/chrome-linux64/chrome')
  const profile=mkdtempSync(join(tmpdir(),'brinewake-'))
  const child=spawn(chrome,[
    '--headless=new','--window-size=1280,720','--hide-scrollbars','--disable-background-networking',
    '--disable-component-update','--disable-gpu','--disable-dev-shm-usage','--no-first-run',
    '--remote-debugging-pipe','--user-data-dir='+profile,
    ...(process.env.CHROME_NO_SANDBOX==='1'?['--no-sandbox']:[]),'about:blank'
  ],{stdio:['ignore','ignore','pipe','pipe','pipe']})
  const pending=new Map(), errors=[]
  let fragment='',id=0,sessionId,diagnostic=''
  child.stderr.on('data',chunk=>{diagnostic=(diagnostic+chunk).slice(-1000)})
  const done=once(child,'exit')
  child.on('exit',()=>{
    for (const task of pending.values()) task.reject(new Error('Chrome stopped. '+diagnostic))
  })
  child.stdio[4].setEncoding('utf8').on('data',chunk=>{
    const messages=(fragment+chunk).split('\0')
    fragment=messages.pop()
    for (const raw of messages) {
      const m=JSON.parse(raw)
      if (m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text)
      if (m.method==='Runtime.consoleAPICalled' && m.params.type==='error') errors.push(JSON.stringify(m.params.args))
      if (m.method==='Network.requestWillBeSent' && !/^(http:\/\/127\.0\.0\.1:8080\/|data:)/.test(m.params.request.url)) errors.push(m.params.request.url)
      const task=pending.get(m.id)
      if (!task) continue
      pending.delete(m.id)
      if (m.error) task.reject(new Error(m.error.message))
      else task.resolve(m.result)
    }
  })
  function send(method,params={}) {
    return new Promise((resolve,reject)=>{
      pending.set(++id,{resolve,reject})
      child.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')
    })
  }
  async function evaluate(expression) {
    const answer=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
    if (answer.exceptionDetails) throw Error(answer.exceptionDetails.exception.description)
    return answer.result.value
  }
  const resize=(width=1280,height=720,deviceScaleFactor=1)=>send('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor})
  async function open(query,shot=false) {
    const url='http://127.0.0.1:8080/'+query
    await send('Page.navigate',{url})
    for (let n=0;n<150;n++) {
      await wait(30)
      if (errors.length) throw Error(errors.join('\n'))
      if (await evaluate('location.href==='+JSON.stringify(url)+' && !!window.'+(shot?'__shotReady':'render_game_to_text'))) return
    }
    throw Error('Page did not become ready at '+url)
  }
  async function jpeg(quality=88) {
    return Buffer.from((await send('Page.captureScreenshot',{format:'jpeg',quality,fromSurface:true})).data,'base64')
  }
  try {
    const {targetInfos}=await send('Target.getTargets')
    const {targetId}=targetInfos.find(t=>t.type==='page')
    sessionId=(await send('Target.attachToTarget',{targetId,flatten:true})).sessionId
    await send('Runtime.enable')
    await send('Network.enable')
    await resize()
    await callback({send,evaluate,open,resize,jpeg})
    if (errors.length) throw Error(errors.join('\n'))
    console.log('No page exceptions, console errors or outside requests.')
  } finally {
    child.kill()
    await done
    rmSync(profile,{recursive:true,force:true})
  }
}
