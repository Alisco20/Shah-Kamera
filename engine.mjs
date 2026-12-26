import {legal,check,dead} from './chess.mjs'
const value={p:100,n:320,b:330,r:500,q:900,k:0,'.':0}
export function search(s,depth,ply=0,alpha=-Infinity,beta=Infinity){
 const ms=legal(s)
 if(!ms.length)return check(s)?ply-100000:0
 if(dead(s)||s.h>=150)return 0
 if(!depth){
  let n=0
  for(let p of s.b)n+=(p<'a'?1:-1)*value[p.toLowerCase()]
  return s.w?n:-n
 }
 let best=-Infinity
 for(let m of ms.sort((a,b)=>b.take-a.take)){
  best=Math.max(best,-search(m.next,depth-1,ply+1,-beta,-alpha))
  alpha=Math.max(alpha,best)
  if(alpha>=beta)break
 }
 return best
}
if(typeof self!=='undefined')self.onmessage=({data:s})=>{
 for(let d=1;d<=3;d++){
  let n=search(s,d)*(s.w?1:-1)
  postMessage({n,d})
  if(Math.abs(n)>90000)break
 }
}
