const {_electron}=require('playwright-core')
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path')
;(async()=>{
 const dir=fs.mkdtempSync(path.join(require('os').tmpdir(),'minic-capital-'))
 const launch=()=>_electron.launch({executablePath:process.argv[2]||require('electron'),args:process.argv[2]?['--qa']:[process.cwd(),'--qa'],env:{...process.env,MINIC_USER_DATA:dir,MINIC_DATA_DIR:path.join(dir,'data')}})
 let app=await launch(); try{
 let p=await app.firstWindow(),ev=s=>p.evaluate(s),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.setDefaultTimeout(5000)
 await p.waitForFunction(()=>typeof startImport==='function')
 await p.emulateMedia({reducedMotion:'reduce'})
 const cdp=await p.context().newCDPSession(p)
 const size=width=>cdp.send('Emulation.setDeviceMetricsOverride',{width,height:940,deviceScaleFactor:1,mobile:false})
 const shot=async name=>{
  await p.waitForTimeout(180)
  await p.screenshot({path:'qa/'+name+'.png'})
  assert(await ev('document.body.scrollWidth<=innerWidth&&[...document.querySelectorAll("dialog[open]")].every(d=>d.scrollWidth<=d.clientWidth+1)'),name)
 }
 await size(1360)
 await ev("manage(3)")
 for(const skin of ['classic','midnight','graphite','oled','solid','glass']){
  await p.selectOption('#skin',skin)
  assert.equal(await ev('document.documentElement.dataset.skin'),skin)
  assert.equal(await p.isDisabled('#opacity'),skin==='solid')
  if(skin==='solid')continue
  await p.click('.swatches button:nth-child(2)')
  assert(await p.isVisible('#sky canvas'))
  await p.click('details:has(#accent) summary')
  for(const value of ['#00ccff','#000000','#ffffff','#9977ff']){
   await p.fill('#accent',value)
   assert.equal(await ev("getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()"),value)
  }
  for(const [id,values] of Object.entries({opacity:[48,100,68],blurAmount:[35,0,12],dim:[95,5,42]})){
   for(const v of values){
    await p.fill('#'+id,String(v))
    assert.equal(parseInt(await p.innerText('#'+id+'Value')),v)
   }
  }
  assert.match(await ev("getComputedStyle(document.documentElement).getPropertyValue('--surface')"),/68%/)
  assert.equal(await ev("getComputedStyle(document.documentElement).getPropertyValue('--blur')"),'12px')
 }
 await p.setInputFiles('#chooseWall','minic.png')
 await p.waitForFunction(()=>local.photo&&document.querySelector('#wall').naturalWidth)
 await p.click('details:has(#accent) summary')
 await shot('apariencia')
 await size(375)
 await shot('apariencia-375')
 await app.close();app=await launch();p=await app.firstWindow();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.waitForFunction(()=>typeof startImport==='function')
 assert.deepEqual(await ev('[local.skin,local.accent,local.opacity,local.blurAmount,local.dim,!!local.photo]'),['glass','#9977ff',68,12,42,true])
 await p.waitForLoadState('load');await p.click('.tabs button:nth-child(3)');await p.click('#custom');await p.click('#preferences button:has-text("Apariencia")')
 for(const art of ['liso','seda','eclipse'])await p.selectOption('#artChoice',art)
 await p.click('details:has(#accent) summary')
 await p.click('#resetSurface')
 assert(await ev('!local.accent&&!local.blurAmount&&!local.opacity'))
 await p.click('#themeSetting')
 await p.click('.swatches button:first-child')
 assert(await p.isVisible('#sky canvas'))
 assert.deepEqual(errors,[])
 console.log('Apariencia OK')
 }finally{await app.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
