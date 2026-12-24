import sharp from 'sharp'
for (const name of ['kacang','matcha','cokelat']){
const img=sharp('assets/'+name+'.png')
await img.clone().webp({quality:92}).toFile('public/'+name+'.webp')
await img.extract({left:660,top:215,width:660,height:530}).resize(200,200).webp().toFile('public/'+name+'-small.webp')
}
