// MINIC Aura · cada composición mantiene una captura completa.
const backgrounds=["Remate","Mustang","Porsche","Naruto","Deku","Isagi","Sasuke","Gojo","Sukuna","Vegeta","Itachi","Lamborghini","Samurai"]
const stored=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
function remember(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{toast('Sin espacio para guardar esta preferencia');return false}}
const artCache=new Map()
async function loadArt(src){
 if(!src)throw Error('Falta la captura')
 if(!artCache.has(src)){
  if(artCache.size>=6)artCache.delete(artCache.keys().next().value)
  const im=new Image();im.src=src;artCache.set(src,im.decode().then(()=>im))
 }
 return artCache.get(src)
}
async function shareCard(t,o){
 const [bg,img,logo]=await Promise.all([loadArt(o.photo||'aura/'+o.bg+'.png'),loadArt(sharePics(t,o)[0]?.src),loadArt('minic.png'),document.fonts.ready])
 const c=document.createElement('canvas'),x=c.getContext('2d'),W=1600,P=22,iw=W-2*P
 const wanted=Math.min(1750,Math.round(iw*img.height/img.width)),format=Number(o.format)
 const lines=shareLines(t,o).map(([k,v])=>k==='Confluencias'?v:k+' · '+v)
 const wrapped=[]
 x.font='500 32px Inter'
 let line=''
 for(const word of lines.join('   /   ').split(/\s+/)){
  if(line&&x.measureText(line+' '+word).width>1150){wrapped.push(line);line=''}
  line+=(line?' ':'')+word
 }
 if(line)wrapped.push(line)
 if(wrapped.length>6){wrapped.length=6;wrapped[5]+='…'}
 const foot=Math.max(72,wrapped.length*42+42)
 const head=Math.max(o.height*16,Math.round(W*format)-wanted-foot)
 const ih=format?Math.min(wanted,Math.round(W*format)-head-foot):wanted
 c.width=W;c.height=head+ih+foot
 x.fillStyle='#09090d';x.fillRect(0,0,W,c.height)
 const w=Math.max(W*.78,head*bg.width/bg.height)*o.zoom/100,h=w*bg.height/bg.width
 x.save();x.beginPath();x.rect(0,0,W,head);x.clip()
 x.drawImage(bg,(W-w)*o.pan/100,(head-h)*o.y/100,w,h)
 x.fillStyle='rgba(0,0,0,'+o.dim/100+')';x.fillRect(0,0,W,head)
 const fade=x.createLinearGradient(0,0,W,0)
 fade.addColorStop(0,'#09090d');fade.addColorStop(.22,'#09090d');fade.addColorStop(.58,'#09090d00')
 x.fillStyle=fade;x.fillRect(0,0,W,head)
 const shade=x.createLinearGradient(0,head-90,0,head);shade.addColorStop(0,'#09090d00');shade.addColorStop(1,'#09090d');x.fillStyle=shade;x.fillRect(0,head-90,W,90)
 x.restore()
 function label(str,l,y,size,color='#fff',weight=600,max=560){
  x.font=weight+' '+size+'px Inter';x.fillStyle=color;x.fillText(str,l,y,max)
 }
 const base=head>950?head*.78:head/2+45,sz=Math.min(o.size*1.48,head*.36)
 label(t.sym+'  ·  '+t.side.toUpperCase(),56,base-sz-4,49)
 label(shareResult(t,{usd:false}),48,base,sz,t.r<0?'#ff7d90':t.r>0?'#64edbe':'#fff',750,590)
 label(dateLabel(t.date)+'  ·  '+t.time+' NY'+(o.usd?'   '+money(t.net):''),56,base+68,33,'#dddce3',500)
 const sc=Math.min(iw/img.width,ih/img.height),dw=img.width*sc
 x.save();x.beginPath();x.roundRect((W-dw)/2,head,dw,ih,o.radius);x.clip();x.drawImage(img,(W-dw)/2,head,dw,ih);x.restore()
 const y=c.height-foot/2+10
 wrapped.forEach((line,i)=>label(line,36,y+(i-(wrapped.length-1)/2)*42,32,'#efeef4',500,1170))
 x.drawImage(logo,W-306,y-35,48,48);label(o.signature||'MINIC Journal',W-248,y,29,'white',700,220)
 return c.toDataURL('image/png')
}
async function share(id){
 const t=all.find(t=>t.id===id)||project(-1).find(t=>t.id===id);if(!t)return
 nav('share:'+id,()=>share(id))
 shareCustom=null
 const ps=tradePics(t),defaults={bg:'Remate',height:30,zoom:100,pan:100,y:45,dim:5,size:100,radius:16,signature:'',format:0}
 const o={...defaults,...stored('aura',{}),...shareOpts()}
 if(!['entry','end'].includes(o.img))o.img='end'
 if(!backgrounds.includes(o.bg))o.bg='Remate'
 const fav=stored('auraFav',[])
 const controls=[['height','Altura',23,38],['zoom','Zoom',100,200],['pan','Horizontal',0,100],['y','Vertical',0,100],['dim','Oscuridad',0,90],['size','Tamaño del resultado',65,120],['radius','Esquinas de gráfica',0,60]]
 popup('Compartir trade',`<div class="studio"><div class="visual">
 <img id="sharePreview" class="preview shot" alt="Vista previa" hidden><p id="noShot">Elige o pega la gráfica del trade para continuar.</p>
 <div class="actions output"><button class="primary" id="copyImg">Copiar imagen</button><button class="border" id="pngSave">Guardar PNG</button><button id="copyAll">Copiar todo</button><button id="copyTxt">Copiar texto</button></div>
 </div><div class="adjust"><h3>Incluir en la tarjeta</h3><div id="shareOpts" class="actions">${shareFields.map(([k,l])=>`<label class="toggle"><input type="checkbox" data-k="${k}">${l}</label>`).join('')}</div>
 <h3>Gráfica del trade</h3> <div class="actions"><select id="shareImg" aria-label="Gráfica">${ps.length?'<option value="end">'+(ps.length>1?'Cierre':'Captura')+'</option>':''}${ps.length>1?'<option value="entry">Entrada</option>':''}<option value="custom">Otra captura</option></select>
 <button class="border" id="pickShare">Elegir archivo</button></div><input id="shareFile" hidden type="file" accept="image/*">

 <div class="artTools"><button popovertarget="artPicker" id="changeArt">Cambiar fondo</button></div>
 <div popover="auto" id="artPicker"> <div class="row"><h2>Elegir fondo</h2><button popovertarget="artPicker" popovertargetaction="hide" aria-label="Cerrar fondos">×</button></div><div id="gallery">${backgrounds.map(n=>`<button data-bg="${n}" title="${n}"><img src="aura/${n}.png" alt="${n}"></button>`).join('')}</div>
 <div class="actions"><button id="uploadBg" class="border">Subir fondo</button><input hidden type="file" accept="image/*" id="bgFile"><button id="favorite">☆ Guardar diseño</button></div>
 <div id="favorites" class="actions"></div>
</div>
  <details><summary>Diseño y encuadre</summary><input id="signature" placeholder="MINIC Journal · firma opcional" maxlength="24"><label>Formato<select id="cardStyle"><option value="0">Compacto</option><option value="1">Cuadrado</option><option value="1.25">Vertical 4:5</option><option value="1.77777778">Historia 9:16</option></select></label>
 ${controls.map(([k,l,a,b])=>`<label>${l}<input type="range" min="${a}" max="${b}" id="a-${k}"></label>`).join('')}</details>
 <details><summary>Enviar a otro journal</summary><p>El .minic incluye capturas, notas y dólares, aunque estén ocultos en la tarjeta.</p><button id="saveMinic" class="border">Guardar .minic</button></details></div></div>`)
 const preview=$('#sharePreview'),actions=[$('#copyImg'),$('#pngSave'),$('#copyAll')]
 let seq=0,png='',timer
 function sync(){
  $('#cardStyle').value=o.format;$('#signature').value=o.signature
  $('#shareImg').value=o.img==='custom'||!ps.length?'custom':ps.length===1?'end':o.img
  for(const [k] of controls)$('#a-'+k).value=o[k]
  for(const b of modal.querySelectorAll('[data-k]'))b.checked=o[b.dataset.k]
  $('#favorites').innerHTML=fav.map((f,i)=>`<button class="border" data-fav="${i}">★ ${safe(f.photo?'Propio':f.bg)} ${i+1}</button><button aria-label="Quitar favorito" data-del="${i}">×</button>`).join('')
 }
 function design(){return Object.fromEntries([...Object.keys(defaults),'photo',...shareFields.map(([k])=>k)].map(k=>[k,o[k]]))}
 function refresh(){
  const ticket=++seq;actions.forEach(b=>b.disabled=true)
  modal.querySelectorAll('[data-bg]').forEach(b=>b.classList.toggle('active',!o.photo&&b.dataset.bg===o.bg))
  remember('aura',design());remember('minic-share',{...Object.fromEntries(shareFields.map(([k])=>[k,o[k]])),img:o.img==='custom'?'end':o.img})
  clearTimeout(timer);timer=setTimeout(async()=>{
   try{
    const next=await shareCard(t,o)
    if(ticket!==seq||!preview.isConnected)return
    preview.src=png=next;preview.hidden=false;$('#noShot').hidden=true;actions.forEach(b=>b.disabled=false)
   }catch{if(ticket===seq&&preview.isConnected){preview.hidden=true;$('#noShot').hidden=false}}
  },65)
 }
 const picker=$('#artPicker')
 $('#gallery').onclick=e=>{const b=e.target.closest('[data-bg]');if(b){o.bg=b.dataset.bg;o.photo=null;o.zoom=100;o.pan=100;o.y=45;sync();refresh();picker.hidePopover()}}
 $('#favorite').onclick=()=>{if(remember('auraFav',[...fav,design()])){fav.push(design());sync()}}
 $('#favorites').onclick=e=>{const {fav:i,del:j}=e.target.dataset;if(i!=null)Object.assign(o,fav[i],{photo:fav[i].photo||null});else if(j!=null){fav.splice(j,1);remember('auraFav',fav)}sync();refresh();if(i!=null)picker.hidePopover()}
 $('#cardStyle').onchange=e=>{o.format=+e.target.value;refresh()}
 $('#signature').oninput=e=>{o.signature=e.target.value;refresh()}
 for(const [k] of controls)$('#a-'+k).oninput=e=>{o[k]=+e.target.value;refresh()}
 $('#shareOpts').onchange=e=>{o[e.target.dataset.k]=e.target.checked;refresh()}
 async function upload(f,bg){
  if(!f)return
  try{const src=await shrink(f,bg?1800:2500);if(!preview.isConnected)return
   if(bg){o.photo=src;o.zoom=100;o.pan=100;o.y=50;picker.hidePopover()}else{shareCustom=src;o.img='custom'}
   sync();refresh()
  }catch{alert('No se pudo leer la imagen.')}
 }
 $('#pickShare').onclick=()=>$('#shareFile').click();$('#shareFile').onchange=e=>upload(e.target.files[0],false)
 $('#uploadBg').onclick=()=>$('#bgFile').click();$('#bgFile').onchange=e=>upload(e.target.files[0],true)
 $('#shareImg').onchange=e=>{if(e.target.value==='custom'&&!shareCustom){sync();$('#shareFile').click();return}o.img=e.target.value;refresh()}
 modal.onpaste=e=>{if(e.clipboardData.files.length){e.preventDefault();upload(e.clipboardData.files[0],false)}}
 modal.onclose=()=>{modal.onpaste=null}
 preview.onclick=()=>{if(png&&!actions[0].disabled)zoom(png)}
 $('#pngSave').onclick=()=>{journalEvents.png({name:'MINIC-'+t.date+'-'+t.id+'.png',png}).catch(()=>alert('No se pudo guardar el PNG.'))}
 for(const id of ['copyAll','copyImg','copyTxt'])$('#'+id).onclick=async e=>{
  const b=e.currentTarget,old=b.textContent
  try{await journalEvents.copy({png:id==='copyTxt'?null:png,text:id==='copyImg'?null:shareText(t,o)});b.textContent='Copiado'}catch{b.textContent='No se pudo copiar'}
  setTimeout(()=>b.textContent=old,1300)
 }
 $('#saveMinic').onclick=()=>saveMinic(t)
 sync();refresh()
}
function dateFilter(){
 showSettings('Periodo de análisis',`<form class="fields"><label>Desde<input id="from" type="date" required max="${end}" value="${customInterval?.[0]||iso(MS-6*DAY)}"></label><label>Hasta<input id="until" type="date" required max="${end}" value="${customInterval?.[1]||end}"></label><small class="wide">Filtra métricas, rendimiento y operaciones. El calendario conserva el mes completo.</small><button class="primary wide">Aplicar</button></form>`)
 $('#preferences form').onsubmit=e=>{e.preventDefault();const a=$('#from').value,b=$('#until').value;if(a>b)return alert('Revisa el orden de las fechas.');customInterval=[a,b];month=monthOf(b);pref.close();render()}
}
const blockNames=['Calendario','Rendimiento','Por modelo','Últimas operaciones']
const metricNames=['Resultado neto','Acierto','Profit factor','Trades','Media por trade','Drawdown máximo']
const tips=['','Ganadoras entre operaciones sin contar empates','Ganancias brutas divididas entre pérdidas brutas','Una decisión con varias réplicas cuenta una vez','Resultado neto entre decisiones','Mayor caída desde un máximo en el periodo seleccionado']
function dashboard(){
 const v=local.dashboard||{}
 return {order:Array.isArray(v.order)&&[0,1,2,3].every(n=>v.order.includes(n))&&v.order.length===4?v.order:[0,1,2,3],off:Array.isArray(v.off)?v.off:[],metrics:Array.isArray(v.metrics)&&v.metrics.length===3&&v.metrics.every(n=>[1,2,3,4,5].includes(n))?v.metrics:[1,3,5]}
}
function settingsHome(nav){
 let d=dashboard()
 function draw(){
 showSettings('Ajustes',nav+`<h3>Resumen</h3><p class="quiet">Activa y ordena los bloques.</p>${d.order.map((n,i)=>`<div class="manageRow"><label class="toggle" style="flex:1"><input type="checkbox" data-block="${n}" ${d.off.includes(n)?'':'checked'}>${blockNames[n]}</label><button data-move="${i}" aria-label="Subir ${blockNames[n]}" ${i?'':'disabled'}>↑</button><button data-move="${i}" aria-label="Bajar ${blockNames[n]}" ${i===3?'disabled':''}>↓</button></div>`).join('')}
 <h3>Junto al resultado neto</h3>${d.metrics.map((n,i)=>`<select aria-label="Métrica ${i+1}" data-stat="${i}">${metricNames.map((m,k)=>k?`<option value="${k}" ${n===k?'selected':''}>${m}</option>`:'').join('')}</select>`).join('')}
 <div class="actions"><button id="resetDash">Restablecer</button><button onclick="backups()">Respaldos</button><button onclick="pref.close();checkUpdates()">Actualizaciones</button></div>`)
 function apply(){local.dashboard=d;saveSettings();render();draw()}
 for(const b of pref.querySelectorAll('[data-move]'))b.onclick=()=>{const i=+b.dataset.move,j=i+(b.textContent==='↑'?-1:1);[d.order[i],d.order[j]]=[d.order[j],d.order[i]];apply()}
 for(const b of pref.querySelectorAll('[data-block]'))b.onchange=()=>{const n=+b.dataset.block;d.off=b.checked?d.off.filter(x=>x!==n):[...d.off,n];if(d.off.length===4){b.checked=true;d.off.pop();return}apply()}
 for(const b of pref.querySelectorAll('[data-stat]'))b.onchange=()=>{const i=+b.dataset.stat,j=d.metrics.indexOf(+b.value);if(j>=0)d.metrics[j]=d.metrics[i];d.metrics[i]=+b.value;apply()}
 $('#resetDash').onclick=()=>{delete local.dashboard;saveSettings();render();manage(5)}
 }
 draw()
}
function organize(){
 const root=$('#view'),d=dashboard(),nodes=[$('#cal'),$('#chart'),$('#strategies').closest('section'),root.lastElementChild]
 for(const i of d.order){const node=nodes[i];node.hidden=d.off.includes(i);node.style.setProperty('display',node.hidden?'none':'', 'important');root.append(node)}
 root.classList.toggle('customGrid',d.order.join()!=='0,1,2,3'||!!d.off.length)
 if(!nodes[0].hidden)calendar()
 if(!nodes[1].hidden)plot()
}
function previews(){
 let tip=$('#peek')
 if(!tip){tip=document.createElement('div');tip.id='peek';document.body.append(tip)}
 tip.hidden=true
 for(const d of document.querySelectorAll('.day[data-date]')){
  function show(){
   const list=all.filter(t=>t.date===d.dataset.date),net=sum(list,value)
   tip.innerHTML=`<div class="row"><b>${dateLabel(d.dataset.date)} · ${list.length} ${list.length===1?'trade':'trades'}</b><b class="${sign(net)}">${fmt(net)}</b></div>`+list.slice(0,7).map(t=>`<div class="row"><small>${t.time}</small><span>${safe(t.sym)} · ${t.side}</span><b class="${sign(value(t))}">${fmt(value(t))}</b></div>`).join('')+(list.length>7?'+'+(list.length-7)+' más':'')
   tip.hidden=false
   const box=d.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight
   tip.style.left=Math.max(8,Math.min(innerWidth-w-8,box.right+9))+'px'
   tip.style.top=Math.max(6,Math.min(innerHeight-h-8,innerWidth<600?box.top-h-5:box.top))+'px'
  }
  d.onmouseenter=d.onfocus=show;d.onmouseleave=d.onblur=d.onpointerdown=()=>tip.hidden=true
 }
}
addEventListener('scroll',()=>{const tip=document.querySelector('#peek');if(tip)tip.hidden=true},true)
function searchTrades(){
 const table=$('#view table');if(!table)return
 const field=document.createElement('input');field.type='search';field.placeholder='Buscar en el periodo por fecha, activo, modelo, cuenta o nota…';field.setAttribute('aria-label','Buscar trades')
 table.before(field)
 const count=document.createElement('small');table.before(count)
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const keys=[...rows].reverse().map(t=>normalize([t.date,dateLabel(t.date),t.sym,t.side,setups[t.k],scenarios[t.sc],t.note,...tagNames(t),...t.legs.map(e=>books()[e.account].name)].join(' ')))
 field.oninput=()=>{let n=0;Array.from(table.tBodies[0].rows).forEach((tr,i)=>{tr.hidden=!normalize(field.value).split(/\s+/).every(q=>keys[i]?.includes(q));if(!tr.hidden)n++});count.textContent=n+' resultados'}
}
function executionReport(){
 if(!rows.length)return ''
 const maps=['Hora NY','Orden del trade','Después de','Confluencias','Ejecución'].map(()=>new Map())
 let date,prev,index=0,high=0,total=0,giveback=0
 function add(i,k,t){if(!maps[i].has(k))maps[i].set(k,[]);maps[i].get(k).push(t)}
 for(const t of rows){
  if(date!==t.date){giveback+=high-total;date=t.date;index=high=total=0;prev=null}
  total+=value(t);high=Math.max(high,total)
  add(0,t.time.slice(0,2)+':00',t);add(1,++index>=4?'4.º o posterior':index+'.º',t)
  if(prev)add(2,prev.r>0?'Ganancia':prev.r<0?'Pérdida':'Empate',t)
  add(3,tagNames(t).sort().join(' + ')||'Sin confluencias',t);add(4,reviewLabels[t.review],t);prev=t
 }
 giveback+=high-total
 return '<section class="panel full"><h2>Ejecución</h2><p class="caption">Caída acumulada desde los máximos diarios al cierre · '+fmt(giveback)+' (incluye días negativos desde cero).</p>'+maps.map((m,i)=>`<details class="report"><summary>${['Hora NY','Orden del trade','Resultado anterior del día','Combinación de confluencias','Calificación'][i]}</summary>${[...m].sort(([a],[b])=>String(a).localeCompare(b)).map(([k,list])=>{
 const closed=list.filter(t=>t.r),v=sum(list,value)
 return `<button class="entry" onclick="${drill(k,list)}"><span>${safe(k)}<small>${list.length} trades · Acierto ${closed.length?(100*closed.filter(t=>t.r>0).length/closed.length).toFixed(1)+'%':'—'}</small></span><b class="${sign(v)}">${fmt(v)}</b></button>`
 }).join('')||'Sin muestra'}</details>`).join('')+'</section>'
}
function progress(i){
 const a=books()[i],f=a.fund
 if(!f)return ''
 const x=computeFunding(project(i),f),pct=f.target?Math.max(0,x.net/f.target*100):0
 const balances=f.ddMode==='eod'?[...x.days.values()].map(n=>n/100):project(i).filter(t=>t.date>=f.start).map(cash)
 let peak=0,v=0,low=Infinity
 for(const n of balances){v+=n;if(f.ddMode!=='static')peak=Math.max(peak,v);low=Math.min(low,v-peak)}
 return `<div class="dd"><div class="row"><small>${f.personal?'Personal':f.funded?'Fondeada':'Evaluación'} · ${f.target?usd(f.target):'Ciclo'}</small><b>${f.target?pct.toFixed(1)+'%':money(x.net)}</b></div>
 ${f.target?'<div class="gauge"><i style="width:'+Math.min(100,pct)+'%"></i></div>':''}
 <small>${x.missing?'Faltan '+usd(x.missing)+' de neto · ':''}${x.count} días válidos${f.days?' / '+f.days:''}</small>
 ${f.buffer?'<p class="caption">Margen estimado '+usd(f.buffer+x.net-peak)+' · '+({static:'Estático',eod:'EOD',trail:'Trailing'})[f.ddMode]+(low<=-f.buffer?' · Límite tocado':'')+' · Solo cierres del ciclo</p>':''}
 ${f.withdrawGoal?'<p>Retiro · '+usd(f.paid)+' / '+usd(f.withdrawGoal)+'</p>':''}</div>`
}
function series(i){
 const a=books()[i],events=project(i).map(t=>({date:t.date,net:cash(t)})).concat(a.flows||[]).sort((x,y)=>x.date.localeCompare(y.date))
 let net=0,flow=0,peak=0
 return events.map(e=>{net+=e.net||0;flow+=e.amount||0;peak=Math.max(peak,net);return {date:e.date,values:[(a.initial??0)+net+flow,net,net-peak]}})
}
function evolution(i,k=0,days=0){
 const a=books()[i],data=series(i)
 if(a.initial==null&&k===0)k=1
 showSettings(a.name,`<div class="chooseRow">${['Balance','P&L','Drawdown'].map((s,j)=>btn(s,'evolution('+i+','+j+','+days+')',k===j,j===0&&a.initial==null?'disabled':'')).join('')}</div>
 <div class="chooseRow">${[7,30,90,0].map(n=>btn(n?n+'D':'Todo','evolution('+i+','+k+','+n+')',n===days)).join('')}</div>
 <div class="row" id="pointValue"></div><canvas id="historyLine" width="1000" height="440" style="width:100%;touch-action:pan-y"></canvas><small>${a.initial==null?'Define el balance inicial para ver el saldo. ':''}Balance con movimientos al cierre del día. P&L y drawdown excluyen movimientos. Cada punto representa un cierre o movimiento.</small>`)
 const c=$('#historyLine'),x=c.getContext('2d'),start=days?iso(MS-(days-1)*DAY):''
 const before=data.filter(p=>p.date<start).at(-1)
 const points=[{date:'Inicio',values:before?.values||[a.initial||0,0,0]},...data.filter(p=>p.date>=start)]
 const vs=points.map(p=>p.values[k]),lo=Math.min(...vs),hi=Math.max(...vs)
 function draw(j){
  x.clearRect(0,0,1000,440);x.lineWidth=5;x.strokeStyle=k===2?'#ee6373':'#16b08b';x.beginPath()
  const X=n=>22+n*956/Math.max(1,vs.length-1),Y=v=>hi===lo?220:390-335*(v-lo)/(hi-lo)
  vs.forEach((v,n)=>x.lineTo(X(n),Y(v)));x.stroke()
  x.fillStyle=x.strokeStyle;x.beginPath();x.arc(X(j),Y(vs[j]),10,0,Math.PI*2);x.fill()
  $('#pointValue').innerHTML='<small>'+safe(points[j].date)+'</small><h2>'+usd(vs[j])+'</h2>'
 }
 c.onpointermove=c.onpointerdown=e=>draw(Math.max(0,Math.min(vs.length-1,Math.round((e.offsetX/c.clientWidth*1000-22)/956*(vs.length-1)))))
 draw(vs.length-1)
}
function surface(){
 const r=document.documentElement
 for(const [key,v] of [['--accent',/^#[0-9a-f]{6}$/i.test(local.accent)?local.accent:null],['--blur',local.blurAmount!=null?Number(local.blurAmount)+'px':null],['--surface',local.opacity?'color-mix(in srgb,var(--card) '+Number(local.opacity)+'%,transparent)':null]])r.style.setProperty(key,v)
 r.classList.toggle('tint',!!local.accent)
}
function tradeUndo(id){
 const t=structuredClone(local.trades.find(t=>t.id===id)),review=local.reviews[id],reason=local.reasons[id]
 return msg=>{
  const after=JSON.stringify(local.trades.find(t=>t.id===id))
  toast(msg);clearTimeout(timer)
  const el=$('#toast'),b=document.createElement('button');b.textContent='Deshacer';el.append(b)
  timer=setTimeout(()=>el.hidden=true,10000)
  b.onclick=()=>{
   const i=local.trades.findIndex(t=>t.id===id)
   if(after!==JSON.stringify(local.trades[i]))return toast('El trade ya cambió')
   if(i<0)local.trades.push(t);else local.trades[i]=t
   if(review!=null)local.reviews[id]=review
   if(reason!=null)local.reasons[id]=reason
   const ok=persist();render();toast(ok?'Cambio deshecho':'No se pudo guardar')
  }
 }
}
function bindDraft(form,state,restore){
 const key='draft-'+mode+'-'+view.current,prev=stored(key,null),main=$('#mainAcct')
 let saved=false
 function setFields(obj){
  for(const [k,v] of Object.entries(obj)){
   const el=form.elements.namedItem(k)
   if(!el||el.type==='file'||el.tagName==='SELECT'&&![...el.options].some(o=>o.value===v))continue
   el.value=v
  }
 }
 setFields(stored('last-'+mode,{}))
 function save(){
  if(saved||!form.isConnected)return
  const legs=Array.from(form.querySelectorAll('.leg.checked'),r=>[r.dataset.id,r.querySelector('.size').value,r.querySelector('.profit').value])
  remember(key,{...state(),net:$('#net').value,fields:Object.fromEntries(new FormData(form)),legs,account:main.value,tags:chosenTags()})
 }
 if(prev){
  const row=document.createElement('div');row.className='wide actions'
  row.innerHTML='<button type="button" class="border">Recuperar borrador</button><button type="button">Descartar</button>';form.prepend(row)
  row.lastChild.onclick=()=>{localStorage.removeItem(key);row.remove()}
  row.firstChild.onclick=()=>{
   if([...main.options].some(o=>o.value===prev.account)){main.value=prev.account;main.onchange()}
   setFields(prev.fields);reviewToggle();restore(prev)
   for(const b of form.querySelectorAll('[data-tag]'))b.setAttribute('aria-pressed',prev.tags.includes(+b.dataset.tag))
   for(const [id,size,net] of prev.legs){
    const r=[...form.querySelectorAll('.leg')].find(r=>r.dataset.id===id);if(!r)continue
    r.querySelector('input').click();r.querySelector('.size').value=size;r.querySelector('.profit').value=net;r.querySelector('.profit').dispatchEvent(new Event('input',{bubbles:true}))
   }
   form.querySelectorAll('details').forEach(d=>d.open=true);row.remove()
  }
 }
 form.addEventListener('input',save)
 form.addEventListener('click',e=>{if(e.target.closest('[data-tag],#preview button,#inputUnits button'))save()})
 const obs=new MutationObserver(()=>{if(!$('#preview')?.textContent.includes('Procesando'))save()})
 obs.observe($('#preview'),{childList:true})
 return v=>{saved=true;obs.disconnect();localStorage.removeItem(key);remember('last-'+mode,{sym:v.sym,side:v.side})}
}
