import {analyze} from './analysis.mjs'
import {initial,legal,sq,san,dead,key,check} from './chess.mjs'
import {valid,project,sample,diff,observe} from './vision.mjs'
const $=id=>document.getElementById(id), text=(id,t)=>$(id).textContent=t
const video=document.querySelector('video'),feed=$('feed'),grid=$('grid')
const ctx=feed.getContext('2d',{willReadFrequently:true}),overlay=grid.getContext('2d')
let log=[],times=[0,0],running=false,last=0,s,moves,end,selected,cancelAnalysis
let points=[],map,base,previous,stable=0,pending=false,live=false
const storage='shah-v1'
try{({log,times}=JSON.parse(localStorage.getItem(storage))||{log,times})}catch{}
function persist(){
 try{localStorage.setItem(storage,JSON.stringify({log,times}))}catch{text('hint','Ruajtja lokale dështoi. Eksporto PGN.')}
}
function tick(){
 let now=performance.now()
 if(running)times[s.w?0:1]+=now-last
 last=now
}
function clock(ms){
 return [3600,60,1].map((n,i)=>String(Math.floor(ms/1000/n)%(i?60:100000)).padStart(2,'0')).join(':')
}
function clocks(){
 tick()
 for(let [i,id] of ['white','black'].entries()){
  text(id,(i?'Zi  ':'Bardhë  ')+clock(times[i]))
  $(id).classList.toggle('active',!end&&s.w===!i)
 }
}
function controls(){
 text('status',end||((s.w?'Bardhi':'Ziu')+(check(s)?' në shah':' në radhë')+(running?'':' · pauzë')))
 text('run',running?'Pauzë':log.length||times.some(Boolean)?'Vazhdo':'Fillo')
 $('run').disabled=!!end
 $('undo').disabled=!log.length
 $('cal').disabled=!live
 $('sync').disabled=!map||!live||!!end
 clocks()
}
function pause(){
 tick();running=false;controls();persist()
}
function hint(t){text('hint',t)}
function clearDetection(snapshot){
 previous=null;stable=0;pending=false;base=snapshot
 $('choices').replaceChildren()
 hint(!live?'Vendos telefonin mbi tabelë ose luaj manualisht në diagram.':!map?'Prek qoshen e jashtme të '+['a8','h8','h1','a1'][points.length]+' ('+['majtas lart nga ana e bardhë','djathtas lart','djathtas poshtë','majtas poshtë'][points.length]+').':!base?'Përputh tabelën fizike me diagramin. Largo duart dhe ruaj pamjen.':running?'Po vëzhgoj tabelën.':'Pamja u ruajt. Nis orën për zbulim.')
}
function button(parent,title,fn){
 let btn=document.createElement('button');btn.textContent=title;btn.onclick=fn;$(parent).append(btn);return btn
}
function board(){
 $('promos').replaceChildren()
 text('manual',end||(!running?'Nis orën për të regjistruar lëvizje.':selected==null?'Manualisht, prek figurën dhe pastaj destinacionin.':'Zgjidh destinacionin për '+sq(selected)))
 drawBoard('board',s)
}
function selectSquare(i){
   if(!running)return
   let options=moves.filter(m=>m.i===selected&&m.j===i)
   if(options.length===1)return commit(options[0])
   if(options.length){
    $('promos').replaceChildren()
    for(let m of options)button('promos',san(s,m,moves),()=>commit(m))
    return
   }
   selected=i!==selected&&moves.some(m=>m.i===i)?i:null;board()
}
function drawBoard(id,state,lastMove){
 $(id).replaceChildren()
 for(let i=0;i<64;i++){
  const p=state.b[i],glyph=p==='.'?'':String.fromCodePoint(9812+'KQRBNPkqrbnp'.indexOf(p))+'\uFE0E'
  const btn=button(id,glyph,id==='board'?()=>selectSquare(i):null)
  btn.setAttribute('aria-label',sq(i)+' '+p)
  if((i+(i>>3))%2)btn.className='dark'
  if(id==='board'){
   if(i===selected)btn.classList.add('selected')
   if(moves.some(m=>m.i===selected&&m.j===i))btn.classList.add('target')
  }else{
   btn.disabled=true
   if(i===lastMove?.i)btn.classList.add('from')
   if(i===lastMove?.j)btn.classList.add('to')
  }
  let label=document.createElement('small')
  label.textContent=(i%8?'':sq(i)[1])+(i>=56?sq(i)[0]:'');btn.append(label)
 }
}
let variation,index=0
function displayAnalysis(result,line){
 text('analysis',result)
 if(variation!==line&&$('demo').open)$('demo').close()
 variation=line
 $('showMate').hidden=!line?.steps
 $('missing').hidden=!line||!!line.steps
}
$('demo').onclose=()=>{
 if(!$('demo').open){
  $('preview').replaceChildren()
  text('step','')
 }
}
function preview(at){
 const steps=variation?.steps
 if(!steps||at<0||at>steps.length)return
 index=at
 const item=steps[index-1],ply=log.length+index-1
 drawBoard('preview',item?.move.next??s,item?.move)
 const action=item?(1+Math.floor(ply/2))+(ply%2?'… ':'. ')+item.name:'Pozicioni aktual'
 text('step',index+' / '+steps.length+' · '+action+(index===steps.length?' · Mat':''))
 $('prev').disabled=!index
 $('next').disabled=index===steps.length
}
$('showMate').onclick=()=>{
 if(!variation?.steps)return
 text('demoTitle','Stockfish · Mat në '+Math.abs(variation.n))
 text('demoNote','Variant demonstrues. '+(running?'Ora reale vazhdon.':'Ora reale është në pauzë.'))
 preview(0)
 $('demo').showModal()
}
$('prev').onclick=()=>preview(index-1)
$('next').onclick=()=>preview(index+1)
$('leave').onclick=()=>$('demo').close()
$('demo').onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault()
  preview(index+(e.key==='ArrowRight'?1:-1))
 }
}
function historyText(){return log.map((r,i)=>(i%2?'':(i/2+1)+'. ')+r.name).join(' ')}
function render(){
 selected=null;s=log.at(-1)?.next||initial();moves=legal(s)
 let repetitions=log.filter(r=>r.key===key(s,moves)).length+Number(key(s,moves)===key(initial(),[]))
 end=!moves.length?check(s)?'Mat · fiton '+(s.w?'i ziu':'i bardhi'):'Pat':dead(s)||s.h>=150||repetitions>=5?'Barazim':''
 if(end)running=false
 controls();board();persist()
 text('history',historyText()||'Ende pa lëvizje')
 $('history').scrollTop=$('history').scrollHeight
 cancelAnalysis?.()
 if(end)displayAnalysis(end)
 else cancelAnalysis=analyze(s,log,displayAnalysis)
}
function commit(m,snapshot){
 if(!running||!moves.includes(m))return
 tick()
 log.push({name:san(s,m,moves),next:m.next,key:key(m.next,legal(m.next)),times:[...times]})
 render();clearDetection(snapshot)
}
$('run').onclick=()=>{
 if(running)pause()
 else{last=performance.now();running=true;controls()}
 selected=null;board();clearDetection(base)
}
$('undo').onclick=()=>{
 pause();log.pop();times=[...(log.at(-1)?.times||[0,0])];render();clearDetection()
}
$('reset').onclick=()=>{
 if(confirm('Të fshihet loja aktuale dhe të nisë një e re?')){
  running=false;log=[];times=[0,0];render();clearDetection()
 }
}
$('save').onclick=()=>{
 let result=end?end.startsWith('Mat')?s.w?'0-1':'1-0':'1/2-1/2':'*'
 let a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['[Event "Shah Kamera"]\n[Site "?"]\n[Date "????.??.??"]\n[Round "?"]\n[White "?"]\n[Black "?"]\n[Result "'+result+'"]\n\n'+historyText()+' '+result],{type:'application/x-chess-pgn'}))
 a.download='shah.pgn';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function calibrate(){
 pause();points=[];map=null;overlay.clearRect(0,0,grid.width,grid.height);clearDetection();controls();board()
}
$('cal').onclick=calibrate
$('camera').onclick=async()=>{
 if(live){
  video.srcObject.getTracks().forEach(t=>t.stop());live=false;text('camera','Aktivizo kamerën');calibrate();ctx.clearRect(0,0,feed.width,feed.height);return
 }
 try{
  video.srcObject=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false})
  await video.play()
  grid.width=feed.width=640;grid.height=feed.height=Math.round(640*video.videoHeight/video.videoWidth)
  live=true;text('camera','Fik kamerën');calibrate()
  video.srcObject.getVideoTracks()[0].onended=()=>{if(live)$('camera').click()}
 }catch{video.srcObject?.getTracks().forEach(t=>t.stop());hint('Kamera nuk u hap. Kontrollo lejen dhe HTTPS.')}
}
grid.onpointerdown=e=>{
 if(!live||map)return
 let r=grid.getBoundingClientRect()
 points.push([(e.clientX-r.left)*grid.width/r.width,(e.clientY-r.top)*grid.height/r.height])
 overlay.fillStyle=overlay.strokeStyle='#ffcc44'
 for(let [x,y] of points)overlay.fillRect(x-4,y-4,8,8)
 if(points.length===4){
  if(!valid(points)){calibrate();hint('Qoshe të pavlefshme. Fillo sërish nga a8.');return}
  map=project(points)
  for(let i=0;i<=8;i++)for(let j of [0,1]){
   overlay.beginPath();overlay.moveTo(...map(j?0:i/8,j?i/8:0));overlay.lineTo(...map(j?1:i/8,j?i/8:1));overlay.stroke()
  }
 }
 clearDetection();controls()
}
const capture=()=>sample(ctx.getImageData(0,0,feed.width,feed.height),map)
$('sync').onclick=()=>clearDetection(capture())
function scan(){
 if(!live||video.readyState<2)return
 if(Math.abs(video.videoWidth/video.videoHeight-feed.width/feed.height)>.02){
  grid.height=feed.height=Math.round(640*video.videoHeight/video.videoWidth);calibrate()
 }
 ctx.drawImage(video,0,0,feed.width,feed.height)
 if(!running||!base)return
 let frame=capture(),still=previous&&Math.max(...diff(previous,frame))<7
 if(pending){
  if(Math.max(...diff(pending,frame))<7)return
  clearDetection(base)
  still=false
 }
 previous=frame;stable=still?stable+1:0
 if(stable<4)return
 let result=observe(s,moves,base,frame,Math.max(4,Math.min(100,+$('limit').value||18)))
 if(!result){hint('Po vëzhgoj tabelën.');return}
 if(result.blocked){hint('Shumë ndryshime. Largo duart ose kontrollo kalibrimin.');return}
 if(result.certain&&$('auto').checked)return commit(result.ranked[0].m,frame)
 pending=frame
 hint('Ndryshime në '+result.changed.map(sq).join(', ')+'. Konfirmo vetëm nëse pamja është e saktë ose përdor diagramin. Ora vazhdon.')
 for(let {m,error} of result.ranked.slice(0,5)){
  if(error>1)break
  button('choices',san(s,m,moves),()=>commit(m,frame))
 }
 button('choices','Riprovo',()=>clearDetection(base))
}
render();clearDetection()
setInterval(scan,200);setInterval(clocks,250);setInterval(()=>{if(running)persist()},1000)
function suspend(){pause();board();clearDetection()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
window.addEventListener('pagehide',suspend)
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})




