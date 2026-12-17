const {app,BrowserWindow,ipcMain,dialog,session,clipboard,ClipboardItem,shell}=require('electron')
const fs=require('fs'),path=require('path'),crypto=require('crypto'),https=require('https'),os=require('os'),{spawn}=require('child_process')
const test=process.argv.includes('--qa')
if(process.env.MINIC_USER_DATA)app.setPath('userData',process.env.MINIC_USER_DATA)
else if(test)app.setPath('userData',fs.mkdtempSync(path.join(app.getPath('temp'),'minic-qa-')))

// Todo vive en una carpeta visible: journal.json legible, capturas como imágenes normales y respaldos.
// La app y cualquier IA con acceso a archivos leen y escriben el mismo journal.json (ver INSTRUCCIONES-IA.md).
const DATA=process.env.MINIC_DATA_DIR||(test?path.join(app.getPath('userData'),'MINIC Journal'):path.join(app.getPath('documents'),'MINIC Journal'))
const JOURNAL=path.join(DATA,'journal.json'),CAPS=path.join(DATA,'capturas'),BAK=path.join(DATA,'respaldos')
const OLD=path.join(app.getPath('userData'),'Journal')
const MIME={'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'}
let lastWritten=null

function write(p,data){
 const tmp=p+'.tmp'
 fs.writeFileSync(tmp,data,{flush:true})
 fs.renameSync(tmp,p)
}
const stamp=()=>new Date().toISOString().replaceAll(':','-')
const backupKeys=()=>fs.readdirSync(BAK).filter(k=>/^(day-\d{4}-\d\d-\d\d|v-\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d\.\d{3}Z-\w+)\.json$/.test(k)).sort().map(k=>k.slice(0,-5))

// Capturas: en memoria son data URL; en disco, archivos en capturas/ referidos por ruta relativa.
function toFile(dataUrl,base){
 const m=/^data:image\/(png|jpeg|webp);base64,(.+)$/.exec(dataUrl)
 if(!m)return ''
 const hash=crypto.createHash('sha256').update(m[2]).digest('hex').slice(0,12)
 const prior=fs.readdirSync(CAPS).find(f=>f.includes('_'+hash+'.'))
 if(prior)return 'capturas/'+prior
 const name=(base.replace(/[^A-Za-z0-9-]+/g,'_').replace(/_+/g,'_').slice(0,60)+'_'+hash+'.'+(m[1]==='jpeg'?'jpg':m[1]))
 write(path.join(CAPS,name),Buffer.from(m[2],'base64'))
 return 'capturas/'+name
}
function fromFile(ref){
 if(typeof ref!=='string'||!ref||ref.startsWith('data:'))return ref
 try{
  const p=path.isAbsolute(ref)?ref:path.join(DATA,ref.replaceAll('\\','/'))
  const type=MIME[path.extname(p).toLowerCase()]
  if(!type||fs.statSync(p).size>15e6)return ''
  return 'data:'+type+';base64,'+fs.readFileSync(p).toString('base64')
 }catch{return ''}
}
function externalize(data){
 if(data.photo)data.photo=toFile(data.photo,'fondo')
 for(const t of data.trades||[])if(t.image)t.image=toFile(t.image,[t.date,t.sym,(t.time||'').replace(':','')].join('_'))
 return data
}
function internalize(data){
 if(!data||typeof data!=='object')return data
 if(data.photo)data.photo=fromFile(data.photo)
 for(const t of data.trades||[])if(t.image)t.image=fromFile(t.image)
 return data
}
const serialize=data=>JSON.stringify(data,null,1)

