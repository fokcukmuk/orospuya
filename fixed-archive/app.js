const questions = [
["Ilk tanistigimizda benim hakkimda ne dusunmustun?","Beni uc kelimeyle nasil tanimlarsin?","Sence en belirgin ozelligim ne?","Beni hangi sarkiyla eslestirirdin?","Sence beni en kolay ne guldurur?","Benimle ilgili en garip buldugun sey ne?","Sence en cok hangi konuda inatciyim?","Beni bir karaktere benzetseydin kim olurdu?","Birlikte kesinlikle yapmamiz gereken bir sey ne?","Sence en cok hangi konuda benziyoruz?","Sence hangi konuda tamamen farkliyiz?","Benimle konusurken en cok neyi seviyorsun?","Beni dusununce aklina gelen ilk sey ne?","Sence gelecek yil hala konusuyor olur muyuz?","Bana soylemek isteyip de soylemedigin bir sey var mi?"],
["Sence benim ilk izlenimim nasildi?","Beni uc kelimeyle tanimlasan ne derdin?","Sence en cok hangi konuda sacmaliyorum?","Benim en komik huyum ne?","Sence en cok neye sinirleniyorum?","Beni hangi sarkiyla eslestirirdin?","Sence en cok neyi onemsiyorum?","Birlikte yasadigimiz en akilda kalici an neydi?","Sence birbirimizi ne kadar iyi taniyoruz?","Benden ogrendigin bir sey oldu mu?","Sence ikimizden hangisi daha inatci?","Hangimiz daha cok konusuyor?","Hangimiz duygularini daha kolay belli ediyor?","Bir yil sonra ikimizin nasil olacagini dusunuyorsun?","Bana bir sey soyleyebilecek olsan ne soylerdin?"]];
const titles=["BENIM GOZUMDEN SEN","SENIN GOZUNDEN BEN"];

const prompts=["sana daha once soylemedigim bir sey","birlikte yaptigimiz bir sey","yeni yil icin bir tahmin","gelecek yil hatirlamak istedigim bir sey"]
const key="between-us-books-v2"
let publishedEntries=[]
let archiveMessage=""
async function loadPublished(){
 if(!/^https?:$/.test(location.protocol))return
 try{
  const response=await fetch("./api/archive",{cache:"no-store"})
  if(!response.ok){archiveMessage="web arsivi baglanamadi";return}
  const result=await response.json()
  publishedEntries=Array.isArray(result.entries)?result.entries:[]
  archiveMessage=result.waiting?"gece yarisi bekleniyor":""
  if(page==="reveal")render()
 }catch(e){archiveMessage="web arsivi baglanamadi"}
}
async function submitArchive(status){
 if(!/^https?:$/.test(location.protocol)){status.textContent="web sitesinden acman gerekiyor";return}
 if(!confirm("cevaplarin gece yarisi herkese acik arsivde gorunecek devam edilsin mi"))return
 status.textContent="gonderiliyor"
 try{
  const response=await fetch("./api/archive",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:data.names[0],text:formatBook(0)})})
  if(!response.ok){
   status.textContent=response.status===404?"api bulunamadi siteyi yeniden deploy et":response.status===503?"veritabani baglantisini kontrol et":"gonderilemedi tekrar dene"
   return
  }
  status.textContent="web arsivine kaydedildi"
 }catch(e){status.textContent="gonderilemedi tekrar dene"}
}

