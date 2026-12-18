const norm=v=>String(v??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'')
function csv(text){
 const rows=[];let row=[],q=false,v=''
 text=text.replace(/^\uFEFF/,'').replace(/^sep=.\r?\n/i,'')
 const first=text.split(/\r?\n/).find(l=>/[,;\t]/.test(l))||''
 const sep=['\t',';',','].sort((a,b)=>first.split(b).length-first.split(a).length)[0]
 for(let i=0;i<=text.length;i++){
  const c=text[i]??'\n'
  if(c==='"'){if(q&&text[i+1]==='"'){v+='"';i++}else q=!q}
  else if(!q&&(c===sep||c==='\n')){
   row.push(v.trim());v=''
   if(c==='\n'){if(row.some(Boolean))rows.push(row);row=[]}
  }else v+=c
 }
 if(q)throw Error('Hay comillas sin cerrar.')
 return rows
}
async function workbook(buffer){
 const d=new DataView(buffer),u=i=>d.getUint16(i,true),n=i=>d.getUint32(i,true)
 const decoder=new TextDecoder(),entries=new Map()
 let p=d.byteLength-22
 while(p>=0&&n(p)!==0x06054b50)p--
 if(p<0)throw Error('Se requiere un XLSX de Excel sin contraseña.')
 let count=u(p+10);p=n(p+16)
 while(count--){
  if(n(p)!==0x02014b50)throw Error('Libro incompleto.')
  const name=decoder.decode(new Uint8Array(buffer,p+46,u(p+28)))
  entries.set(name,[n(p+42),n(p+20),u(p+10)])
  p+=46+u(p+28)+u(p+30)+u(p+32)
 }
 let budget=48*1024*1024
 async function xml(name){
  if(!entries.has(name))throw Error('No se encontró '+name)
  const [i,len,method]=entries.get(name),offset=i+30+u(i+26)+u(i+28)
  let stream=new Blob([buffer.slice(offset,offset+len)]).stream()
  if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
  const chunks=[]
  for await(const chunk of stream){budget-=chunk.length;if(budget<0)throw Error('Divide la exportación por meses.');chunks.push(chunk)}
  const body=await new Blob(chunks).text()
  if(/<!DOCTYPE/i.test(body))throw Error('XML no admitido.')
  const doc=new DOMParser().parseFromString(body,'application/xml')
  if(doc.querySelector('parsererror'))throw Error('Libro dañado.')
  return doc
 }
 const book=await xml('xl/workbook.xml'),rels=await xml('xl/_rels/workbook.xml.rels')
 const sheet=[...book.querySelectorAll('sheet')].find(s=>['journal','diario','trades','operaciones'].includes(norm(s.getAttribute('name'))))
 if(!sheet)throw Error('Falta la hoja Journal. Exporta desde Statistics en ATAS.')
 if(/^(1|true)$/.test(book.querySelector('workbookPr')?.getAttribute('date1904')))throw Error('Convierte las fechas de 1904 a texto antes de importar.')
 const target=[...rels.querySelectorAll('Relationship')].find(r=>r.getAttribute('Id')===sheet.getAttribute('r:id')).getAttribute('Target')
 const shared=entries.has('xl/sharedStrings.xml')?[...(await xml('xl/sharedStrings.xml')).querySelectorAll('si')].map(s=>s.textContent.trim()):[]
 const data=await xml(target.startsWith('/')?target.slice(1):'xl/'+target)
 return [...data.querySelectorAll('row')].map(r=>{
  const cells=[]
  for(const c of r.querySelectorAll('c')){
   const col=c.getAttribute('r')?.match(/^[A-Z]+/)?.[0]
   const idx=col?[...col].reduce((a,b)=>a*26+b.charCodeAt(0)-64,0)-1:cells.length
   if(idx>500)continue
   const v=c.querySelector('v')?.textContent??'',kind=c.getAttribute('t')
   cells[idx]=kind==='s'?shared[v]:kind==='inlineStr'?c.textContent.trim():v
  }
  return cells
 }).filter(r=>r.some(Boolean))
}
const columns=[
 ['Activo','instrument|instrumento|contract|contrato|symbol|simbolo|security|ticker|activo'],
 ['Dirección','direction|tradedirection|buysell|side|marketpos|marketposition|tipo|direccion|position|lado|type|posicion|operacion'],
 ['Entrada','entrytime|opentime|opendatetime|openingtime|entrydate|timeopen|opendate|openingdatetime|dateopen|openpositiontime|date|fecha|horaentrada|horadeentrada|fechadeapertura|fechaentrada|horadeapertura|open|entrydatetime|datetime|time'],
 ['Resultado USD','netprofit|netpnl|netpl|beneficioneto|profit|pnl|pl|profitloss|profitusd|profitmoney|pnlusd|ganancia|beneficio|resultado|profitcurrency|grossprofit|profitlossusd|netprofitusd|plcurrency|profitinmoney|profitlossmoney|pnlmoney|profitlossinmoney|netresult|profitlossmoneyusd'],
 ['Comisión','commission|commissions|comision|comisiones|fees|fee'],
 ['Cuenta','account|cuenta|accountname|portfolio|cartera'],
 ['Hora separada','time|hora|entrytime|opentime'],
 ['Riesgo USD','risk|riesgo|riskusd|riesgousd'],
 ['Salida','closetime|exittime|closingtime|horadesalida|horadecierre|exitdatetime']
]
function amountUSD(v,decimal){
 let s=String(v??'').replace(/[−–]/g,'-').replace(/USD|US\$|\$|\s/gi,'').replace(/^\((.+)\)$/,'-$1')
 if(decimal===',')s=s.replace(/[.,]/g,x=>x===','?'.':',')
 if(!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(s)||Math.abs(Number(s.replaceAll(',','')))>1e10)throw Error('Importe USD inválido')
 return Math.round(Number(s.replaceAll(',',''))*100)/100
}
function stamp(raw,time,order,zone){
 let dt
 if(/^\d{5}(\.\d+)?$/.test(raw)){
  dt=new Date(Math.round((+raw-25569)*86400)*1000).toISOString().slice(0,19)
 }else dt=String(raw).trim()
 if(time){
  if(/^(0?\.\d+|0)$/.test(time))time=new Date(Math.round(+time*86400)*1000).toISOString().slice(11,19)
  dt=dt.split(/[ T]/)[0]+' '+time
 }
 const m=dt.replace(/([ap])\.?\s*m\.?$/i,'$1M').match(/^(\d{1,4})[.\/-](\d\d?)[.\/-](\d{1,4})[ T,]+(\d\d?):(\d\d)(?::(\d\d)(?:[.,]\d+)?)?\s*(AM|PM)?$/i)
 if(!m)throw Error('Revisa fecha y hora')
 let [,a,b,c,h,i,s='0',am]=m
 const [y,mo,day]=a.length===4?[+a,+b,+c]:[+c+(c.length===2?2000:0),order==='DMY'?+b:+a,order==='DMY'?+a:+b]
 if(am)h=+h%12+(/p/i.test(am)?12:0)
 let ms=Date.UTC(y,mo-1,day,+h,+i,+s),d=new Date(ms)
 if(y<1970||d.getUTCDate()!==day||mo<1||mo>12||+h>23||+i>59||+s>59)throw Error('Fecha inválida')
 const inZone=(x,z)=>new Date(x).toLocaleString('sv-SE',{timeZone:z,hourCycle:'h23'})
 if(zone!=='America/New_York'){
  let utc=ms
  for(let j=0;j<3;j++)utc+=ms-Date.parse(inZone(utc,zone).replace(' ','T')+'Z')
  dt=inZone(utc,'America/New_York')
 }else dt=d.toISOString()
 if(dt.slice(0,10)>end)throw Error('Fecha futura')
 return [dt.slice(0,10),dt.slice(11,19)]
}