function save(json){
 const data=externalize(JSON.parse(json)),body=serialize(data)
 // Si la IA cambió el archivo y la app guardó encima, su versión queda en respaldos.
 if(fs.existsSync(JOURNAL)){
  const disk=fs.readFileSync(JOURNAL,'utf8')
  if(lastWritten!==null&&disk!==lastWritten&&disk!==body)write(path.join(BAK,'ia-'+stamp()+'.json'),disk)
 }
 lastWritten=body
 write(JOURNAL,body)
 const created=new Date().toISOString(),entry=JSON.stringify({format:'MINIC-v1',created,data})
 const day='day-'+new Date().toLocaleDateString('sv-SE'),list=backupKeys()
 if(!list.includes(day))write(path.join(BAK,day+'.json'),entry)
 write(path.join(BAK,'v-'+created.replaceAll(':','-')+'-'+crypto.randomBytes(5).toString('hex')+'.json'),entry)
 for(const [prefix,count] of [['v-',12],['day-',7]]){
  for(const k of backupKeys().filter(k=>k.startsWith(prefix)).slice(0,-count)){try{fs.unlinkSync(path.join(BAK,k+'.json'))}catch{}}
 }
 return true
}
function readBackup(key){
 if(!backupKeys().includes(key))throw Error()
 const entry=JSON.parse(fs.readFileSync(path.join(BAK,key+'.json'),'utf8'))
 internalize(entry.data)
 return entry
}
function load(){
 if(!fs.existsSync(JOURNAL))return null
 const body=fs.readFileSync(JOURNAL,'utf8')
 try{const data=JSON.parse(body);lastWritten=body;return internalize(data)}
 catch{return reject()}
}
// Archivo dañado (normalmente por una edición externa): se aparta y vuelve la última versión buena.
function reject(){
 if(fs.existsSync(JOURNAL))fs.copyFileSync(JOURNAL,path.join(BAK,'error-'+stamp()+'.json'))
 const good=backupKeys().filter(k=>k.startsWith('v-')).at(-1)||backupKeys().at(-1)
 if(!good){lastWritten=null;return null}
 const body=serialize(JSON.parse(fs.readFileSync(path.join(BAK,good+'.json'),'utf8')).data)
 lastWritten=body;write(JOURNAL,body)
 return internalize(JSON.parse(body))
}

// Datos de la versión 1.0 (%APPDATA%\MINIC Journal\Journal): se pasan una vez; la carpeta vieja no se toca.
function migrate(){
 if(fs.existsSync(JOURNAL)||!fs.existsSync(OLD))return
 const keys=fs.readdirSync(OLD).filter(k=>/^v-.*\.json$/.test(k)).sort()
 const last=keys.at(-1)||fs.readdirSync(OLD).filter(k=>/^day-.*\.json$/.test(k)).sort().at(-1)
 if(!last)return
 const entry=JSON.parse(fs.readFileSync(path.join(OLD,last),'utf8'),(k,v)=>{
  if(['image','photo'].includes(k)&&/^[0-9a-f]{64}$/.test(v?.hash))return fs.readFileSync(path.join(OLD,v.hash+'.media'),'utf8')
  return v
 })
 save(JSON.stringify(entry.data))
}
function instructions(){
 try{
  const src=path.join(__dirname,'INSTRUCCIONES-IA.md'),dst=path.join(DATA,'INSTRUCCIONES-IA.md')
  const text=fs.readFileSync(src,'utf8').replaceAll('{{CARPETA}}',DATA)
  if(!fs.existsSync(dst)||fs.readFileSync(dst,'utf8')!==text)write(dst,text)
 }catch{}
}

let win,watchTimer
function watch(){
 fs.watch(DATA,(_,name)=>{
  if(name&&name!=='journal.json')return
  clearTimeout(watchTimer)
  watchTimer=setTimeout(()=>{
   let body
   try{body=fs.readFileSync(JOURNAL,'utf8')}catch{return}
   if(body===lastWritten||!win)return
   let data
   try{data=JSON.parse(body)}catch{data=null}
   if(!data){reject();win.webContents.send('journal-changed',{error:true});return}
   win.webContents.send('journal-changed',{ok:true})
  },400)
 })
}

