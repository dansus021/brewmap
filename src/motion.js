// Local coordinates are registered to each island, independent of the layout.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join("")
const spin=(s)=>`<animateTransform attributeName="transform" type="rotate" from="0" to="${s<0?-360:360}" dur="${Math.abs(s)}s" repeatCount="indefinite"/>`
const drift=(xy,s,delay=0)=>`<animateTransform attributeName="transform" type="translate" values="${xy}" dur="${s}s" begin="-${delay}s" repeatCount="indefinite"/>`
const pulse=(s,delay=0)=>`<animate attributeName="opacity" values="0;1;0" dur="${s}s" begin="-${delay}s" repeatCount="indefinite"/>`
function wheel(){
 return `<g transform="translate(413 124) scale(.99 1)">
 <circle r="91" fill="#14223e"/><circle r="88" fill="none" stroke="#ec932c" stroke-width="5"/>
 <circle r="64" stroke="#ffad42" stroke-width="2" fill="none"/>
 <g>${spin(26)}${repeat(16,i=>`<g transform="rotate(${i*22.5})">
 <path d="M0 0L-5 -87H5Z" stroke="#ffc06c" fill="none" stroke-width="1.35"/>
 <path d="M0 -7V-87" stroke="#fff5b3" stroke-width="2.6" stroke-dasharray="3 4"/>
 <circle cy="-88" r="3" fill="#fffabe"/>
 <g transform="translate(0 -81) rotate(${-i*22.5})"><g>${spin(-26)}
 <path d="M-10 0H10L8 13Q0 18 -8 13Z" fill="${i%2?"#ff6333":"#ffae19"}" stroke="#ffdb89"/>
 <path d="M-7 2H7V8H-7Z" fill="#48221a"/><path d="M0 0V9M-9 0H9" stroke="#fff4b6" stroke-width="1.6"/>
 </g></g></g>`)}</g>
 <path d="M-46 100L0 0L47 101" stroke="#f17713" stroke-width="8" fill="none"/>
 <path d="M-46 100L0 0L47 101" stroke="#ffefb8" stroke-width="3" fill="none"/>
 <circle r="11" fill="#f68c18" stroke="#ffee95" stroke-width="4"/><circle r="5" fill="#fffceb"/>
 </g>${repeat(19,i=>`<circle r="1.8" fill="white"><animateMotion path="M370 330 q${i%2?21:-21} -${90+i%4*12} ${(i%2?1:-1)*(i*3+8)} 4" dur="1.45s" begin="-${i*.173}s" repeatCount="indefinite"/></circle>`)}`
}
function mill(){
 return `<g transform="translate(438 118) skewX(-8) scale(1 .91)"><g>${spin(13)}
 ${repeat(4,i=>`<g transform="rotate(${i*90})"><path d="M0 0V-98" stroke="#532214" stroke-width="6"/><path d="M0 -15H21V-98H0Z" fill="#fff2cf" stroke="#71371e" stroke-width="2"/><path d="M10 -15V-98 ${repeat(10,j=>`M0 ${-19-j*8}h21`)}" stroke="#993920" stroke-width="2"/></g>`)}
 <circle r="9" fill="#a32517" stroke="#682810" stroke-width="3"/><circle r="4" fill="#ffb25a"/></g></g>`
}
function glide(){
 return `<g>${drift("0 0;-42 16;-72 3;-42 -6;0 0",14)}
 <g transform="translate(526 78)"><path d="M-63 5C-58 -60 60 -60 64 5Q60 16 53 6Q0 -37 -53 7Q-61 16 -63 5" fill="#f04412" stroke="#ae3d14"/>
 ${repeat(13,i=>`<path d="M${i*9-54} ${-42+(i-6)**2*.88}l${(6-i)*.95} 20" stroke="#ff9820" stroke-width="5" stroke-linecap="round"/>`)}
 <path d="M-58 5L0 69L58 5M-35 -5L0 69L35 -5M-14 -12L0 69L14 -12" stroke="#482617" stroke-width=".85" fill="none"/>
 <circle cy="63" r="4" fill="#d22e0e"/><path d="M0 67v9l-11 -2 -3 6M-8 61l9 9 6 -10" stroke="#282023" stroke-width="5" fill="none"/></g></g>`
}
function orchard(){
 return `${repeat(10,i=>`<g>${drift("0 0;15 40;2 83;25 125",5+i%4,i*1.7)}${pulse(5+i%4,i*1.7)}<g transform="translate(${40+(i*89)%310} ${172+i*13})"><g>${spin(4+i%4)}<path d="M-8 0Q0 -9 9 0Q0 7 -8 0" fill="#b8bf27" stroke="#786815"/></g></g></g>`)}
 <g>${drift("0 0;0 70;0 88;0 80;0 86;0 86",5)}<animate attributeName="opacity" dur="5s" values="1;1;1;1;1;0" repeatCount="indefinite"/>
 <circle cx="179" cy="328" r="9" fill="#d32209"/><circle cx="176" cy="325" r="3" fill="#ff8e5e"/><path d="M179 321l5 -6" stroke="#674a22" stroke-width="3"/></g>`
}
function river(){
 return `<defs><clipPath id="channel"><path d="M330 209L370 206L402 275L302 287Z M286 360L412 331L470 400L362 473L299 505L246 473L341 437L279 409Z"/></clipPath></defs>
 <g clip-path="url(#channel)">${repeat(55,i=>`<path d="M${290+i*41%165} ${197+i*59%290}q7 4 16 -1t15 -2" stroke="${i%3?"#d2fff4":"#59e2ec"}" stroke-width="${1+i%3*.7}" fill="none">${drift("0 0;-19 28;-50 49",2+i%4*.46,i*.6)}${pulse(2+i%4*.46,i*.6)}</path>`)}</g>`
}
function pond(){
 return `${repeat(6,i=>`<g transform="translate(${i%2?417:247} ${i%2?317:306}) scale(1 .23)"><ellipse rx="12" ry="12" fill="none" stroke="#ffe58d" stroke-width="1.3"><animateTransform attributeName="transform" type="scale" values=".6;4.5" dur="4s" begin="-${i*.67}s" repeatCount="indefinite"/>${pulse(4,i*.67)}</ellipse></g>`)}
 ${repeat(25,i=>`<g>${drift("0 0;10 -23;-6 -43",4+i%3,i*.53)}${pulse(4+i%3,i*.53)}<circle fill="#fff3a5" cx="${64+i*57%503}" cy="${148+i*49%215}" r="2.7"/></g>`)}`
}
function bus(){
 return `<g><animateMotion path="M526 354Q447 371 244 465" dur="10s" repeatCount="indefinite"/>
 <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.14;.86;1" dur="10s" repeatCount="indefinite"/>
 <g><animateTransform attributeName="transform" type="scale" values=".5;1.13" dur="10s" repeatCount="indefinite"/>
 <ellipse rx="68" ry="13" fill="#20160c66" transform="rotate(-16)"/>
 <path fill="#15659b" stroke="#06263d" stroke-width="2" d="M-54 0V-41L-42 -76L54 -91L67 -50V-23L5 5Z"/>
 <path fill="#57b4d6" d="M-55 -5V-42L-42 -76H8L6 -1Z"/><path d="M-42 -76H8L54 -91H2Z" fill="#d5e4e6"/>
 <path d="M-48 -45L-40 -70H4L1 -44Z M13 -70L29 -74L31 -48L13 -43Z M34 -75L51 -79L60 -55L36 -49Z" fill="#172a39" stroke="#e6eddb" stroke-width="2"/>
 <path d="M-53 -23L5 -20L65 -40" stroke="#fff7c4" stroke-width="3" fill="none"/>
 ${repeat(3,i=>`<ellipse cx="${[-44,12,55][i]}" cy="${[0,1,-16][i]}" rx="7" ry="12" stroke="#171412" stroke-width="6" fill="#b9b9a9"/>`)}
 <rect x="-55" y="-11" width="61" height="7" fill="#282d2f"/><path d="M-50 -21h10m24 1h12" stroke="#fffcb7" stroke-width="8"/></g></g>`
}
export function motion(city,i){
 const key=city+"-"+i
 const resized=["malang-0","malang-2","batu-1","batu-2"].includes(key)
 if(key==="malang-0")return '<canvas class="train" width="1292" height="1208" aria-hidden="true"></canvas>'
 const draw={batu:[orchard,mill,glide,wheel],malang:[null,river,bus,pond]}[city][i]
 return `<svg class="movement" aria-hidden="true" viewBox="0 0 ${resized?"646 604":"625 585"}" preserveAspectRatio="none">${draw()}</svg>`
}

