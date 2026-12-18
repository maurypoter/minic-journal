from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import subprocess
import sys
import ctypes
import shutil
import struct
from tempfile import TemporaryDirectory

def embed_icon(exe, icon):
 # Electron 45.7.0: RT_GROUP_ICON 1, idioma 1033. Editar solo la copia.
 k=ctypes.WinDLL('kernel32',use_last_error=True)
 k.BeginUpdateResourceW.restype=ctypes.c_void_p
 handle=ctypes.c_void_p(k.BeginUpdateResourceW(str(exe),False))
 if not handle: raise ctypes.WinError(ctypes.get_last_error())
 def update(kind,index,data):
  if not k.UpdateResourceW(handle,kind,index,1033,data,len(data)):
   raise ctypes.WinError(ctypes.get_last_error())
 try:
  reserved,kind,count=struct.unpack_from('<HHH',icon)
  if (reserved,kind)!=(0,1) or count<4: raise ValueError('ICO incompleto')
  group=icon[:6]
  for i in range(count):
   pos=6+16*i
   size,start=struct.unpack_from('<II',icon,pos+8)
   update(3,i+1,icon[start:start+size])
   group+=icon[pos:pos+12]+struct.pack('<H',i+1)
  update(14,1,group)
 except BaseException:
  k.EndUpdateResourceW(handle,True)
  raise
 if not k.EndUpdateResourceW(handle,False): raise ctypes.WinError(ctypes.get_last_error())
root=Path(__file__).resolve().parent
runtime=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'node_modules/electron/dist'
assert (runtime/'version').read_text().strip()=='45.7.0'
out=root/'release'
out.mkdir(exist_ok=True)
payload=out/'app.zip'
with ZipFile(payload,'w',compression=ZIP_DEFLATED,strict_timestamps=False,compresslevel=2) as z:
 for p in runtime.rglob('*'):
  if not p.is_file() or p.name=='default_app.asar':continue
  if p==runtime/'electron.exe':
   with TemporaryDirectory() as tmp:
    exe=Path(tmp)/'MINIC Journal.exe'
    shutil.copyfile(p,exe)
    embed_icon(exe,(root/'minic.ico').read_bytes())
    z.write(exe,exe.name)
  else:
   z.write(p,p.relative_to(runtime))
 for asset in (root/'aura').glob('*.png'):
  z.write(asset,'resources/app/aura/'+asset.name)
 for name in ['studio.js','studio.css','package.json','main.js','bridge.js','index.html','import.js','minic.ico','minic.png','LICENSE','OFL-Inter.txt','inter-latin.woff2','LEEME.md','INSTRUCCIONES-IA.md']:
  z.write(root/name,'resources/app/'+name)
subprocess.run([r'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe','/nologo','/target:winexe','/platform:x64','/win32icon:minic.ico','/r:System.IO.Compression.dll','/r:System.IO.Compression.FileSystem.dll','/resource:release/app.zip,app.zip','/out:release/Instalar-MINIC-Journal.exe','Setup.cs'],cwd=root,check=True)