// Actualizaciones: solo cuando el usuario pulsa «Buscar actualización». Única conexión de la app.
const REPO='maurypoter/minic-journal'
function get(url,{json=false,file=null,progress=null}={},hops=0){
 return new Promise((resolve,reject)=>{
  https.get(url,{headers:{'User-Agent':'MINIC-Journal','Accept':json?'application/vnd.github+json':'application/octet-stream'}},res=>{
   if([301,302,303,307,308].includes(res.statusCode)&&res.headers.location&&hops<5){res.resume();return resolve(get(res.headers.location,{json,file,progress},hops+1))}
   if(res.statusCode!==200){res.resume();return reject(Error('HTTP '+res.statusCode))}
   if(file){
    const out=fs.createWriteStream(file),hash=crypto.createHash('sha256'),total=+res.headers['content-length']||0;let done=0
    res.on('data',c=>{hash.update(c);done+=c.length;if(progress&&total)progress(done/total)})
    res.pipe(out);out.on('finish',()=>out.close(()=>resolve(hash.digest('hex'))));out.on('error',reject)
   }else{let s='';res.setEncoding('utf8');res.on('data',c=>s+=c);res.on('end',()=>{try{resolve(json?JSON.parse(s):s)}catch(e){reject(e)}})}
  }).on('error',reject)
 })
}
const newer=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)>(y[i]||0)}return false}
let release=null
ipcMain.handle('update-check',async()=>{
 const r=await get('https://api.github.com/repos/'+REPO+'/releases/latest',{json:true})
 const latest=String(r.tag_name||'').replace(/^v/,''),asset=(r.assets||[]).find(a=>a.name==='Instalar-MINIC-Journal.exe')
 release=asset&&newer(latest,app.getVersion())?{version:latest,url:asset.browser_download_url,digest:String(asset.digest||'').replace(/^sha256:/,''),notes:String(r.body||'').slice(0,1500)}:null
 return {current:app.getVersion(),latest,available:!!release,notes:release?.notes||''}
})
ipcMain.handle('update-install',async()=>{
 if(!release)throw Error('Primero busca la actualización.')
 const file=path.join(os.tmpdir(),'Instalar-MINIC-Journal-'+release.version+'.exe')
 const sha=await get(release.url,{file,progress:p=>win?.webContents.send('update-progress',p)})
 if(!release.digest||sha!==release.digest){try{fs.unlinkSync(file)}catch{};throw Error('La descarga no coincide con la publicada. No se instaló nada.')}
 spawn(file,['--install'],{detached:true,stdio:'ignore'}).unref()
 setTimeout(()=>app.quit(),300)
 return true
})

if(!app.requestSingleInstanceLock())app.quit()
else {
 app.on('second-instance',()=>{if(win){win.restore();win.focus()}})
 app.whenReady().then(()=>{
 for(const d of [DATA,CAPS,BAK])fs.mkdirSync(d,{recursive:true})
 migrate();instructions();watch()
 session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(_,cb)=>cb({cancel:true}))
 session.defaultSession.setPermissionRequestHandler((w,p,cb)=>cb(false))
 win=new BrowserWindow({icon:path.join(__dirname,"minic.ico"),width:1450,height:960,backgroundColor:'#100b0d',autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'bridge.js'),sandbox:true,contextIsolation:true,nodeIntegration:false}})
 win.removeMenu()
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
 win.webContents.on('will-navigate',(e,url)=>{
  if(url!==require('url').pathToFileURL(path.join(__dirname,'index.html')).href)e.preventDefault()
 })
 ipcMain.on('journal',(event,op,value)=>{
 try{
  if(event.senderFrame!==win.webContents.mainFrame)throw Error()
  switch(op){
   case 'load':event.returnValue=load();break
   case 'save':event.returnValue=save(value);break
   case 'list':event.returnValue=backupKeys();break
   case 'read':event.returnValue=readBackup(value);break
   case 'reject':event.returnValue=reject();break
   case 'folder':event.returnValue=DATA;break
   case 'version':event.returnValue=app.getVersion();break
   case 'open-folder':shell.openPath(DATA);event.returnValue=true;break
   case 'clip':{
    // Electron 45: portapapeles asíncrono con ClipboardItem (texto e imagen a la vez).
    const v=JSON.parse(value),item={}
    if(v.text)item['text/plain']=v.text
    if(v.png)item['image/png']=new Blob([Buffer.from(v.png.split(',')[1],'base64')],{type:'image/png'})
    clipboard.write([new ClipboardItem(item)]).catch(()=>{});event.returnValue=true;break
   }
   default:throw Error()
  }
 }catch{
  if(['clip','reject'].includes(op)){event.returnValue=false;return}
  dialog.showErrorBox('MINIC Journal','No se pudo leer o guardar en '+DATA+'. Revisa el espacio y los permisos. Conserva los archivos de respaldo.')
  event.returnValue=false
 }
 })
 win.loadFile('index.html')
 }).catch(e=>{dialog.showErrorBox('MINIC Journal',e.message);app.quit()})
 app.on('window-all-closed',()=>app.quit())
}
