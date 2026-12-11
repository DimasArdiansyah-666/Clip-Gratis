const $=i=>document.getElementById(i),V=$('v'),C=$('c'),X=C.getContext('2d');
let cues=[],clips=[],mIn=null,busy=false;
const st=t=>$('st').textContent=t,fm=s=>new Date(s*1000).toISOString().substr(11,8);
$('vf').onchange=e=>{const f=e.target.files[0];if(f){V.src=URL.createObjectURL(f);st('Video dimuat: '+f.name)}};
const ts=s=>s.trim().split(' ')[0].replace(',','.').split(':').map(Number).reduce((a,b)=>a*60+b,0);
$('sf').onchange=async e=>{const f=e.target.files[0];if(!f)return;
cues=(await f.text()).replace(/\r/g,'').split(/\n\s*\n/).map(b=>{const l=b.split('\n'),i=l.findIndex(x=>x.includes('-->'));if(i<0)return null;const[a,c]=l[i].split('-->');return{s:ts(a),e:ts(c),t:l.slice(i+1).join(' ').replace(/<[^>]+>/g,'').trim()}}).filter(x=>x&&x.t);
st(cues.length+' baris subtitle dimuat. Tekan “Cari klip”.')};
const HOOK=/\b(rahasia|ternyata|kenapa|mengapa|jangan|penting|gila|cara|tips|kesalahan|terbaik|uang|sukses|bahaya|fakta|banyak orang|nggak nyangka|serius|why|how|secret|never|best|mistake|truth)\b/gi;
$('au').onclick=()=>{if(!cues.length)return st('Muat file subtitle dulu: alat menilai momen dari isi pembicaraan.');
const L=+$('len').value,N=+$('num').value,cand=[];
for(let i=0;i<cues.length;i++){let txt='',last=cues[i].e;for(let j=i;j<cues.length&&cues[j].e<=cues[i].s+L;j++){txt+=' '+cues[j].t;last=cues[j].e}
const w=txt.split(/\s+/).length,d=last-cues[i].s;if(d<L*.6)continue;const f=cues[i].t;
const sc=(txt.match(HOOK)||[]).length*3+(txt.match(/\?/g)||[]).length*2+(txt.match(/!/g)||[]).length+w/d*2+((f.match(HOOK)||f.includes('?'))?6:0);
cand.push({s:cues[i].s,e:last,sc,title:f})}
cand.sort((a,b)=>b.sc-a.sc);clips=[];
for(const c of cand){if(clips.length>=N)break;if(clips.every(k=>c.e<=k.s||c.s>=k.e))clips.push(c)}
clips.sort((a,b)=>a.s-b.s);show();st(clips.length+' klip ditemukan, diurutkan menurut waktu.')};
$('mi').onclick=()=>{mIn=V.currentTime;$('mk').textContent='Awal: '+fm(mIn)};
$('mo').onclick=()=>{if(mIn==null||V.currentTime<=mIn)return st('Tandai awal dulu, lalu putar ke titik akhir.');
const c=cues.find(x=>x.s>=mIn);clips.push({s:mIn,e:V.currentTime,sc:0,title:c?c.t:''});mIn=null;$('mk').textContent='';show()};
function show(){$('list').innerHTML=clips.map((c,i)=>`<div class="clip"><b>${(c.title||'Klip manual').replace(/</g,'&lt;').slice(0,90)}</b>
<small>${fm(c.s)}–${fm(c.e)} · skor ${c.sc.toFixed(1)}</small><div class="row">
<input type="number" step=".1" value="${c.s.toFixed(1)}" onchange="clips[${i}].s=+this.value"><input type="number" step=".1" value="${c.e.toFixed(1)}" onchange="clips[${i}].e=+this.value">
<button onclick="prev(${i})">Putar</button><button class="p" onclick="render(${i})">Render</button><button onclick="clips.splice(${i},1);show()">Hapus</button></div></div>`).join('')}
function prev(i){const c=clips[i];V.currentTime=c.s;V.play();V.ontimeupdate=()=>{if(V.currentTime>=c.e){V.pause();V.ontimeupdate=null}}}
function wrap(t,mw){const w=t.split(' '),L=[];let l='';for(const x of w){if(X.measureText(l+' '+x).width>mw&&l){L.push(l);l=x}else l=l?l+' '+x:x}L.push(l);return L.slice(0,3)}
function draw(c,t){const W=C.width,H=C.height,p=t-c.s,T=.6,tr=$('tr').value,k=Math.min(1,p/T),q=Math.max(0,Math.min(1,(c.e-t)/T));
let a=1,s=1,dx=0;if(tr=='fade')a=Math.min(k,q);if(tr=='zoom'){s=1+.2*(1-k)+.1*(1-q);a=Math.min(1,k*2,q*2)}if(tr=='slide')dx=(1-k)*W-(1-q)*W;
X.fillStyle='#000';X.fillRect(0,0,W,H);const vw=V.videoWidth||16,vh=V.videoHeight||9,r=Math.max(W/vw,H/vh)*s;
X.globalAlpha=a;X.drawImage(V,(W-vw*r)/2+dx,(H-vh*r)/2,vw*r,vh*r);X.globalAlpha=1;X.textAlign='center';X.lineJoin='round';
if($('hk').checked&&p<3&&c.title){X.font=`800 ${W*.055}px Archivo,sans-serif`;const L=wrap(c.title,W*.82),lh=W*.07,y0=H*.12;
X.fillStyle='rgba(0,0,0,.65)';X.fillRect(W*.06,y0-lh,W*.88,lh*L.length+lh*.5);X.fillStyle='#fff';L.forEach((l,i)=>X.fillText(l,W/2,y0+i*lh))}
const cu=cues.find(x=>t>=x.s&&t<x.e);if(!cu)return;const ws=cu.t.split(/\s+/),i=Math.min(ws.length-1,Math.floor((t-cu.s)/(cu.e-cu.s)*ws.length)),g=Math.floor(i/3)*3,gr=ws.slice(g,g+3);
const fs=W*.08;X.font=`800 ${fs}px Archivo,sans-serif`;X.textAlign='left';const sp=X.measureText(' ').width,tw=gr.reduce((n,w)=>n+X.measureText(w.toUpperCase()).width,0)+sp*(gr.length-1);
let x=(W-tw)/2,y=H*.74;X.lineWidth=fs*.18;X.strokeStyle='#000';
gr.forEach((w,j)=>{w=w.toUpperCase();X.strokeText(w,x,y);X.fillStyle=g+j==i?'#ffd60a':'#fff';X.fillText(w,x,y);x+=X.measureText(w).width+sp})}
async function render(i){if(busy)return;const c=clips[i];if(!V.src)return st('Muat video dulu.');busy=true;
const[w,h]=$('fmt').value.split('x').map(Number);C.width=w/2;C.height=h/2;V.ontimeupdate=null;V.pause();V.currentTime=c.s;await new Promise(r=>V.onseeked=r);
const vs=V.captureStream?V.captureStream():V.mozCaptureStream(),ms=new MediaStream([...C.captureStream(30).getVideoTracks(),...vs.getAudioTracks()]);
const mt=['video/webm;codecs=vp9,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m)),rec=new MediaRecorder(ms,{mimeType:mt,videoBitsPerSecond:6e6}),ch=[];
rec.ondataavailable=e=>e.data.size&&ch.push(e.data);rec.start(1000);await V.play();st('Merender klip… biarkan tab ini tetap terbuka.');
await new Promise(res=>{(function lp(){const t=V.currentTime;draw(c,t);if(t>=c.e||V.ended){V.pause();res()}else requestAnimationFrame(lp)})()});
rec.stop();await new Promise(r=>rec.onstop=r);$('out').src=URL.createObjectURL(new Blob(ch,{type:'video/webm'}));busy=false;st('Klip selesai dirender. Lihat di “Hasil render”.')}
