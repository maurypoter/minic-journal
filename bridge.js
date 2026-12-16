const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('disk',(op,value)=>ipcRenderer.sendSync('journal',op,value))
