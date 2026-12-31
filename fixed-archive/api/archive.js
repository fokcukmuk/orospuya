import { neon } from "@neondatabase/serverless"

const midnight = Date.parse("2027-01-01T00:00:00+03:00")

export default async function handler(req,res) {
 res.setHeader("Cache-Control","no-store")
 if(req.method!=="GET"&&req.method!=="POST")return res.status(405).json({error:"method"})
 if(req.method==="GET"&&Date.now()<midnight)return res.status(200).json({waiting:true,entries:[]})
 const databaseUrl=process.env.DATABASE_URL||process.env.POSTGRES_URL
 if(!databaseUrl)return res.status(503).json({error:"database not connected"})
 try{
  const sql=neon(databaseUrl)
  await sql`CREATE TABLE IF NOT EXISTS new_year_archive (
   id BIGSERIAL PRIMARY KEY,
   name TEXT NOT NULL,
   text TEXT NOT NULL,
   created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`
  if(req.method==="GET"){
   const entries=await sql`SELECT name, text FROM new_year_archive ORDER BY id ASC LIMIT 500`
   return res.status(200).json({waiting:false,entries})
  }
  const body=typeof req.body==="string"?JSON.parse(req.body):req.body
  const name=typeof body?.name==="string"?body.name.trim():""
  const text=typeof body?.text==="string"?body.text.trim():""
  if(!name||name.length>100||!text||text.length>100000)return res.status(400).json({error:"invalid entry"})
  await sql`INSERT INTO new_year_archive (name,text) VALUES (${name},${text})`
  return res.status(201).json({saved:true})
 }catch(error){
  return res.status(503).json({error:"archive unavailable"})
 }
}