function blankBook(){return {answers:[{},{}],note:"",done:false,quizDone:false}}
let data={books:[blankBook()],names:["not defterim"]}
try{
 const saved=localStorage.getItem(key)
 if(saved)data=JSON.parse(saved)
 else{
  const old=JSON.parse(localStorage.getItem("between-us-local-v1")||"null")
  if(old){
   data.books[0]={answers:old.answers||[{},{}],note:(old.letters||[]).filter(Boolean).join("\n\n"),done:!!old.letterDone,quizDone:!!old.submitted?.every(Boolean)}
   if(old.profiles)data.names=old.profiles.map((p,i)=>p.name||"defter "+(i+1))
  }
 }
}catch(e){}
let page=typeof location!=="undefined"&&location.pathname.endsWith("/preview.html")?"reveal":"home",person=0,section=0,index=0
const main=document.getElementById("main")
function el(tag,cls,txt){
 const n=document.createElement(tag)
 if(cls)n.className=cls
 if(txt!==undefined)n.textContent=txt
 return n
}
function action(txt,fn){
 const b=el("button","action")
 b.type="button"
 b.append(el("span","",txt))
 b.onclick=fn
 return b
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(data))}
 catch(e){const msg=el("p","notice","bu cihazda kaydedilemedi");main.append(msg)}
 profiles()
}
function go(p){
 page=p
 document.querySelectorAll("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===p))
 render()
}
document.querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>go(b.dataset.page))
function paper(title,cls="panel"){
 const p=el("section",cls)
 p.append(el("h2","",title))
 main.append(p)
 return p
}
function art(src,cls,alt=""){
 const img=el("img",cls)
 img.src="assets/pictures/"+src
 img.alt=alt
 return img
}
function profiles(){
 const box=document.getElementById("profiles")
 box.replaceChildren()
 data.books.slice(0,1).forEach((book,i)=>{
  const row=el("div","profile")
  row.append(art("442377piybrqdxh.png","profile-portrait"))
  const info=el("div")
  info.style.flex="1"
  info.append(el("strong","",data.names[i]),el("small","",book.done?"not tamamlandi":"not taslagi"))
  const count=book.answers.reduce((sum,a)=>sum+Object.values(a).filter(v=>String(v).trim()).length,0)
  const bar=el("div","progress")
  const fill=el("i")
  fill.style.width=Math.min(100,Math.round((count+(book.done?1:0))/31*100))+"%"
  bar.append(fill)
  info.append(bar)
  row.append(info)
  box.append(row)
 })
}
function makeScene(){
 const panel=el("section","home-scene")
 const scene=el("div","scene")
 scene.append(art("250613gtkcxukob.png","scene-image","anime karakteri"))
 const note=el("div","scene-copy")
 note.append(el("div","welcome-line","hos geldin"),el("p","","anketler ve not defterim burada"),el("p","","acilis icin 1 ocak gece yarisini bekliyoruz"),art("871655gylhfzksv.png","scene-name","Noumi Kudryavka"))
 const stickers=el("div","hero-stickers")
 stickers.append(art("572136nqzfsylui.gif","hero-stamp"),art("317921srsqnxioy.gif","hero-stamp"))
 note.append(stickers)
 scene.append(note)
 panel.append(scene)
 return panel
}
function home(){
 main.append(makeScene())
 const lower=el("div","home-columns")
 const log=el("section","paper home-panel log")
 log.append(el("h2","","guncellemeler"),el("div","log-date","31 12 2026"))
 const logBody=el("div","log-body")
 logBody.append(art("442377piybrqdxh.png","log-portrait","anime portre"))
 const logText=el("div")
 logText.append(el("p","","not defterim ve anketler burada"),el("p","","taslaklarini sonra duzenleyebilirsin"))
 logBody.append(logText)
 log.append(logBody)
 const pages=el("section","paper home-panel pages-list")
 pages.append(el("h2","","sayfalar"))
 const links=[["942175yhykcwfuy.png","anketler","quiz"],["743426ratvibprc.png","not defterim","letters"]]
 links.forEach(([src,label,dest])=>{
  const row=el("button","page-link")
  row.type="button"
  row.append(art(src,"page-badge"),el("span","",label))
  row.onclick=()=>go(dest)
  pages.append(row)
 })
 pages.append(action("defter adi",editNames))
 const sendStatus=el("p","status","cevaplar gece yarisi herkese acik olacak")
 pages.append(action("web arsivine gonder",()=>submitArchive(sendStatus)),sendStatus)
 lower.append(log,pages)
 main.append(lower)
 const gallery=el("section","paper home-panel portrait-gallery")
 const row=el("div","gallery-row")
 for(const src of ["442377piybrqdxh.png","314948jjqqicpso.png","307130wdlgqftlq.png"]){
  const frame=el("figure","gallery-frame")
  frame.append(art(src,"gallery-image","anime portre"))
  row.append(frame)
 }
 gallery.append(row)
 main.append(gallery)
}
function editNames(){
 const p=paper("defter adi")
 data.names.slice(0,1).forEach((name,i)=>{
  const label=el("label","","defter "+(i+1))
  const input=el("input","field")
  input.value=name
  input.maxLength=32
  input.oninput=()=>{data.names[i]=input.value||"defter "+(i+1);save()}
  label.append(input)
  p.append(label)
 })
 p.append(action("geri",()=>go("home")))
}
function formatBook(i){
 const book=data.books[i]
 const lines=[data.names[i],"","anketler"]
 questions.forEach((group,s)=>{
  lines.push("",titles[s])
  group.forEach((q,n)=>{
   const answer=String(book.answers[s][n]||"").trim()
   lines.push(String(n+1)+" "+q,answer||"bos","")
  })
 })
 lines.push("not defteri","",book.note.trim()||"bos")
 return lines.join("\n")
}
async function shareBook(i,status){
 if(Date.now()<Date.parse("2027-01-01T00:00:00+03:00")){status.textContent="gece yarisini bekle";return}
 const text=formatBook(i)
 if(navigator.share){
  try{
   await navigator.share({title:"anketler ve not defteri",text})
   status.textContent="paylasim tamamlandi"
   return
  }catch(e){
   if(e.name==="AbortError"){status.textContent="paylasim iptal edildi";return}
  }
 }
 const blob=new Blob([text],{type:"text/plain;charset=utf-8"})
 const link=document.createElement("a")
 const url=URL.createObjectURL(blob)
 link.href=url
 link.download="anket-ve-notlar.txt"
 document.body.append(link)
 link.click()
 link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),1000)
 status.textContent="metin dosyasi indiriliyor"
}
function letters(){
 const p=paper("not defterim")
 const book=data.books[person]
 p.append(el("h3","",data.names[person]))
 const sel=el("select","field")
 sel.append(el("option","","yazma ipucu sec"))
 prompts.forEach(t=>sel.append(el("option","",t)))
 const input=el("textarea","field letter")
 input.placeholder="buraya yazabilirsin"
 input.value=book.note
 input.setAttribute("aria-label","not")
 const status=el("p","status",book.done?"tamamlandi":"taslak bu cihazda saklanir")
 input.oninput=()=>{book.note=input.value;book.done=false;save();status.textContent="taslak kaydedildi"}
 sel.onchange=()=>{input.placeholder=sel.selectedIndex?prompts[sel.selectedIndex-1]:"buraya yazabilirsin"}
 p.append(sel,input,status,action("tamamla",()=>{if(!book.note.trim()){input.focus();return}book.done=true;save();status.textContent="tamamlandi"}),action("gece yarisi tumunu gonder",()=>shareBook(person,status)))
}
function quiz(){
 const p=paper(titles[section].toLowerCase())
 const book=data.books[person]
 p.append(el("p","tag",data.names[person]+" soru "+String(index+1)+" / 15"))
 const bar=el("div","progress")
 const fill=el("i")
 fill.style.width=((index+1)/15*100)+"%"
 bar.append(fill)
 p.append(bar,el("h3","prompt",questions[section][index]))
 const input=el("textarea","field")
 input.rows=index%3===0?5:3
 input.placeholder="aklina geleni yaz"
 input.value=book.answers[section][index]||""
 const status=el("p","status","taslak bu cihazda saklanir")
 input.oninput=()=>{book.answers[section][index]=input.value;book.quizDone=false;save();status.textContent="taslak kaydedildi"}
 p.append(input,status)
 if((section===0&&index===13)||(section===1&&index===8)){
  const row=el("div","actions")
  const choices=section===0?["evet","belki","hayir"]:["cok iyi","biraz","daha taniyoruz"]
  choices.forEach(c=>row.append(action(c,()=>{input.value=c;input.dispatchEvent(new Event("input"))})))
  p.append(row)
 }
 const row=el("div","actions")
 row.append(action("onceki",()=>{
  if(index>0)index--
  else if(section>0){section--;index=14}
  else{go("home");return}
  render()
 }),action("atla",next))
 if(section===1&&index===14)row.append(action("tamamla",()=>{book.quizDone=true;save();status.textContent="tamamlandi"}))
 else row.append(action("sonraki",next))
 p.append(row,action("gece yarisi tumunu gonder",()=>shareBook(person,status)))
}
function next(){
 if(index<14)index++
 else if(section===0){section=1;index=0}
 render()
}
let previewMode=typeof location!=="undefined"&&location.pathname.endsWith("/preview.html")
function archiveCard(entry){
 const card=el("article","archive-card")
 const head=el("header","archive-card-head")
 head.append(art("442377piybrqdxh.png","archive-avatar",""),el("h3","",entry.name))
 card.append(head)
 const lines=String(entry.text||"").split("\n")
 const markers=new Map()
 questions.forEach(group=>group.forEach((q,n)=>markers.set(String(n+1)+" "+q,q)))
 let current=null,body=[],found=false
 function finish(){
  const answer=body.join("\n").trim()
  if(current&&answer&&answer!=="bos"){current.append(el("p","archive-answer",answer));card.append(current)}
  current=null;body=[]
 }
 for(const raw of lines){
  const line=raw.trim()
  if(titles.includes(line)||line==="not defteri"){
   finish()
   card.append(el("h4","archive-section",line.toLowerCase()))
   found=true
   if(line==="not defteri"){current=el("div","archive-question")}
  }else if(markers.has(line)){
   finish()
   current=el("div","archive-question")
   current.append(el("p","archive-label",markers.get(line)))
   found=true
  }else if(current){body.push(raw)}
 }
 finish()
 if(!found)card.append(el("p","archive-answer",entry.text))
 return card
}
function sampleArchive(){
 const list=el("div","archive-grid")
 const examples=[
  {name:"yuzu",text:["anketler",titles[0],"1 "+questions[0][0],"cok eglenceli biri oldugunu dusunmustum","","2 "+questions[0][1],"komik  merakli  nazik","","not defteri","gelecek yil daha cok oyun oynayalim"].join("\n")},
  {name:"mika",text:["anketler",titles[0],"1 "+questions[0][0],"anime seviyoruz diye konusmustuk","","not defteri","yil sonu icin guzel bir ani olsun"].join("\n")}
 ]
 examples.forEach(entry=>list.append(archiveCard(entry)))
 return list
}
function reveal(){
 const p=paper("arsiv")
 const arrived=Date.now()>=Date.parse("2027-01-01T00:00:00+03:00")
 const stage=el("div","reveal-stage")
 const copy=el("div","reveal-copy")
 copy.append(el("div","reveal-kicker","1 ocak 2027"),el("h3","",arrived?"mutlu yillar":"gece yarisini bekliyoruz"),el("p","",arrived?"yeni yil geldi":"acilis gece yarisi"))
 stage.append(art("250613gtkcxukob.png","reveal-sprite","anime portre"),copy)
 if(arrived){
  const confetti=el("div","confetti")
  confetti.setAttribute("aria-hidden","true")
  const colors=["#ed8eb9","#79b6e8","#a998e2","#f2c65e","#82c996"]
  for(let i=0;i<36;i++){
   const piece=el("i")
   piece.style.setProperty("--x",((i*37)%100)+"%")
   piece.style.setProperty("--delay",(-((i*13)%40)/10)+"s")
   piece.style.setProperty("--color",colors[i%colors.length])
   piece.style.setProperty("--drift",((i%2?1:-1)*(12+i%25))+"px")
   confetti.append(piece)
  }
  stage.append(confetti)
 }
 p.append(stage)
 p.append(action(previewMode?"ornegi kapat":"ornek gorunum",()=>{previewMode=!previewMode;render()}))
 if(previewMode){
  p.append(el("p","status","ornek cevaplar sadece onizleme"),sampleArchive())
  p.append(action("ana sayfa",()=>go("home")))
  return
 }
 if(arrived){
  const book=data.books[0]
  const saved=el("div","archive-entries")
  saved.append(el("h3","",data.names[0]))
  let count=0
  questions.forEach((group,s)=>group.forEach((q,n)=>{
   const answer=String(book.answers[s][n]||"").trim()
   if(!answer)return
   count++
   const entry=el("div","archive-entry")
   entry.append(el("p","",q),el("p","archive-answer",answer))
   saved.append(entry)
  }))
  if(book.note.trim()){count++;saved.append(el("h3","","not defteri"),el("p","archive-answer",book.note))}
  if(!count)saved.append(el("p","status","henuz kayit yok"))
  const status=el("p","status","bu cihazdaki kayitlar")
  saved.append(status,action("tumunu paylas",()=>shareBook(0,status)))
  saved.append(el("h3","","web arsivi"))
  if(archiveMessage)saved.append(el("p","status",archiveMessage))
  else if(!publishedEntries.length)saved.append(el("p","status","yayimlanan cevap yok"))
  publishedEntries.forEach(entry=>{
   saved.append(archiveCard(entry))
  })
  p.append(saved)
 }else p.append(el("p","status","cevaplar ve not gece yarisi burada gorunecek"))
 p.append(action("ana sayfa",()=>go("home")))
}
function render(){
 main.replaceChildren()
 if(page==="home")home()
 if(page==="letters")letters()
 if(page==="quiz")quiz()
 if(page==="reveal")reveal()
 profiles()
}
const target=Date.parse("2027-01-01T00:00:00+03:00")
let lastCelebration=false
function tick(){
 const celebration=Date.now()>=target
 document.body.classList.toggle("new-year",celebration)
 if(celebration!==lastCelebration){lastCelebration=celebration;if(celebration&&typeof location!=="undefined"&&typeof fetch==="function")loadPublished();if(page==="reveal")render()}
 const status=document.getElementById("countdown-status")
 if(status)status.textContent=celebration?"gece yarisi geldi":"1 ocak 2027 gece yarisi"
 const s=Math.max(0,Math.ceil((target-Date.now())/1000))
 const vals=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60]
 const clock=document.getElementById("clock")
 clock.replaceChildren()
 ;["gun","saat","dk","sn"].forEach((label,i)=>{
  const cell=el("div")
  cell.append(el("b","",String(vals[i]).padStart(2,"0")),el("span","",label))
  clock.append(cell)
 })
}
const audio=document.getElementById("audio")
const play=document.getElementById("play")
const mute=document.getElementById("mute")
const seek=document.getElementById("seek")
const duration=document.getElementById("duration")
const track=document.getElementById("track")
play.onclick=async()=>{if(!audio.paused){audio.pause();return}try{await audio.play()}catch(e){track.textContent="parca acilamadi"}}
audio.onplay=()=>{play.textContent="Ⅱ"}
audio.onpause=()=>{play.textContent="▶"}
function timeLabel(s){if(!Number.isFinite(s))return "0:00";return Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0")}
audio.ontimeupdate=()=>{
 if(Number.isFinite(audio.duration)&&audio.duration>0)seek.value=String(Math.round(audio.currentTime/audio.duration*1000))
 duration.textContent=timeLabel(audio.currentTime)+" / "+timeLabel(audio.duration)
}
seek.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=Number(seek.value)/1000*audio.duration}
mute.onclick=()=>{audio.muted=!audio.muted;mute.textContent=audio.muted?"sesi ac":"ses"}
document.getElementById("loop").onchange=e=>{audio.loop=e.target.checked}
let trackUrl
document.getElementById("musicfile").onchange=e=>{
 const f=e.target.files[0]
 if(!f)return
 audio.pause()
 if(trackUrl)URL.revokeObjectURL(trackUrl)
 trackUrl=URL.createObjectURL(f)
 audio.src=trackUrl
 track.textContent=f.name
 seek.value="0"
 duration.textContent="0:00"
}
try{
 const visits=Number(localStorage.getItem("between-us-visits")||0)+1
 localStorage.setItem("between-us-visits",String(visits))
 document.getElementById("visits").textContent=String(visits).padStart(6,"0")
}catch(e){document.getElementById("visits").textContent="------"}
render()
tick()
setInterval(tick,1000)

if(typeof location!=="undefined"&&typeof fetch==="function")loadPublished()

if(typeof location!=="undefined"&&typeof fetch==="function")setInterval(loadPublished,30000)
