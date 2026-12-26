import {defineConfig} from 'vite'
import {mkdirSync} from 'node:fs'
import {votesHandler} from './server/votes.js'
async function localVotes(server){
 const {DatabaseSync}=await import('node:sqlite')
 mkdirSync('node_modules/.cache',{recursive:true})
 const db=new DatabaseSync('node_modules/.cache/lampion-votes.sqlite')
 db.exec('CREATE TABLE IF NOT EXISTS votes(voter TEXT, id TEXT, PRIMARY KEY(voter,id))')
 const handler=votesHandler({
  set(voter,id,selected){db.prepare(selected?'INSERT OR IGNORE INTO votes VALUES(?,?)':'DELETE FROM votes WHERE voter=? AND id=?').run(voter,id)},
  read(voter){return {selected:db.prepare('SELECT id FROM votes WHERE voter=?').all(voter).map(x=>x.id),counts:Object.fromEntries(db.prepare('SELECT id,count(*) AS n FROM votes GROUP BY id').all().map(x=>[x.id,x.n]))}}
 },false)
 server.middlewares.use('/api/favorites',handler)
 server.httpServer?.once('close',()=>db.close())
}
export default defineConfig({plugins:[{name:'local-favorites',configureServer:localVotes,configurePreviewServer:localVotes}]})