function startImport(){
 popup('Importar operaciones','<p>Una fila por operación cerrada, en USD.</p><p><b>ATAS</b> · Statistics → Export statistics → XLSX con hoja Journal.</p><p><b>NinjaTrader 8</b> · Trade Performance → Trades → Export → CSV. Usa valores monetarios.</p><input type="file" id="source" hidden accept=".csv,.xlsx,.tsv,.txt"><button class="primary" onclick="document.getElementById(\'source\').click()">Elegir Excel o CSV</button><p class="quiet" id="progress">El archivo se procesa en este equipo.</p><p style="margin-top:18px"><b>Trade compartido</b> · un archivo .minic que te mandó otro usuario de MINIC Journal (Compartir → Guardar para importar).</p><input type="file" id="sharedFile" hidden accept=".minic"><button class="border" onclick="document.getElementById(\'sharedFile\').click()">Abrir trade compartido (.minic)</button>')
 $('#sharedFile').onchange=e=>{const f=e.target.files[0];if(f)openShared(f)}
 $('#source').onchange=async e=>{
  const f=e.target.files[0]
  if(!f)return
  $('#progress').textContent='Leyendo…'
  try{
   if(f.size>25e6)throw Error('Divide el archivo en bloques de hasta 25 MB.')
   const buf=await f.arrayBuffer(),xlsx=/\.xlsx$/i.test(f.name)
   let data
   if(xlsx)data=await workbook(buf)
   else{
    let str=new TextDecoder().decode(buf)
    if(str.includes('\0'))str=new TextDecoder('utf-16le').decode(buf)
    else if(str.includes('�'))str=new TextDecoder('windows-1252').decode(buf)
    data=csv(str)
   }
   if(data.length<2||data.length>10005)throw Error('Se necesitan encabezados y entre 1 y 10 000 operaciones.')
   importMap(data,xlsx)
  }catch(err){if($('#progress'))$('#progress').textContent='No se pudo importar. '+err.message;else alert(err.message)}
 }
}
function importMap(data,xlsx){
 const guess=row=>columns.map(([,list])=>list.split('|').map(name=>row.findIndex(v=>norm(v)===name)).find(k=>k>=0)??-1)
 const scores=data.slice(0,25).map(r=>guess(r).filter(k=>k>=0).length)
 const index=scores.indexOf(Math.max(...scores)),head=data[index],map=guess(head)
 if(map[6]===map[2]||!['date','fecha','entrydate','fechaentrada'].includes(norm(head[map[2]])))map[6]=-1
 const opts=(a,k)=>Array.from(a,(v,j)=>'<option value="'+j+'" '+(j===k?'selected':'')+'>'+safe(v||'Columna '+(j+1))+'</option>').join('')
 popup('Revisar importación',`
 <p>${xlsx?'ATAS · Journal':'CSV'} · ${data.length-index-1} filas · ${mode?'Backtest':'Real'}</p>
 <div id="mapper" class="fields">
 <label>${mode?'Sesión':'Cuenta destino'}<select id="dest">${opts(books().map(a=>a.name),Math.max(0,view.current))}</select></label>
 <label>Riesgo base USD<input type="number" id="defaultRisk" min=".01" step=".01" placeholder="Si falta en archivo"></label>
 <label>Zona de origen<select id="tz">${[...new Set(['America/New_York',Intl.DateTimeFormat().resolvedOptions().timeZone,'America/Chicago','America/Mexico_City','UTC','Europe/Madrid',...Intl.supportedValuesOf('timeZone')])].map(v=>'<option value="'+v+'">'+v.split('/').at(-1).replaceAll('_',' ')+'</option>').join('')}</select></label>
 <label>Fecha<select id="order"><option value="MDY">MM / DD / AA</option><option value="DMY" ${xlsx?'selected':''}>DD / MM / AA</option></select></label>
 <label>Resultado<select id="gross"><option value="0">Ya es neto</option><option value="1">Restar comisión</option></select></label>
 <label>Decimal<select id="decimal"><option value=".">Punto · 125.50</option><option value=",">Coma · 125,50</option></select></label>
 <label class="wide">Cuenta de origen<select id="origin"></select></label>
 <details class="wide"><summary>Asignar columnas</summary><div class="fields">${columns.map(([title],k)=>'<label>'+title+'<select id="col'+k+'"><option value="-1">Sin asignar</option>'+opts(head,map[k])+'</select></label>').join('')}</div></details>
 </div><p class="quiet">Verifica la hora de Nueva York y el neto. El riesgo base se aplica solo si falta en el archivo. Podrás editarlo por operación.</p>
 <div id="sample"></div><p id="totals"></p><button class="primary" id="commitImport">Importar selección</button>`)
 const records=data.slice(index+1)
 function preview(reset){
  const result=[],warnings=[],dest=+$('#dest').value
  const cols=columns.map((_,k)=>+$('#col'+k).value)
  const origin=$('#origin')
  const accounts=[...new Set(records.map(r=>r[cols[5]]||''))].sort((a,b)=>Number(!a)-Number(!b))
  if(reset)origin.innerHTML=opts(accounts.map(a=>a||'Sin cuenta'),0)
  const known=new Set(local.trades.filter(t=>t.mode===mode).map(t=>t.sourceKey)),copies=new Map()
  let duplicates=0
  const dec=$('#decimal').value,gross=+$('#gross').value
  records.forEach((r,j)=>{
   const [ticker,dir,date,profit,fee,acct,clock,risk,exit]=cols.map(k=>r[k]||'')
   if(acct!==accounts[+origin.value])return
   try{
    if(new Set(cols.filter(k=>k!==-1)).size!==cols.filter(k=>k!==-1).length)throw Error('Revisa las columnas repetidas');if(cols[8]>=0&&!exit)throw Error('Falta cierre')
    const sym=ticker.trim().toUpperCase()
    if(!/^[A-Z0-9._ /@+-]{1,40}$/.test(sym))throw Error('Activo inválido')
    const side=['long','l','buy','compra','largo','b','comprar'].includes(norm(dir))?'Long':['short','s','sell','venta','corto','vender'].includes(norm(dir))?'Short':''
    if(!side)throw Error('Dirección inválida')
    const [day,second]=stamp(date,clock,$('#order').value,$('#tz').value)
    const moneyCell=v=>amountUSD(v,xlsx&&/^-?[0-9]+(?:[.][0-9]+)?$/.test(v)?'.':dec)
    if(/ticks?|points?|puntos?|percent|%/i.test(head[cols[3]]))throw Error('Selecciona el resultado en USD');const grossAmount=moneyCell(profit),net=Math.round((grossAmount-(gross?Math.abs(moneyCell(fee)):0))*100)/100
    const size=risk?moneyCell(risk):+$('#defaultRisk').value
    if(!(size>0))throw Error('Indica el riesgo inicial')
    const key=JSON.stringify([dest,acct,sym,side,day,second,grossAmount])
    copies.set(key,(copies.get(key)||0)+1)
    const sourceKey=key+'#'+copies.get(key)
    if(known.has(sourceKey)){duplicates++;return}
    result.push({sourceKey,date:tradeDay(day,second.slice(0,5)),time:second.slice(0,5),seconds:second.slice(-2),sym,side,mode,note:'',review:0,k:4,sc:4,ids:[],executions:[{account:dest,risk:size,net}]})
   }catch(e){warnings.push('Fila '+(index+j+2)+' · '+e.message)}
  })
  $('#sample').innerHTML=result.map((t,i)=>'<label class="importRow"><input type="checkbox" checked value="'+i+'"><span>'+safe(t.sym)+' · '+t.side+'<small>'+t.date+' · '+t.time+' NY</small></span><strong class="'+sign(t.executions[0].net)+'">'+money(t.executions[0].net)+'<small>Riesgo '+usd(t.executions[0].risk)+'</small></strong></label>').join('')+warnings.slice(0,30).map(w=>'<p>'+safe(w)+'</p>').join('')
  const selected=()=>Array.from(document.querySelectorAll('#sample input:checked'),el=>result[+el.value])
  function total(){
   const list=selected()
   $('#totals').textContent=list.length+' nuevas · '+money(sum(list,t=>t.executions[0].net))+' neto · '+duplicates+' repetidas · '+warnings.length+' omitidas'
   $('#commitImport').disabled=!list.length
  }
  total();$('#sample').onchange=total
  $('#commitImport').onclick=()=>{
   const list=selected(),id=local.trades.reduce((n,t)=>Math.max(n,t.id+1),Date.now())
   list.forEach((t,j)=>local.trades.push({...t,id:id+j}))
   const prev=view.current;view.current=dest
   if(!persist()){local.trades.splice(-list.length);view.current=prev;return}
   range=0;month=monthOf(list.map(t=>t.date).sort().at(-1));weekStart=null;modal.close();go(1);toast(list.length+' operaciones importadas')
  }
 }
 $('#mapper').onchange=e=>preview(e.target.id==='col5')
 $('#defaultRisk').oninput=()=>preview(false)
 preview(true)
}
