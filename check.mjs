import {chromium} from 'playwright-core'
import sharp from 'sharp'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:4185}})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
const page=await browser.newPage()
page.on('pageerror',e=>console.log(e))
page.setDefaultTimeout(4000)
await page.goto(process.argv.includes('--offline')?new URL('./Mochi Lampion.html',import.meta.url).href:server.resolvedUrls.local[0],{waitUntil:'networkidle'})
for(const [width,height] of [[1440,900],[390,844]]){
 await page.setViewportSize({width,height})
 await page.evaluate(()=>scrollTo(0,0))
 await page.waitForTimeout(650)
 await sharp(await page.screenshot({fullPage:false})).resize(width>400?960:340).png().toFile('check'+width+'.png')
 console.log(await page.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('.journey').className]))
 for(const id of ['journey','rasa','cerita','faq']){
  await page.evaluate(id=>{const el=document.querySelector(id==='journey'?'.journey':'#'+id); scrollTo(0,el.offsetTop+(id==='journey'?.9*(el.offsetHeight-innerHeight):0))},id)
  await page.waitForTimeout(1150)
  await sharp(await page.screenshot()).resize(width>400?720:290).png().toFile(id+width+'.png')
 }
 await page.evaluate(()=>scrollTo(0,0))
}
for(const s of ['Cokelat','Pesan Sekarang','Tambah','Masukkan Keranjang','Lanjut Pesan']){
 await page.getByRole('button',{name:s,exact:s==='Cokelat'}).click()
}
console.log(await page.locator('dialog').innerText())
await page.keyboard.press('Escape')
await page.getByLabel('Pilih Matcha',{exact:true}).click()
await page.getByText('Masukkan Keranjang',{exact:false}).click()
if(!(await page.locator('dialog').innerText()).includes('90.000')) throw Error('Cart mismatch')
await page.keyboard.press('Escape')
await page.locator('summary').last().click()
console.log('FAQ',await page.locator('details[open]').count())
}finally{await browser.close();server.httpServer.close()}







