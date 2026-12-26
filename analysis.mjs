import {initial,legal,sq,san,check,key,dead} from './chess.mjs'

const uci=m=>sq(m.i)+sq(m.j)+m.promo.toLowerCase()
// A positive UCI mate ends on our move, a negative one on the opponent's.
export function mateLine(root,log,line){
 if(!score(line,root.w)||/\bmultipv (?!1\b)/.test(line))return null
 const n=Number(line.match(/\bscore mate (-?\d+)\b/)?.[1])
 if(!n)return null
 const pv=line.match(/\bpv\s+(.+)$/)?.[1].trim().split(/\s+/)??[]
 const incomplete={n,steps:null}
 if(pv.length!==2*Math.abs(n)-(n>0?1:0))return incomplete
 const seen=[key(initial(),[]),...log.map(r=>r.key)]
 const steps=[]
 let state=root,ms=legal(root)
 for(const token of pv){
  const m=ms.find(move=>uci(move)===token)
  if(!m)return incomplete
  steps.push({name:san(state,m,ms),move:m})
  state=m.next
  ms=legal(state)
  const k=key(state,ms)
  seen.push(k)
  if(ms.length&&(state.h>=150||dead(state)||seen.filter(v=>v===k).length>=5))return incomplete
 }
 return !ms.length&&check(state)?{n,steps}:incomplete
}

// Reconstruct UCI moves also for games saved before Stockfish was added.
function position(log){
 let s=initial(),line=[]
 for(const entry of log){
  const m=legal(s).find(m=>m.next.b===entry.next.b)
  if(!m)throw Error('Invalid move history')
  line.push(uci(m))
  s=m.next
 }
 return 'position startpos'+(line.length?' moves '+line.join(' '):'')
}
function advantage(n){
 return n?(n>0?'Bardhi':'Ziu')+' +'+(Math.abs(n)/100).toFixed(2):'0.00'
}
function mate(n){
 return (n>0?'Bardhi':'Ziu')+' · mat në '+Math.abs(n)
}
export function score(line,white){
 if(!line.startsWith('info ')||/\b(upperbound|lowerbound)\b/.test(line))return
 const value=line.match(/\bscore (cp|mate) (-?\d+)/)
 if(!value)return
 const n=Number(value[2])*(white?1:-1)
 if(value[1]==='mate'&&!n)return
 const depth=line.match(/\bdepth (\d+)/)?.[1]
 return 'Stockfish 19 Lite · '+(value[1]==='mate'?mate(n):advantage(n))+(depth?' · thellësia '+depth:'')
}
export function analyze(s,log,show){
 let worker,timer,closed=false,received=false
 let signature,variation
 function stop(){
  clearTimeout(timer)
  if(worker){
   worker.onmessage=worker.onerror=null
   worker.terminate()
   worker=null
  }
 }
 function fallback(){
  if(closed)return
  stop()
  const label='Stockfish i padisponueshëm · Analizë rezervë · '
  show(label+'duke analizuar…')
  const fail=()=>{stop();show('Analiza nuk është e disponueshme.')}
  try{
   const local=worker=new Worker('./engine.mjs',{type:'module'})
   local.onerror=fail
   local.onmessage=({data:{n,d}})=>{
    if(closed||worker!==local)return
    const forced=Math.abs(n)>90000
    show(label+(forced?mate(Math.sign(n)*Math.ceil((100000-Math.abs(n))/2)):advantage(n)+' · material ('+d+' gjysmë-lëvizje)'))
    if(forced||d===3)stop()
   }
   local.postMessage(s)
  }catch{fail()}
 }
 show('Stockfish 19 Lite · duke analizuar…')
 try{
  const command=position(log)
  const sf=worker=new Worker('./stockfish/bin/stockfish-19-lite-single.js')
  timer=setTimeout(fallback,10000)
  sf.onerror=()=>{if(worker===sf)fallback()}
  sf.onmessage=({data})=>{
   if(closed||worker!==sf)return
   for(const line of String(data).trim().split(/\r?\n/)){
    if(line==='uciok'){
     sf.postMessage('setoption name Hash value 16')
     sf.postMessage('isready')
    }else if(line==='readyok'){
     sf.postMessage(command)
     sf.postMessage('go movetime 1200')
    }else if(line.startsWith('bestmove')){
     if(received)stop()
     else fallback()
     return
    }else{
     const result=score(line,s.w)
     if(result){
      received=true
      const id=line.match(/\bscore mate -?\d+/)?.[0]+'|'+(line.match(/\bpv .+$/)?.[0]??'')
      if(id!==signature){
       signature=id
       variation=mateLine(s,log,line)
      }
      show(result,variation)
     }
    }
   }
  }
  sf.postMessage('uci')
 }catch{fallback()}
 return ()=>{closed=true;stop()}
}
