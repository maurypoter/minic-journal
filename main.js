const {app,BrowserWindow,ipcMain,dialog,session}=require('electron')
const fs=require('fs'), path=require('path'),crypto=require('crypto')
const test=process.argv.includes('--qa')
if(test)app.setPath('userData',fs.mkdtempSync(path.join(app.getPath('temp'),'minic-qa-')))
const dir=path.join(app.getPath('userData'),'Journal')
const file=k=>path.join(dir,k+'.json')
const keys=()=>fs.readdirSync(dir).filter(k=>/^(day-\d{4}-\d\d-\d\d|v-\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d\.\d{3}Z-\w+)\.json$/.test(k)).sort().map(k=>k.slice(0,-5))
function write(p,data){
 const tmp=p+'.tmp'
 fs.writeFileSync(tmp,data,{flush:true})
 fs.renameSync(tmp,p)
}
function save(data){
 const last=keys().filter(k=>k.startsWith('v-')).at(-1)
 const previous=last?Date.parse(last.slice(2,26).replace(/T(\d\d)-(\d\d)-/,'T$1:$2:')):0
 const created=new Date(Math.max(previous+1,Date.now())).toISOString()
 const day='day-'+new Date().toLocaleDateString('sv-SE')
 const key='v-'+created.replaceAll(':','-')+'-'+crypto.randomBytes(5).toString('hex')
 const body=JSON.stringify({format:'MINIC-v1',created,data:JSON.parse(data)},(k,v)=>{
  if((k==='image'||k==='photo')&&typeof v==='string'&&v.startsWith('data:image/')){
   const hash=crypto.createHash('sha256').update(v).digest('hex')
   const p=path.join(dir,hash+'.media')
   if(!fs.existsSync(p))write(p,v)
   return {hash}
  }
  return v
 })
 const list=keys()
 if(!list.includes(day))write(file(day),body)
 write(file(key),body)
 for(const [prefix,count] of [['v-',12],['day-',7]]){
  for(const k of keys().filter(k=>k.startsWith(prefix)).slice(0,-count)){
   try{fs.unlinkSync(file(k))}catch{}
  }
 }
 return true
}
function read(key){
 if(!keys().includes(key))throw Error()
 return JSON.parse(fs.readFileSync(file(key),'utf8'),(k,v)=>{
  if(['image','photo'].includes(k)&&/^[0-9a-f]{64}$/.test(v?.hash)){
   return fs.readFileSync(path.join(dir,v.hash+'.media'),'utf8')
  }
  return v
 })
}
let win
if(!app.requestSingleInstanceLock())app.quit()
else {
 app.on('second-instance',()=>{if(win){win.restore();win.focus()}})
 app.whenReady().then(()=>{
 fs.mkdirSync(dir,{recursive:true})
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
  const list=keys()
  const current=list.filter(x=>x.startsWith('v-')).at(-1) || list.at(-1)
  switch(op){
   case 'load':event.returnValue=current?read(current).data:null;break
   case 'save':event.returnValue=save(value);break
   case 'list':event.returnValue=list;break
   case 'read':event.returnValue=read(value);break
   default:throw Error()
  }
 }catch{
  dialog.showErrorBox('MINIC Journal','No se pudo leer o guardar en '+dir+'. Revisa el espacio y los permisos. Conserva los archivos de respaldo.')
  event.returnValue=false
 }
 })
 win.loadFile('index.html')
 }).catch(e=>{dialog.showErrorBox('MINIC Journal',e.message);app.quit()})
 app.on('window-all-closed',()=>app.quit())
}
