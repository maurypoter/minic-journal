const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('disk',(op,value)=>ipcRenderer.sendSync('journal',op,value))
contextBridge.exposeInMainWorld('journalEvents',{
 changed:cb=>ipcRenderer.on('journal-changed',(_,info)=>cb(info)),
 progress:cb=>ipcRenderer.on('update-progress',(_,p)=>cb(p))
})
contextBridge.exposeInMainWorld('updates',{
 check:()=>ipcRenderer.invoke('update-check'),
 install:()=>ipcRenderer.invoke('update-install')
})
