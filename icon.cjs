const fs=require('node:fs')
const {chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'msedge'})
 try{
 const page=await browser.newPage()
 const src='data:image/svg+xml;base64,'+fs.readFileSync('minic.svg').toString('base64')
 const sizes=[16,24,32,48,64,128,256,1024]
 const png=[]
 for(const n of sizes){
 const data=await page.evaluate(async({src,n})=>{
  const img=new Image();img.src=src;await img.decode()
  const c=document.createElement('canvas');c.width=c.height=n
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,n,n)
  return c.toDataURL().split(',')[1]
 },{src,n})
 png.push(Buffer.from(data,'base64'))
 }
 fs.writeFileSync('minic.png',png.pop())
 const header=Buffer.alloc(6+16*png.length)
 header.writeUInt16LE(1,2);header.writeUInt16LE(png.length,4)
 let offset=header.length
 png.forEach((b,i)=>{
  const p=6+i*16;header[p]=header[p+1]=sizes[i]%256
  header.writeUInt16LE(1,p+4);header.writeUInt16LE(32,p+6)
  header.writeUInt32LE(b.length,p+8);header.writeUInt32LE(offset,p+12);offset+=b.length
 })
 fs.writeFileSync('minic.ico',Buffer.concat([header,...png]))
 }finally{await browser.close()}
})()
