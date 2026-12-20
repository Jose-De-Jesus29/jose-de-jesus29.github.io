'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], app=$('#app')
const root=document.documentElement
function theme(){ $('#theme').textContent=root.dataset.theme==='light'?'☾ Dark':'☼ Light' }
theme()
$('#theme').onclick=()=>{root.dataset.theme=root.dataset.theme==='light'?'dark':'light';theme();try{localStorage.theme=root.dataset.theme}catch{}}
function select(b){for(const c of b.parentElement.querySelectorAll('button'))c.setAttribute('aria-pressed',c===b)}
for(let b of all('.filters button'))b.onclick=()=>{select(b);for(let c of all('.card'))c.hidden=b.textContent!=='All'&&!c.dataset.tags.includes(b.textContent)}
for(let b of all('[data-pdf]'))b.onclick=()=>{select(b);$('iframe').src=$('#download').href=b.dataset.pdf}
for(let b of all('.photo'))b.onclick=()=>{$('dialog img').src=b.firstChild.src;$('dialog').showModal()}
$('dialog button').onclick=()=>$('dialog').close()
const statusLine='<p role="status" id="status"></p>',say=t=>$('#status').textContent=t
const delay=t=>new Promise(ok=>setTimeout(ok,matchMedia('(prefers-reduced-motion:reduce)').matches?0:t))
function awale(){
app.innerHTML='<p>Pick a pit on your side. Seeds move counterclockwise, skipping the starting pit. Finish in an opposing pit with two or three seeds to claim them and any consecutive matching pits behind it.</p><b id="score"></b><div class="board"></div>'+statusLine+'<div class="row"><button id="new">New match</button><button id="save">Save turn</button><button id="load">Resume saved match</button></div><details><summary>How the C game works</summary><p>Slots 0–11 store the board and slots 12–13 hold scores. The active player is saved separately. A match ends when one row empties. The other player collects the remaining seeds. This browser version saves on this device.</p></details>'
let a,p,busy,over,saved
try{saved=JSON.parse(localStorage.awale||'null')}catch{}
function draw(lit=-1){
 $('#score').textContent='Player 2 (top) · '+a[13]+'     /     Player 1 (bottom) · '+a[12]
 let board=$('.board');board.replaceChildren()
 for(let i of [11,10,9,8,7,6,0,1,2,3,4,5]){
 let b=document.createElement('button');b.textContent=a[i];b.disabled=busy||over||!a[i]||Math.floor(i/6)!==p
 b.setAttribute('aria-label','Player '+(1+Math.floor(i/6))+' pit '+(1+i%6)+', '+a[i]+' seeds')
 if(i===lit)b.className='lit'
 for(let j=0;j<Math.min(12,a[i]);j++){let d=document.createElement('i'),r=j*Math.PI*2/Math.min(12,a[i]);d.style.left=46+34*Math.cos(r)+'%';d.style.top=46+34*Math.sin(r)+'%';b.append(d)}
 b.onclick=()=>move(i);board.append(b)
 }
 $('#new').disabled=busy;$('#save').disabled=busy||over;$('#load').disabled=busy||!saved
}
async function move(start){
 if(busy||over)return
 busy=true;let n=a[start],i=start,points=0;a[start]=0
 while(n){i=(i+1)%12;if(i===start)continue;a[i]++;n--;draw(i);await delay(115)}
 while(i>=0&&Math.floor(i/6)===1-p&&[2,3].includes(a[i])){points+=a[i];a[i--]=0}
 a[12+p]+=points;p=1-p
 over=![0,6].every(k=>a.slice(k,k+6).some(Boolean))
 if(over){for(let j=0;j<12;j++){a[12+Math.floor(j/6)]+=a[j];a[j]=0}}
 busy=false;draw();say(over?(a[12]===a[13]?'Draw.':'Player '+(a[12]>a[13]?1:2)+' wins!'):(points?'Captured '+points+'. ':'')+'Player '+(p+1)+' to move.')
}
function start(state){a=state?state.a.slice():Array(12).fill(4).concat(0,0);p=state?state.p:0;busy=over=false;draw();say('Player '+(p+1)+' to move.')}
$('#new').onclick=()=>start();$('#save').onclick=()=>{saved={a:a.slice(),p};try{localStorage.awale=JSON.stringify(saved);say('Turn saved on this device.')}catch{say('Turn saved for this session.')}draw()}
$('#load').onclick=()=>start(saved);start()
}
async function music(){
const original=await fetch('/songs.json').then(r=>r.json());let songs=original.slice()
app.innerHTML='<p>Search the ENGS 20 dataset by track or album. The bars show track lengths in display order. The first column keeps each record’s original position.</p><div class="row"><input id="search" type="search" aria-label="Search tracks" placeholder="Track or album"><select aria-label="Sort by" id="sort"><option value="0">File order</option><option value="1">Title A–Z</option><option value="2">Shortest first</option><option value="3">Oldest first</option><option value="4">Newest first</option></select><button id="reset">Restore dataset</button></div><div id="sortviz"></div><pre id="terminal" role="status"></pre><div class="scroll"><table><thead><tr><th>Row</th><th>Title</th><th>Album</th><th>Year</th><th>Time</th><th>Track</th><th>Edit</th></tr></thead><tbody></tbody></table></div><details><summary>Add a track</summary><form class="row"><input required maxlength="45" placeholder="Title" aria-label="Title"><input required maxlength="45" placeholder="Album" aria-label="Album"><input required type="number" min="1900" max="2100" placeholder="Year" aria-label="Year"><input required pattern="[0-9]{1,2}:[0-5][0-9]" placeholder="m:ss" aria-label="Duration"><input required type="number" min="1" max="999" placeholder="Track #" aria-label="Track number"><button>Add</button></form><p>Changes last until you reload the page.</p></details>'
const clean=x=>x.replaceAll('_',' '),time=s=>s[3].replace('.',':').split(':').map((x,i)=>i?x.slice(0,2).padEnd(2,'0'):x).join(':'),seconds=s=>{let [m,t]=time(s).split(':');return m*60+Number(t)}
function draw(){
 let order=songs.map((s,i)=>i).filter(i=>songs[i]&&clean(songs[i].slice(0,2).join(' ')).toLowerCase().includes($('#search').value.toLowerCase()))
 const cmp=(i,j)=>{let a=songs[i],b=songs[j];return [i-j,a[0].localeCompare(b[0]),seconds(a)-seconds(b),a[2]-b[2],b[2]-a[2]][$('#sort').value]}
 for(let n=order.length-1;n>0;n--)for(let j=0;j<n;j++)if(cmp(order[j],order[j+1])>0)[order[j],order[j+1]]=[order[j+1],order[j]]
 $('tbody').replaceChildren();$('#sortviz').replaceChildren()
 $('#terminal').textContent='> '+order.length+(order.length===1?' track':' tracks')+'   |   display rows: '+order.slice(0,10).map(i=>i+1).join(' ')+(order.length>10?' …':'')
 let max=Math.max(1,...order.map(i=>seconds(songs[i])))
 for(let i of order){let s=songs[i],tr=$('tbody').insertRow(),bar=document.createElement('i');bar.title=clean(s[0])+' · '+time(s);bar.style.height=100*seconds(s)/max+'%';$('#sortviz').append(bar)
 for(let v of [i+1,clean(s[0]),clean(s[1]),s[2],time(s),s[5]])tr.insertCell().textContent=v
 let b=document.createElement('button');b.textContent='×';b.setAttribute('aria-label','Remove '+s[0]);b.onclick=()=>{songs[i]=null;draw()};tr.insertCell().append(b)}
}
$('#sort').onchange=$('#search').oninput=draw
$('#reset').onclick=()=>{songs=original.slice();$('#search').value='';$('#sort').value='0';draw()}
$('form').onsubmit=e=>{e.preventDefault();let [t,a,y,d,n]=all('form input').map(i=>i.value.trim());if(!t||!a)return;songs.push([t,a,y,d,'',n]);e.target.reset();$('#search').value=t;draw()};draw()
}
function rfid(){
const steps=[
 ['Locked','Try an unregistered card at the reader.','Scan Card A'],
 ['Access denied','Card A has no permission yet. The master card starts an edit.','Scan master card'],
 ['Admin mode','The next card you scan will be added to the access list.','Authorize Card A'],
 ['Card A authorized','Now test the card as a visitor.','Scan Card A'],
 ['Access granted','The servo opens briefly. To remove access, start another edit.','Scan master card'],
 ['Admin mode','Card A is already authorized, so scanning it again removes it.','Revoke Card A'],
 ['Card A removed','Test the same card one last time.','Scan Card A'],
 ['Access denied','Card A can no longer open the lock.','Try again']
]
app.innerHTML='<div class="reader"><div class="signal" aria-live="polite"><div class="lamp"></div><b></b><div class="arm"></div></div><div><small id="progress"></small>'+statusLine+'<div class="row"><button class="btn" id="scan"></button><button id="restart">Reset</button></div></div></div>'
let timer
function show(i){
 clearTimeout(timer)
 const [state,hint,action]=steps[i]
 $('.signal b').textContent=state
 $('#progress').textContent=i===7?'Complete':'Step '+(i+1)+' of 7'
 say(hint)
 $('#scan').textContent=action
 $('#scan').onclick=()=>show((i+1)%steps.length)
 $('#restart').hidden=i===0||i===7
 $('.lamp').className='lamp '+(i===4?'on':i===1||i===7?'denied':i===2||i===5?'editing':'')
 $('.arm').style.transform=i===4?'rotate(-100deg)':''
 if(i===4)timer=setTimeout(()=>{$('.arm').style.transform=''},1000)
}
$('#restart').onclick=()=>show(0)
show(0)
}
function clock(){
app.innerHTML='<div class="lcd"></div><div class="row"><button>Preview minute 07</button><button>Live time</button></div><p>Local time with a sample day counter and message. The Arduino uses a real-time clock and a 16 × 2 LCD.</p>'
let preview=false
function tick(){let d=new Date(),days=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,0,1))/86400000)
$('.lcd').textContent=preview||d.getMinutes()===7?'A special minute\nMake a wish!    ':('Day:'+days).padEnd(10)+'Hr:'+d.getHours()+'\n'+('Min:'+d.getMinutes()).padEnd(10)+'Sec:'+d.getSeconds()}
all('.demo button').forEach((b,i)=>b.onclick=()=>{preview=!i;tick();if(i&&new Date().getMinutes()===7)$('.lcd').textContent=new Date().toLocaleTimeString()});tick();setInterval(tick,1000)
}
function circuits(){
app.innerHTML='<div class="row modes"><button>Capacitors</button><button>Conductivity</button><button>Mini piano</button></div><div class="signal"></div><div class="row controls"></div>'+statusLine
let timer,ctx
function show(b,i){clearInterval(timer);select(b);let box=$('.controls');box.replaceChildren();$('.signal').innerHTML='<div class="lamp"></div><b>LED</b>'
function button(label,fn){let x=document.createElement('button');x.textContent=label;x.onclick=fn;box.append(x)}
if(i===0){say('Charge the capacitors, then disconnect the battery to watch the LED fade.');let q=0
function light(){let a=$('.lamp');a.className='lamp on';a.style.opacity=q;$('.signal b').textContent=Math.round(q*100)+'% relative voltage'}
button('Charge',()=>{clearInterval(timer);q=1;light()});button('Disconnect',()=>{clearInterval(timer);timer=setInterval(()=>{q*=.93;if(q<.005){clearInterval(timer);q=0}light()},100)})}
if(i===1){say('Bridging the contacts lets a small current switch the transistor on.');button('Bridge contacts',()=>{$('.lamp').classList.add('on');$('.signal b').textContent='LED + buzzer active'});button('Release',()=>{$('.lamp').classList.remove('on');$('.signal b').textContent='Open circuit'})}
if(i===2){say('Choose a note to hear a short buzzer tone.');$('.signal').textContent='Select a note';[262,294,330,349,392,440,494].forEach((f,j)=>button('CDEFGAB'[j],()=>{ctx??=new AudioContext();ctx.resume();let o=ctx.createOscillator(),g=ctx.createGain();o.type='square';o.frequency.value=f;g.gain.value=.03;o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.2);$('.signal').textContent=f+' Hz'}))}
}
all('.modes button').forEach((b,i)=>b.onclick=()=>show(b,i));$('.modes button').click()
}
async function scoop(){
app.innerHTML='<p>Drag to rotate the scoop. Adjust the separation to see the lid and three compartments.</p><canvas tabindex="0" aria-label="Scoop model. Use arrow keys to rotate."></canvas><div class="row"><label>Separate lid <input type="range" min="0" max="52" value="25" id="gap"></label><label>Zoom <input type="range" min="60" max="220" value="100" id="zoom"></label><button>Reset view</button></div><p>Cup 4.0 STL and Fusion assembly lid. Alignment is approximate.</p>'
const meshes=await Promise.all(['cup','lid'].map(n=>fetch('/'+n+'.json').then(r=>r.json())))
const c=$('canvas'),ctx=c.getContext('2d')
let yaw=-.62,pitch=.79
function draw(){
let w=c.width=c.clientWidth*2,h=c.height=c.clientHeight*2,k=Math.min(w/124,h/112)*$('#zoom').value/100,gap=Number($('#gap').value)
let a=Math.cos(yaw),b=Math.sin(yaw),u=Math.cos(pitch),v=Math.sin(pitch)
let faces=[]
meshes.forEach((m,l)=>{for(let tri of m){
 let pts=tri.map(([x,y,z])=>{y+=29;z+=l?13+gap:0;z-=8+gap*.44;let X=x*a-y*b,Y=x*b+y*a;return [w/2+X*k,h/2-(Y*u+z*v)*k,z*u-Y*v]})
 let [p,q,r]=pts,d=q[0]-p[0],e=q[1]-p[1],f=(q[2]-p[2])*k,g=r[0]-p[0],j=r[1]-p[1],z=(r[2]-p[2])*k
 let nx=e*z-f*j,ny=f*g-d*z,nz=d*j-e*g
 let brightness=38+32*Math.abs((nx*.32+ny*.55+nz*.72)/(Math.hypot(nx,ny,nz)||1))
 faces.push([p,q,r,p[2]+q[2]+r[2],l,brightness])}})
 faces.sort((a,b)=>a[3]-b[3])
 for(let [p,q,r,,l,br] of faces){ctx.fillStyle=ctx.strokeStyle='hsl('+(l?36:173)+' 56% '+br+'%)';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(...p.slice(0,2));ctx.lineTo(...q.slice(0,2));ctx.lineTo(...r.slice(0,2));ctx.closePath();ctx.fill();ctx.stroke()}
}
c.onpointerdown=e=>c.setPointerCapture(e.pointerId)
c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId)){yaw+=e.movementX*.012;pitch-=e.movementY*.012;draw()}}
c.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();yaw+=e.key==='ArrowLeft'?-.2:e.key==='ArrowRight'?.2:0;pitch+=e.key==='ArrowUp'?.2:e.key==='ArrowDown'?-.2:0;draw()}}
$('.demo button').onclick=()=>{yaw=-.62;pitch=.79;$('#gap').value=25;$('#zoom').value=100;draw()}
$('#gap').oninput=$('#zoom').oninput=draw;new ResizeObserver(draw).observe(c);draw()
}
if(app)Promise.resolve([scoop,rfid,clock,awale,music,circuits][Number(document.body.dataset.demo)]()).catch(e=>{console.error(e);app.textContent='This demonstration could not load. Refresh to retry.'})
