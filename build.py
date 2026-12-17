from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import subprocess
import sys
root=Path(__file__).resolve().parent
runtime=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'node_modules/electron/dist'
assert (runtime/'version').read_text().strip()=='45.7.0'
out=root/'release'
out.mkdir(exist_ok=True)
payload=out/'app.zip'
with ZipFile(payload,'w',compression=ZIP_DEFLATED,strict_timestamps=False,compresslevel=2) as z:
 for p in runtime.rglob('*'):
  if not p.is_file() or p.name=='default_app.asar':continue
  z.write(p,'MINIC Journal.exe' if p.name=='electron.exe' else p.relative_to(runtime))
 for name in ['package.json','main.js','bridge.js','index.html','import.js','minic.ico','minic.png','LICENSE','OFL-Inter.txt','inter-latin.woff2','LEEME.md','INSTRUCCIONES-IA.md']:
  z.write(root/name,'resources/app/'+name)
subprocess.run([r'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe','/nologo','/target:winexe','/platform:x64','/win32icon:minic.ico','/r:System.IO.Compression.dll','/r:System.IO.Compression.FileSystem.dll','/resource:release/app.zip,app.zip','/out:release/Instalar-MINIC-Journal.exe','Setup.cs'],cwd=root,check=True)

