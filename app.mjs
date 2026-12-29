import {loadCameraModel,monitor,reconcile,supportsMove} from './camera-recorder.mjs'
import {analyze} from './analysis.mjs'
import {initial,legal,sq,san,dead,key,check} from './chess.mjs'
import {valid,project,sample,diff,observe} from './vision.mjs'
const $=id=>document.getElementById(id), text=(id,t)=>$(id).textContent=t
const video=document.querySelector('video'),feed=$('feed'),grid=$('grid')
const ctx=feed.getContext('2d',{willReadFrequently:true}),overlay=grid.getContext('2d')
let log=[],times=[0,0],running=false,last=0,s,moves,end,selected,cancelAnalysis
let points=[],map,base,previous,stable=0,pending=false,live=false
const storage='shah-v1',archivePrefix='shah-kamera:game:'
let names=['Lojtari 1','Lojtari 2'],limit=600000,started=null,decision=null
let storageBlocked=false
function warn(message){text('warning',message);$('warning').hidden=false}
try{
 const saved=JSON.parse(localStorage.getItem(storage))
 if(saved){
  if(!Array.isArray(saved.log)||!Array.isArray(saved.times))throw Error()
  log=saved.log;times=saved.times
  names=saved.names??['Bardhi','Ziu']
  limit=saved.limit??(log.length||times.some(Boolean)?0:600000)
  started=saved.started??null
  decision=saved.decision??null
 }
}catch{storageBlocked=true;warn('Loja e ruajtur nuk lexohet. Ruajtja është pezulluar. Eksporto PGN.')}
function current(){return {names,limit,started,log,times,decision}}
function persist(){
 if(storageBlocked)return false
 try{localStorage.setItem(storage,JSON.stringify(current()));return true}
 catch{warn('Ruajtja lokale dështoi. Eksporto ndeshjet në PGN.');return false}
}
const active=()=>s.w?0:1
const played=()=>!!(started||log.length||times.some(Boolean)||decision)
function tick(){
 const now=performance.now(),i=active()
 if(running){
  times[i]+=Math.max(0,now-last)
  if(limit&&times[i]>=limit){
   times[i]=limit
   running=false
   const material=[...s.b].filter(p=>p!=='.'&&(p<'a')!==s.w&&p.toLowerCase()!=='k')
   decision=material.length?win(1-i,'Skadoi koha'):{result:'1/2-1/2',reason:'Koha skadoi · kundërshtari ka vetëm mbretin'}
   decision.timeout=true;render();clearDetection()
  }
 }
 last=now
}
function clock(ms,budget=limit){
 const seconds=budget?Math.ceil(Math.max(0,budget-ms)/1000):Math.floor(ms/1000)
 const fields=budget&&seconds<3600?[60,1]:[3600,60,1]
 return fields.map((n,i)=>String(Math.floor(seconds/n)%(i?60:100000)).padStart(2,'0')).join(':')
}
function paintClocks(){
 for(let [i,id] of ['white','black'].entries()){
  const label=clock(times[i]),node=$(i?'timeB':'timeW')
  if(node.textContent!==label)node.textContent=label
  $(id).classList.toggle('active',!end&&active()===i)
  $(id).classList.toggle('low',!!limit&&limit-times[i]<=30000)
 }
}
function clocks(){tick();paintClocks()}
function controls(){
 $('modeRow').hidden=!ai()
 $('stopCorrect').hidden=!(ai()&&live&&running)
 text('modeNote',automatic()?'Prit regjistrimin para hapit tjetër. Në paqartësi loja ndalet.':'Konfirmo çdo propozim të stabilizuar. Ora ecën deri në konfirmim.')
 $('classicOptions').hidden=ai()
 $('cal').hidden=ai()
 $('aiInfo').hidden=!ai()
 text('nameW','♔ E bardhë · '+names[0])
 text('nameB','♚ E zezë · '+names[1])
 text('status',end||(names[active()]+(check(s)?' në shah':' në radhë')+(running?'':' · pauzë')))
 text('run',running?'Pauzë':played()?'Vazhdo':'Fillo')
 $('run').disabled=!!end||loading
 $('undo').disabled=!log.length||!!decision?.manual||!!decision?.timeout
 $('finishOptions').hidden=!played()||!!end
 text('configure',played()?'Lojë e re':'Lojtarët dhe koha')
 $('frame').hidden=!live
 $('sync').hidden=!live||ai()
 $('cal').disabled=!live
 $('sync').disabled=!map||!live||!!end
 paintClocks()
}
function pause(){
 correcting=false
 stopSession()
 tick();running=false;controls();persist()
}
function hint(t){text('hint',t)}
function clearDetection(snapshot){
 previous=null;stable=0;pending=false;base=snapshot
 $('choices').replaceChildren()
 if(ai()&&live){hint(end||'ChessCam · përputh tabelën me diagramin dhe nis orën.');return}
 hint(!live?'Vendos telefonin mbi tabelë ose luaj manualisht në diagram.':!map?'Prek qoshen e jashtme të '+['a8','h8','h1','a1'][points.length]+' ('+['majtas lart nga ana e bardhë','djathtas lart','djathtas poshtë','majtas poshtë'][points.length]+').':!base?'Përputh tabelën fizike me diagramin. Largo duart dhe ruaj pamjen.':running?'Po vëzhgoj tabelën.':'Pamja u ruajt. Nis orën për zbulim.')
}
function button(parent,title,fn){
 let btn=document.createElement('button');btn.textContent=title;btn.onclick=fn;$(parent).append(btn);return btn
}
function board(){
 $('promos').replaceChildren()
 text('manual',end||(correcting?'Korrigjim në pauzë · prek figurën dhe destinacionin.':!running?'Nis orën për të regjistruar lëvizje.':selected==null?'Manualisht, prek figurën dhe pastaj destinacionin.':'Zgjidh destinacionin për '+sq(selected)))
 drawBoard('board',s)
}
function selectSquare(i){
   if(!running&&!correcting)return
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
function win(i,reason){return {result:i?'0-1':'1-0',reason}}
function outcome(){
 const k=key(s,moves)
 const repetitions=log.filter(r=>r.key===k).length+Number(k===key(initial(),[]))
 if(!moves.length)return check(s)?win(1-active(),'Mat'):{result:'1/2-1/2',reason:'Pat'}
 if(dead(s)||s.h>=150||repetitions>=5)return {result:'1/2-1/2',reason:'Barazim'}
 return null
}
function summary(game){
 const d=game.decision
 if(!d)return 'E papërfunduar'
 const winner=d.result==='1-0'?0:d.result==='0-1'?1:null
 return d.result+' · '+d.reason+(winner===null?'':' · fiton '+game.names[winner])
}
function render(){
 selected=null;s=log.at(-1)?.next||initial();moves=legal(s)
 decision=decision||outcome()
 end=decision?summary(current()):''
 if(end){running=false;stopSession()}
 controls();board();persist()
 text('history',notation(log)||'Ende pa lëvizje')
 $('history').scrollTop=$('history').scrollHeight
 cancelAnalysis?.()
 if(end)displayAnalysis(end)
 else cancelAnalysis=analyze(s,log,displayAnalysis)
}
function commit(m,snapshot,fromAI=false){
 if((!running&&!correcting)||end||!moves.includes(m))return
 tick()
 if(!running&&!correcting)return
 const corrected=correcting;correcting=false
 log.push({name:san(s,m,moves),next:m.next,key:key(m.next,legal(m.next)),times:[...times]})
 render();clearDetection(snapshot)
 if(corrected&&!end)hint('Korrigjimi u ruajt. Kontrollo tabelën dhe shtyp Vazhdo.')
 if(ai()&&running){if(fromAI)session?.refresh();else{stopSession();startSession()}}
}
$('run').onclick=()=>{
 if(end)return
 correcting=false
 if(running)pause()
 else{
  if(!played())started=Date.now()
  last=performance.now();running=true;controls();persist()
 }
 selected=null;board();clearDetection(base);startSession()
}
$('undo').onclick=()=>{
 pause()
 if($('undo').disabled)return
 decision=null;log.pop();times=[...(log.at(-1)?.times||[0,0])];render();clearDetection()
}
function finish(draw){
 pause();board();clearDetection(base)
 if(end||!confirm(draw?'Të regjistrohet barazimi me marrëveshje?':'Të regjistrohet dorëzimi i lojtarit në radhë ('+names[active()]+')?'))return
 decision={...(draw?{result:'1/2-1/2',reason:'Barazim me marrëveshje'}:win(1-active(),'Dorëzim')),manual:true}
 render()
}
$('resign').onclick=()=>finish(false)
$('draw').onclick=()=>finish(true)
function pauseForDialog(){if(running||correcting){pause();board();clearDetection(base)}}
$('reset').onclick=$('configure').onclick=()=>{
 pauseForDialog()
 $('playerW').value=names[0];$('playerB').value=names[1]
 const mins=limit/60000
 $('duration').value=String(mins)
 if(!$('duration').value){$('duration').value='custom';$('minutes').value=mins}
 $('duration').onchange()
 text('setupNote',played()?'Loja aktuale mbetet në pauzë. Kur të përgatitësh lojën e re, e mëparshmja kalon në arkiv.':'Zgjidh emrat dhe kohën. Të bardhat fillojnë.')
 $('setup').showModal()
}
$('duration').onchange=()=>{
 $('customRow').hidden=$('minutes').disabled=$('duration').value!=='custom'
}
$('swap').onclick=()=>{
 const a=$('playerW'),b=$('playerB')
 ;[a.value,b.value]=[b.value,a.value]
}
$('cancelSetup').onclick=()=>$('setup').close()
function compact(){
 return {...current(),log:log.map(({name,times})=>({name,times}))}
}
$('settings').onsubmit=e=>{
 e.preventDefault()
 if(played()){
  // Never replace the only saved copy when the archive cannot be written.
  try{
   if(storageBlocked)throw Error()
   localStorage.setItem(archivePrefix+crypto.randomUUID(),JSON.stringify({...compact(),archived:Date.now()}))
  }catch{
   $('setup').close();warn('Arkivimi dështoi. Loja u mbajt. Eksporto PGN dhe kontrollo hapësirën lokale.');return
  }
 }
 names=['playerW','playerB'].map((id,i)=>$(id).value.trim()||'Lojtari '+(i+1))
 limit=60000*Number($('duration').value==='custom'?$('minutes').value:$('duration').value)
 started=null;decision=null;running=false;log=[];times=[0,0]
 $('setup').close();render();clearDetection()
}
function notation(list){return list.map((r,i)=>(i%2?'':(i/2+1)+'. ')+r.name).join(' ')}
function dateLabel(game){
 return game.started?new Date(game.started).toLocaleString('sq-AL',{dateStyle:'medium',timeStyle:'short',hour12:false}):'Datë e panjohur'
}
function pgn(game){
 const date=new Date(game.started)
 const stamp=game.started?[date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('.'):'????.??.??'
 const tags={Event:'Shah Kamera',Site:'?',Date:stamp,Round:'?',White:game.names[0],Black:game.names[1],Result:game.decision?.result||'*',TimeControl:game.limit?String(game.limit/1000):'-'}
 if(game.decision?.timeout)tags.Termination='time forfeit'
 return Object.entries(tags).map(([k,v])=>'['+k+' '+JSON.stringify(v)+']').join('\n')+'\n\n'+(notation(game.log)+' '+tags.Result).trim()+'\n'
}
function download(games){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([games.map(pgn).join('\n')],{type:'application/x-chess-pgn'}))
 a.download=games.length===1?'shah.pgn':'ndeshjet.pgn';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('save').onclick=()=>download([current()])
let games=[],reviewGame,frames,at
const players=g=>'○ '+g.names[0]+'   ·   ● '+g.names[1]
const meta=g=>dateLabel(g)+' · '+(g.limit?g.limit/60000+' min':'Pa kufi')
$('archive').onclick=()=>{
 pauseForDialog()
 games=[]
 try{
  for(const k of Object.keys(localStorage).filter(k=>k.startsWith(archivePrefix))){
   try{
    const g=JSON.parse(localStorage.getItem(k))
    if(!Array.isArray(g.log)||!Array.isArray(g.names))throw Error()
    games.push(g)
   }catch{warn('Një ndeshje e dëmtuar nuk u lexua.')}
  }
 }catch{warn('Arkivi lokal nuk është i disponueshëm.')}
 games.sort((a,b)=>b.archived-a.archived)
 if(played())games.unshift(compact())
 $('games').replaceChildren()
 $('exportAll').disabled=!games.length
 if(!games.length)text('games','Ende nuk ka ndeshje.')
 for(const g of games){
  const row=button('games','',()=>review(g))
  function part(className,value){
   const span=document.createElement('span')
   span.className=className
   span.textContent=value
   row.append(span)
  }
  part('gameDate',(g.archived?'':'Aktuale · ')+meta(g))
  part('gamePlayers',players(g))
  part('gameResult',g.decision?.result??(g.archived?'*':'Në pauzë'))
  part('gameReason',g.decision?.reason??(g.archived?'E papërfunduar':'Në zhvillim'))
  part('gameCount',g.log.length+' gjysmë-lëvizje  ›')
 }
 $('library').showModal()
}
$('exportAll').onclick=()=>download(games)
$('closeList').onclick=()=>$('library').close()
$('backList').onclick=()=>$('review').close()
$('exportOne').onclick=()=>download([reviewGame])
function review(g){
 reviewGame=g
 frames=[{state:initial()}]
 for(const r of g.log){
  const state=frames.at(-1).state,ms=legal(state)
  const move=ms.find(m=>san(state,m,ms)===r.name)
  if(!move){alert('Lëvizjet nuk mund të rindërtohen.');return}
  frames.push({state:move.next,move})
 }
 text('reviewTitle',players(g))
 text('reviewMeta',meta(g)+' · '+(!g.archived&&!g.decision?'Në pauzë':summary(g)))
 $('notation').replaceChildren()
 g.log.forEach((r,i)=>button('notation',(i%2?'':(i/2+1)+'. ')+r.name,()=>seek(i+1)))
 $('review').showModal();seek(g.log.length)
}
function seek(i){
 if(!frames[i])return
 at=i
 drawBoard('replay',frames[i].state,frames[i].move)
  const elapsed=i===reviewGame.log.length?reviewGame.times:i?reviewGame.log[i-1].times:[0,0]
 text('reviewClocks','○ '+clock(elapsed[0],reviewGame.limit)+'     ● '+clock(elapsed[1],reviewGame.limit))
 text('reviewStep',i+' / '+reviewGame.log.length+' · '+(i?reviewGame.log[i-1].name:'Pozicioni fillestar'))
 $('first').disabled=$('earlier').disabled=!i
 $('final').disabled=$('later').disabled=i===reviewGame.log.length
 const buttons=$('notation').children
 for(let j=0;j<buttons.length;j++)buttons[j].setAttribute('aria-current',String(j===i-1))
 if(i)$('notation').scrollTop=buttons[i-1].offsetTop-$('notation').offsetTop-32
}
$('first').onclick=()=>seek(0)
$('earlier').onclick=()=>seek(at-1)
$('later').onclick=()=>seek(at+1)
$('final').onclick=()=>seek(frames.length-1)
$('review').onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();seek(at+(e.key==='ArrowLeft'?-1:1))}
}
function calibrate(){
 document.getElementById('frame').classList.toggle('live',live)
 pause();points=[];map=null;overlay.clearRect(0,0,grid.width,grid.height);clearDetection();controls();board()
}
$('cal').onclick=calibrate
const ai=()=>$('source').value==='ai'
let session,createAI,loading=false,revision=0,settle,requestId=0
let candidate=null,correcting=false
const automatic=()=>$('recordMode').value==='auto'
function invalidate(){
 revision++;clearTimeout(settle);candidate=null
 $('choices').replaceChildren()
}
function stopSession(){
 invalidate()
 session?.stop();session=null
 text('fps','')
}
$('stopCorrect').onclick=()=>attention('Kontroll manual.')
function attention(reason){
 pause();selected=null;board()
 if(end)return
 hint(reason+' Ora u ndal. Kontrollo tabelën para rifillimit.')
 button('choices','Korrigjo në diagram',()=>{
  correcting=true;selected=null;board()
  hint('Zgjidh një lëvizje ligjore në diagram. Ora mbetet në pauzë.')
  $('board').scrollIntoView({block:'center'})
 })
 if(log.length)button('choices','Kthe lëvizjen e fundit',()=>$('undo').click())
 button('choices','Riprovo dhe vazhdo',()=>$('run').click())
}
function recorderLine(game){
 const previous=candidate
 invalidate()
 const ticket=revision
 const update=reconcile(game,log,s,moves)
 const problem=update.error||(update.rest?.length>1?'Disa hapa njëherësh · '+update.rest.join(' '):null)
 if(problem||(!update.next&&previous)){
  // Leave the recorder callback before stopping its WASM session.
  queueMicrotask(()=>{if(ticket===revision&&running)attention(problem||'ChessCam tërhoqi propozimin.')})
  return
 }
 if(!update.next){hint('ChessCam po vëzhgon tabelën.');return}
 const now=performance.now()
 const changes=(previous?.changes??0)+Number(!!previous)
 if(changes>=3){
  queueMicrotask(()=>{if(ticket===revision&&running)attention('Propozimi po ndryshon shpesh.')})
  return
 }
 candidate={...update,ticket,since:now,frames:0,changes}
 hint('Paraprake · '+update.rest[0]+' · po kontrolloj pamjen…')
 settle=setTimeout(()=>{
  if(ticket===revision&&running)attention('Pamje e paqartë ose pa kuadro të reja për '+update.rest[0]+'.')
 },5000)
}
function observeCandidate(frame){
 const c=candidate
 if(!c||!running||!session)return
 const now=performance.now()
 if(c.shown){
  c.misses=supportsMove(frame,s,c.next,moves)?0:c.misses+1
  if(c.misses>=3)attention('Pamja nuk përputhet më me propozimin.')
  return
 }
 c.frames=supportsMove(frame,s,c.next,moves)?c.frames+1:0
 if(now-c.since<1800||c.frames<4)return
 clearTimeout(settle)
 const name=c.rest[0]
 if(automatic()){
  if(c.next.promo){attention('Promovim · zgjidh figurën në diagram.');return}
  invalidate()
  commit(c.next,undefined,true)
  if(running)hint('U regjistrua '+name+' · '+names[active()]+' në radhë.')
  return
 }
 c.shown=true;c.misses=0
 hint('ChessCam · '+name+'. Krahasoje me tabelën. Ora vazhdon.')
 button('choices','Konfirmo '+name,()=>{
  if(c.ticket!==revision||!running||!session)return
  invalidate();commit(c.next,undefined,true)
 })
 button('choices','Korrigjo',()=>attention('Propozimi nuk u regjistrua.'))
}
$('recordMode').onchange=()=>{
 if(running)pause()
 correcting=false;selected=null;controls();board();clearDetection(base)
}
function startSession(){
 if(!ai()||!live||!running||!createAI||session)return
 try{
  hint('ChessCam po kërkon tabelën…')
  session=monitor({create:createAI,video,history:notation(log),onLine:recorderLine,
   onDetect:frame=>{
    observeCandidate(frame)
    if($('hint').textContent==='ChessCam po kërkon tabelën…'&&session?.located)hint('ChessCam po vëzhgon tabelën.')
   },
   onFps:value=>text('fps',value?'ChessCam · '+Number(value).toFixed(1)+' kuadro/s':''),
   onRoi:roi=>{
    overlay.clearRect(0,0,grid.width,grid.height)
    if(session)session.located=!!roi
    if(!roi)return
    const k=grid.width/video.videoWidth
    overlay.lineWidth=3;overlay.strokeStyle='#ffcc44'
    overlay.strokeRect(roi.x*k,roi.y*k,roi.width*k,roi.height*k)
   },
   onError:err=>{
    pause();board();hint('ChessCam ndaloi ('+(err.code||'gabim')+'). Riprovo ose përdor diagramin.')
   }
  })
 }catch(e){pause();board();hint('ChessCam nuk u nis. '+e.message)}
}
async function prepareMode(){
 const ticket=++requestId
 loading=ai()&&live&&!createAI
 controls()
 if(!loading)return
 hint('Duke ngarkuar ChessCam dhe modelin lokal…')
 try{
  const create=await loadCameraModel()
  if(ticket!==requestId)return
  createAI=create
  hint('ChessCam gati. Përputh diagramin me tabelën dhe nis orën.')
 }catch(e){
  if(ticket!==requestId)return
  $('source').value='classic'
  hint('ChessCam nuk u ngarkua. Përdor kalibrimin me katër qoshe ose diagramin. '+e.message)
 }finally{if(ticket===requestId){loading=false;controls()}}
}
$('source').onchange=()=>{calibrate();prepareMode()}
async function openCamera(deviceId){
 $('camera').disabled=true
 try{
  video.srcObject=await navigator.mediaDevices.getUserMedia({video:{...(deviceId?{deviceId:{exact:deviceId}}:{facingMode:{ideal:'environment'}}),width:{ideal:1280}},audio:false})
  await video.play()
  grid.width=feed.width=640;grid.height=feed.height=Math.round(640*video.videoHeight/video.videoWidth)
  live=true;text('camera','Fik kamerën');calibrate()
  const track=video.srcObject.getVideoTracks()[0]
  track.onended=()=>{if(live&&video.srcObject?.getVideoTracks()[0]===track)closeCamera()}
  const cameras=await navigator.mediaDevices.enumerateDevices().catch(()=>[])
  $('device').replaceChildren()
  for(const d of cameras.filter(d=>d.kind==='videoinput'))$('device').add(new Option(d.label||'Kamera '+($('device').length+1),d.deviceId))
  $('device').value=track.getSettings().deviceId||''
  $('devices').hidden=!live||!$('device').length
  await prepareMode()
 }catch{closeCamera();hint('Kamera nuk u hap. Kontrollo lejen dhe HTTPS.')}
 finally{$('camera').disabled=false}
}
function closeCamera(){
 requestId++;loading=false
 video.srcObject?.getTracks().forEach(t=>t.stop());video.srcObject=null
 live=false;text('camera','Aktivizo kamerën');$('devices').hidden=true
 calibrate();ctx.clearRect(0,0,feed.width,feed.height)
}
$('camera').onclick=()=>live?closeCamera():openCamera()
$('device').onchange=()=>{const id=$('device').value;closeCamera();openCamera(id)}
grid.onpointerdown=e=>{
 if(!live||map||ai())return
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
 if(ai()||!running||!base)return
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










