import {legal,san} from './chess.mjs'

export async function loadCameraModel(){
 const {createRecorder,loadModel}=await import('./recorder-assets/recorder/index.js')
 const path=name=>new URL('./recorder-assets/'+name,import.meta.url).href
 const model=await loadModel({wasmUrl:path('wasm/'),modelUrl:path('chesscam-mobilenetv4-320-v6-cal-int8.tflite')})
 return options=>createRecorder({...options,model,timed:false,maxFps:4})
}

// Each update replaces the previous candidate line. Never edit the accepted prefix.
export function reconcile(game,log,s,moves){
 if(typeof game?.moves!=='string')return {error:'Formati i lëvizjeve nuk u njoh.'}
 const tokens=game.moves.replace(/\d+\.(?:\.\.)?/g,' ').trim().split(/\s+/).filter(Boolean)
 const first=log.findIndex((entry,i)=>tokens[i]!==entry.name)
 if(first!==-1)return {error:'Konflikt në hapin '+(first+1)+'. Loja ka '+log[first].name+', kamera '+(tokens[first]||'nuk e sheh ende')+'. Kontrollo tabelën. Kthe lëvizjen nëse duhet.'}
 const rest=tokens.slice(log.length)
 if(!rest.length)return {}
 let state=s,list=moves,next
 for(const name of rest){
  const found=list.find(m=>san(state,m,list)===name)
  if(!found)return {error:'Varianti përmban lëvizje të palejueshme ose të panjohur. Korrigjo manualisht.'}
  next??=found
  state=found.next
  list=legal(state)
 }
 return {next,rest}
}

export function monitor({create,video,history,onLine,onError,onFps,onRoi,onDetect}){
 let active=true,latest=null,recorder
 const guard=fn=>value=>{if(active)fn?.(value)}
 try{
  recorder=create({video,onError:guard(onError),onRoi:guard(onRoi),onFps:guard(onFps),onDetect:guard(onDetect),
   onUpdate:guard(game=>{latest=game;onLine(game)})})
  if(history)recorder.setGame({moves:history})
  recorder.start()
 }catch(e){active=false;recorder?.destroy();throw e}
 return {
  refresh(){if(active&&latest)onLine(latest)},
  stop(){if(active){active=false;recorder.pause();recorder.destroy()}}
 }
}

// Recorder 0.6.0 exposes onDetect.update in a1..h8 order, six black
// labels, six white labels and empty. The app uses a8..h1.
function supportsChange(frame,state,move){
 const rows=frame?.update
 if(rows?.length!==64)return false
 for(let i=0;i<64;i++){
  const p=move.next.b[i]
  if(p===state.b[i])continue
  const row=rows[i^56]
  if(row?.length!==13||!row.every(Number.isFinite))return false
  const start=p<'a'?6:0
  const support=p==='.'?row[12]:row.slice(start,start+6).reduce((a,b)=>a+b,0)
  if(support<0.6)return false
 }
 return true
}

export function supportsMove(frame,state,move,moves){
 if(!supportsChange(frame,state,move))return false
 // A castle also includes a rook displacement. Only count alternatives
 // that require a different square change, not a subset of this move.
 return !moves.some(other=>other!==move&&supportsChange(frame,state,other)&&
  Array.from(other.next.b).some((p,i)=>p!==state.b[i]&&state.b[i]===move.next.b[i]))
}
