// Unit square to projective quadrilateral, ordered a8 h8 h1 a1
export function project([[x,y],[a,b],[c,d],[e,f]]){
 let A=a-c,B=e-c,C=x-a+c-e,D=b-d,E=f-d,F=y-b+d-f
 let det=A*E-B*D,g=(C*E-B*F)/det,h=(A*F-C*D)/det
 return (u,v)=>[(x+(a-x+g*a)*u+(e-x+h*e)*v)/(1+g*u+h*v),(y+(b-y+g*b)*u+(f-y+h*f)*v)/(1+g*u+h*v)]
}
export function valid(p){
 return p.length===4&&p.every(([x,y],i)=>{
  let [a,b]=p[(i+1)%4],[c,d]=p[(i+2)%4]
  return (a-x)*(d-b)-(b-y)*(c-a)>1600
 })
}
export function sample({width,height,data},map){
 let buf=new Uint8Array(64*192),k=0
 for(let i=0;i<64;i++)for(let y=0;y<8;y++)for(let x=0;x<8;x++){
  let [u,v]=map((i%8+.15+x*.1)/8,((i>>3)+.15+y*.1)/8)
  let j=4*(Math.min(width-1,u|0)+width*Math.min(height-1,v|0))
  for(let t=0;t<3;t++)buf[k++]=data[j+t]
 }
 return buf
}
export function diff(a,b){
 let scores=[]
 for(let i=0;i<64;i++){
  let n=0
  for(let k=i*192;k<(i+1)*192;k++)n+=Math.abs(a[k]-b[k])
  scores.push(n/192)
 }
 return scores
}
export function detect(s,moves,scores,threshold){
 let changed=scores.flatMap((n,i)=>n>=threshold?[i]:[])
 if(!changed.length)return null
 let ranked=moves.map(m=>{
  let expected=[...s.b].flatMap((p,i)=>p!==m.next.b[i]?[i]:[])
  let hits=expected.filter(i=>changed.includes(i)).length
  return {m,error:expected.length+changed.length-2*hits}
 }).sort((a,b)=>a.error-b.error)
 return {changed,ranked,certain:ranked[0]?.error===0&&ranked[1]?.error!==0&&changed.every(i=>scores[i]>=1.2*threshold)}
}

// Robust camera exposure correction. Most squares stay unchanged in one move.
const median=a=>a.sort((x,y)=>x-y)[a.length>>1]
const parity=i=>(i+(i>>3))%2
function center(frame,i){
 const rgb=[0,0,0]
 for(let y=2;y<6;y++)for(let x=2;x<6;x++)
  for(let c=0;c<3;c++)rgb[c]+=frame[i*192+(y*8+x)*3+c]/16
 return rgb
}
export function observe(s,moves,base,frame,threshold){
 const indices=Array.from({length:64},(_,i)=>i)
 const before=indices.map(i=>center(base,i)),after=indices.map(i=>center(frame,i))
 const shift=[0,1,2].map(c=>median(indices.map(i=>after[i][c]-before[i][c])))
 const corrected=new Uint8ClampedArray(frame.length)
 for(let i=0;i<frame.length;i++)corrected[i]=frame[i]-shift[i%3]
 const scores=diff(base,corrected)
 const result=detect(s,moves,scores,threshold)
 if(!result)return null
 if(result.changed.length>4)return {blocked:true}
 if(!result.certain)return result
 // Compare against empty squares of the same colour, never infer piece identity.
 const empty=[0,1].map(color=>{
  const ids=indices.filter(i=>parity(i)===color&&s.b[i]==='.')
  if(ids.length<3)return null
  return [0,1,2].map(c=>median(ids.map(i=>before[i][c])))
 })
 const m=result.ranked[0].m
 const consistent=result.changed.every(i=>{
  const bg=empty[parity(i)]
  if(!bg)return false
  function matches(rgb,p){
   const distance=rgb.reduce((n,v,c)=>n+Math.abs(v-bg[c]),0)/3
   return p==='.'?distance<12:distance>24
  }
  return matches(before[i],s.b[i])&&matches(center(corrected,i),m.next.b[i])
 })
 // A rook move alone may be the first half of physical castling.
 const partialCastle=moves.some(t=>s.b[t.i].toLowerCase()==='k'&&Math.abs(t.j-t.i)===2&&
  result.changed.every(i=>s.b[i]!==t.next.b[i])&&result.changed.length<4)
 result.certain=consistent&&!partialCastle&&shift.every(v=>Math.abs(v)<45)&&
  scores.every((n,i)=>result.changed.includes(i)||n<threshold*.7)
 return result
}
