export const start='rnbqkbnrpppppppp' + '.'.repeat(32)+'PPPPPPPPRNBQKBNR'
export const initial=()=>({b:start,w:true,c:'KQkq',e:-1,h:0})
export const sq=i=>'abcdefgh'[i%8]+(8-(i>>3))
const white=p=>p<'a', inside=(x,y)=>x>=0&&x<8&&y>=0&&y<8
const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]
const knights=dirs.slice(4).flatMap(([x,y])=>[[2*x,y],[x,2*y]])
export function check(s,w=s.w,k=s.b.indexOf(w?'K':'k')){
 const x=k%8,y=k>>3
 for(const [a,b] of knights)if(inside(x+a,y+b)&&s.b[k+a+8*b]===(w?'n':'N'))return true
 for(const [a,b] of dirs)for(let d=1;inside(x+d*a,y+d*b);d++){
  let p=s.b[k+d*(a+8*b)]
  if(p==='.')continue
  if(white(p)!==w){
   p=p.toLowerCase()
   if(p==='q'||p===(a*b?'b':'r')||d===1&&(p==='k'||a&&b===(w?-1:1)&&p==='p'))return true
  }
  break
 }
 return false
}
export function legal(s){
 const {b,w,c,e}=s,out=[]
 for(let i=0;i<64;i++){
  const P=b[i],p=P.toLowerCase(),x=i%8,y=i>>3
  if(P==='.'||white(P)!==w)continue
  function add(j,promo='',ep=false){
   const a=b.split(''),take=b[j]!=='.'||ep
   a[i]='.';a[j]=promo?(w?promo:promo.toLowerCase()):P
   if(ep)a[j+(w?8:-8)]='.'
   if(p==='k'&&Math.abs(i-j)===2){
    let r=j>i?i+3:i-4
    a[(i+j)/2]=a[r];a[r]='.'
   }
   let rights=c
   if(p==='k')rights=c.replace(w?/[KQ]/g:/[kq]/g,'')
   for(let t of [i,j])rights=rights.replace(({0:'q',7:'k',56:'Q',63:'K'})[t]||'','')
   let next={b:a.join(''),w:!w,c:rights,e:p==='p'&&Math.abs(i-j)===16?(i+j)/2:-1,h:take||p==='p'?0:s.h+1}
   if(!check(next,w))out.push({i,j,promo,take,next})
  }
  if(p==='p'){
   const d=w?-8:8
   for(let dx of [-1,0,1]){
    let j=i+d+dx
    if(x+dx<0||x+dx>7)continue
    if(dx?j!==e&&(b[j]==='.'||white(b[j])===w):b[j]!=='.')continue
    if(j<8||j>=56)for(const t of 'QRBN')add(j,t)
    else add(j,'',j===e&&!!dx)
    if(!dx&&y===(w?6:1)&&b[j+d]==='.')add(j+d)
   }
   continue
  }
  for(const [a,d] of p==='n'?knights:dirs){
   if(p==='b'&&! (a*d)||p==='r'&&a*d)continue
   for(let n=1;inside(x+n*a,y+n*d);n++){
    const j=i+n*(a+8*d)
    if(b[j]==='.'||white(b[j])!==w)add(j)
    if(b[j]!=='.'||p==='n'||p==='k')break
   }
  }
  if(p==='k'&&!check(s))for(const d of [-1,1]){
   if(c.includes(d>0?w?'K':'k':w?'Q':'q')&&b[i+d]==='.'&&b[i+2*d]==='.'&&(d>0||b[i-3]==='.')&&!check(s,w,i+d))add(i+2*d)
  }
 }
 return out
}
export function san(s,m,list=legal(s)){
 let {i,j,take,promo,next}=m,p=s.b[i].toUpperCase(),a=sq(i)
 let others=list.filter(t=>t.i!==i&&t.j===j&&s.b[t.i]===s.b[i])
 let dis=!others.length?'':others.every(t=>t.i%8!==i%8)?a[0]:others.every(t=>(t.i>>3)!==(i>>3))?a[1]:a
 let name=p==='K'&&Math.abs(i-j)===2?(j>i?'O-O':'O-O-O'):(p==='P'?take?a[0]:'':p+dis)+(take?'x':'')+sq(j)+(promo?'='+promo:'')
 return name+(check(next)?legal(next).length?'+':'#':'')
}
export function dead({b}){
 let a=b.replace(/[.k]/gi,'').toLowerCase()
 return !a||a==='n'||(/^b+$/.test(a)&&new Set([...b].flatMap((p,i)=>/b/i.test(p)?[(i+(i>>3))%2]:[])).size===1)
}
export function key(s,moves){return [s.b,s.w,s.c,moves.some(m=>m.j===s.e&&s.b[m.i].toLowerCase()==='p')?s.e:-1].join('/')}
