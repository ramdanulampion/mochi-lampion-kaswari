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
async function navigate(name,selector){
 if(await page.locator('.burger').isVisible())await page.click('.burger')
 await page.getByRole('link',{name,exact:true}).click()
 await page.waitForSelector(selector)
 await page.waitForSelector('dialog',{state:'hidden'})
 if(await page.locator('nav [aria-current="page"]').textContent()!==name)throw Error('Wrong active page')
}
for(const [width,height] of [[1440,900],[390,844]]){
 await page.setViewportSize({width,height})
 await page.locator('.journey').scrollIntoViewIfNeeded()
 for(const [name,id] of [['Varian Rasa','rasa'],['Tentang Kami','cerita'],['FAQ','faq']]){
  await navigate(name,'#'+id)
  await page.waitForTimeout(950)
  const ok=await page.evaluate(id=>document.documentElement.scrollWidth<=innerWidth &&
   document.querySelector('header').getBoundingClientRect().bottom<=document.querySelector('#'+id+' .eyebrow').getBoundingClientRect().top,id)
  if(!ok)throw Error('Layout '+id+' '+width)
  await sharp(await page.screenshot()).resize(width>400?720:290).png().toFile(id+width+'.png')
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight))
  if(!await page.locator('header').evaluate(el=>el.getBoundingClientRect().top>=0))throw Error('Navbar hidden')
 }
 await page.goBack()
 await page.waitForSelector('#cerita')
 await page.goForward()
 await page.waitForSelector('#faq')
 await page.reload()
 await page.locator('summary').last().click()
 await page.waitForSelector('details[open]')
 await navigate('Beranda','#home')
 console.log(width,'Navigation OK')
}
await navigate('Varian Rasa','#rasa')
await page.getByLabel('Pilih Matcha',{exact:true}).click()
await page.getByText('Masukkan Keranjang',{exact:false}).click()
await page.keyboard.press('Escape')
await navigate('FAQ','#faq')
await page.click('.cart')
if(!(await page.locator('dialog').innerText()).includes('Matcha'))throw Error('Cart mismatch')
console.log('Cart OK')
}finally{await browser.close();server.httpServer.close()}