// Project rolling stock onto the curved track. Each carriage uses its own
// tangent and a depth-dependent scale rather than stretching a train bitmap.
function train(canvas,t){
 const ctx=canvas.getContext("2d")
 ctx.setTransform(2,0,0,2,0,0)
 ctx.clearRect(0,0,646,604)
 const track=[[510,264],[540,272],[562,284],[571,302],[554,328],[519,353],[461,386],[382,423],[307,456],[218,495]]
 function point(u){
  const n=Math.floor(u),f=u-n
  const at=k=>track[Math.min(9,Math.max(0,k))]
  return [0,1].map(j=>{
    const [a,b,c,d]=[-1,0,1,2].map(k=>at(k+n)[j])
    return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
  })
 }
 function poly(color,...points){
  ctx.beginPath()
  for(const [x,y] of points)ctx.lineTo(x,y)
  ctx.closePath();ctx.fillStyle=color;ctx.fill()
 }
 const head=4.6+((t+5)%15)*.285
 for(let i=3;i>=0;i--){
  const u=head-i*1.44
  if(u<3.5)continue
  const [x,y]=point(u),[bx,by]=point(u-1.36)
  const w=14+(y-300)*.121, h=w*2.45
  ctx.globalAlpha=Math.max(0,Math.min(1,(u-3.5)*1.7,(8.82-head)*2,(head-4.6)*2))
  const q=(a,b,c)=>[x+(bx-x)*a+w*b,y+(by-y)*a-h*c*(1-.15*a)+b*3]
  function wall(color,a,b,c,d){
   poly(color,q(a,1,c),q(b,1,c),q(b,1,d),q(a,1,d))
  }
  poly("#25161277",q(0,-1,0),q(1,-1,0),q(1,1.3,0),q(0,1.3,0))
  wall("#232124",0,1,0,.26)
  wall("#f3e7d0",0,1,.2,1)
  wall("#ac947c",.01,.99,.2,.245)
  wall("#3a2923",.96,1,.19,.98)
  for(const a of [.14,.82]){ctx.fillStyle="#211c19";ctx.beginPath();ctx.ellipse(...q(a,1,.12),w*.18,w*.26,.2,0,7);ctx.fill();ctx.fillStyle="#a89375";ctx.beginPath();ctx.arc(...q(a,1,.12),w*.09,0,7);ctx.fill()}
  wall("#d94d16",0,1,.3,i?.39:.58)
  for(let j=0;j<6;j++){
   const a=.04+j*.16
   wall("#1d3240",a,a+.125,.62,.87)
   wall("#597283",a,a+.125,.77,.84)
   wall("#97856e",a,a+.01,.25,.61)
  }
  poly("#b7b7b9",q(0,-1,1),q(1,-1,1),q(1,1,1),q(0,1,1))
  for(let k=1;k<14;k++){const a=k/15;poly("#958c8077",q(a,-.8,1),q(a,.85,1),q(a+.017,.85,1),q(a+.017,-.8,1))}
  poly("#71685e",q(.25,-.5,1),q(.25,.5,1),q(.67,.5,1),q(.67,-.5,1))
  poly("#9e988e",q(.25,-.5,1.05),q(.25,.5,1.05),q(.67,.5,1.05),q(.67,-.5,1.05))
  wall("#fff",0,1,.96,1)
  poly("#f9ecd5",q(0,-1,.12),q(0,1,.12),q(0,1,1),q(0,-1,1))
  poly("#b63016",q(0,-1,.09),q(0,1,.09),q(0,1,.29),q(0,-1,.29))
  poly("#423930",q(0,-1,.26),q(0,1,.26),q(0,1,.34),q(0,-1,.34))
  poly("#6b3e2e",q(0,-.25,.12),q(0,.25,.12),q(0,.25,.31),q(0,-.25,.31))
  for(const b of [-.93,.04]){
    poly("#23343c",q(0,b,.63),q(0,b+.87,.63),q(0,b+.87,.91),q(0,b,.91))
    poly("#486073",q(0,b+.04,.82),q(0,b+.82,.82),q(0,b+.82,.89),q(0,b+.04,.89))
    ctx.fillStyle="#fff9a3";ctx.shadowColor="#ffb523";ctx.shadowBlur=8;ctx.beginPath();ctx.arc(...q(0,b+.41,.43),w*.12,0,7);ctx.fill();ctx.shadowBlur=0
  }
 }
}
export function runMotion(host){
 const reduce=matchMedia("(prefers-reduced-motion: reduce)")
 let visible=true,frame,last=-100,time=0
 const svg=host.querySelector(".movement")
 const canvas=host.querySelector(".train")
 function loop(ms){
  if(ms-last>=32){
    time+=Math.min(60,ms-last)/1000
    train(canvas,time)
    last=ms
  }
  frame=requestAnimationFrame(loop)
 }
 function sync(){
   cancelAnimationFrame(frame)
   if(!visible||document.hidden||reduce.matches){
     svg?.pauseAnimations()
     if(canvas&&reduce.matches)train(canvas,0)
   }else if(canvas)frame=requestAnimationFrame(loop)
   else svg?.unpauseAnimations()
 }
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()})
 observer.observe(host)
 reduce.addEventListener("change",sync)
 document.addEventListener("visibilitychange",sync)
 sync()
 return ()=>{cancelAnimationFrame(frame);observer.disconnect();reduce.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync)}
}
