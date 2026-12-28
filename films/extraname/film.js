// My Teacher Calls One Extra Name. The classroom, the register and the handwriting are all built here in code.
import {THREE,lerp,io,out3,smooth,clamp,rnd} from '../../engine.js';
import * as K from '../../kit.js';
import {CAM} from '../../looks.js';
import TL from './timeline.js';
const L=i=>TL.lines[i],W=(i,k)=>L(i).words[k][1],MAYA='Female_Adult_12_tee',ELI='Male_Adult_01',TEA='Business_Female_04',GIA='Female_Adult_14',BEN='Male_Adult_16',CAL='Male_Adult_12',LEO='Male_Adult_06';
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
// seats: [x,z] of the person. The desk stands .46 m in front. SPARE is the desk that has no chair.
const SEAT={gia:[-.80,.1],ben:[.80,.1],cal:[-1.02,-1.5],maya:[0,-1.35],spare:[1.02,-1.5]},BACK=[.42,-2.85],TP=[-.34,2.75],BK=[2.35,.80,3.1];
let chairs={},cards={},page,pageC,pen,book,lamps,dust,pencil,scuff,last={};

// ---------- handwriting: strokes that write themselves ----------
const G={E:[[.62,.02,.1,.04,.12,.5,.1,.98,.66,.95],[.1,.5,.5,.48]],l:[[.12,-.02,.1,.6,.14,.96,.3,.95]],i:[[.1,.42,.1,.8,.14,.97,.28,.93],[.1,.2,.13,.23]],M:[[.05,1,.12,.04,.42,.66,.74,.03,.84,1]],a:[[.56,.5,.3,.38,.08,.62,.14,.94,.4,.94,.56,.6,.56,.46],[.56,.46,.56,.86,.64,.97,.76,.9]],y:[[.06,.42,.12,.72,.32,.8,.5,.44],[.52,.42,.46,.9,.34,1.3,.1,1.28]]},WD={E:.7,l:.32,i:.32,M:.95,a:.74,y:.62};
const pts=(s)=>{const V=[];for(let i=0;i<s.length;i+=2)V.push(new THREE.Vector3(s[i],s[i+1],0));return V.length>2?new THREE.CatmullRomCurve3(V,false,'catmullrom',.5).getPoints(26):V};
const INK={};for(const w of['Eli','Maya']){let x=0;const o=[];for(const c of w){for(const s of G[c])o.push(pts(s).map(p=>[x+p.x,p.y]));x+=WD[c]}INK[w]={o,w:x,n:o.reduce((s,q)=>s+q.length-1,0)}}
function write(g,w,x,y,h,k,col){const I=INK[w];let n=I.n*clamp(k),tip=null;g.strokeStyle=col;g.lineCap=g.lineJoin='round';for(const q of I.o){if(n<=0)break;g.lineWidth=h*.085;g.beginPath();q.forEach((p,i)=>{if(i-1>n)return;const X=x+p[0]*h,Y=y+p[1]*h;i?g.lineTo(X,Y):g.moveTo(X,Y);tip=[X,Y]});g.stroke();n-=q.length-1}return tip||[x+I.o[0][0][0]*h,y+I.o[0][0][1]*h]}
// ---------- the register page, 1024 x 1024 ----------
const ROW=i=>215+i*142;
function drawPage(names,ticks,fade,extra,k){const key=[names,ticks.map(t=>t.toFixed(2)),fade.toFixed(2),extra,k.toFixed(3)].join();if(last.page===key)return last.tip;last.page=key;const g=pageC;g.fillStyle='#efe7d2';g.fillRect(0,0,1024,1024);for(let i=0;i<260;i++){g.fillStyle=`rgba(120,90,50,${.03*rnd(i)})`;g.beginPath();g.arc(rnd(i*3)*1024,rnd(i*7)*1024,8+60*rnd(i*5),0,7);g.fill()}
 g.fillStyle='#5a5348';g.font='700 58px Poppins, sans-serif';g.textAlign='left';g.fillText('Class register',80,92);g.strokeStyle='#8fa3b8';g.lineWidth=3;for(let i=0;i<6;i++){g.beginPath();g.moveTo(0,ROW(i)+34-0);g.lineTo(1024,ROW(i)+34);g.stroke()}g.strokeStyle='#c4483c';g.lineWidth=4;g.beginPath();g.moveTo(650,120);g.lineTo(650,1024);g.stroke();
 names.forEach((n,i)=>{g.font='700 104px Poppins, sans-serif';g.fillStyle='#1d1b1a';g.globalAlpha=n==='Maya'?1-fade:1;g.fillText(n,86,ROW(i));g.globalAlpha=1;const q=ticks[i]||0;if(q>0){g.strokeStyle='#23409a';g.lineWidth=15;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(470,ROW(i)-42);const a=clamp(q*2.5),b=clamp((q-.4)/.6);g.lineTo(470+36*a,ROW(i)-42+38*a);if(b>0)g.lineTo(506+84*b,ROW(i)-4-88*b);g.stroke()}});
 const tip=write(g,extra,120,ROW(5)-150,134,k,'#6d1414');page.needsUpdate=true;return last.tip=tip}
const onPage=(x,y)=>[BK[0]+(x/1024-.5)*.30,BK[1]+.012,BK[2]+(y/1024-.5)*.30];
const PG1=['Chloe','Maya','Omar','Ruben'],PG2=['Chloe','Eli','Omar','Ruben'];
function card(n,txt,a=1){const c=cards[n],key=txt+a.toFixed(2);if(c.key===key)return;c.key=key;const g=c.g;g.fillStyle='#e9e6dc';g.fillRect(0,0,512,224);g.globalAlpha=a;g.fillStyle='#16181d';g.font='700 150px Poppins, sans-serif';g.textAlign='center';let f=150;while(g.measureText(txt).width>470){f-=4;g.font=`700 ${f}px Poppins, sans-serif`}g.fillText(txt,256,165);g.globalAlpha=1;c.t.needsUpdate=true}

function setup(api){const X=api.extra,M=(c,r=.8,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o}),B=(p,w,h,d,x,y,z,m,sh=1)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=!!sh;o.receiveShadow=true;p.add(o);return o};
 const noise=(w,h,f)=>{const[c,g]=cv(w,h);f(g,w,h);const t=tex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
 // floor tiles, painted walls, wood
 const floorT=noise(512,512,(g,w)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=rnd(i*5+j*13)*14;g.fillStyle=(i+j)%2?`rgb(${116+v},${112+v},${100+v})`:`rgb(${84+v},${88+v},${84+v})`;g.fillRect(i*128,j*128,128,128)}for(let i=0;i<1500;i++){g.fillStyle=`rgba(${rnd(i)>.5?'255,250,235':'20,20,20'},${.07*rnd(i*3)})`;g.fillRect(rnd(i*7)*w,rnd(i*11)*w,2+rnd(i)*30,1+rnd(i*2)*2)}g.strokeStyle='rgba(20,20,18,.55)';g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,512);g.moveTo(0,i*128);g.lineTo(512,i*128);g.stroke()}});floorT.repeat.set(3.4,3.9);
 const wallT=noise(512,512,(g)=>{g.fillStyle='#b9bda9';g.fillRect(0,0,512,512);g.fillStyle='#5f7a72';g.fillRect(0,310,512,202);g.fillStyle='#46574f';g.fillRect(0,304,512,8);for(let i=0;i<900;i++){g.fillStyle=`rgba(${rnd(i*2)>.6?'255,255,240':'30,34,28'},${.022*rnd(i*3)})`;g.beginPath();g.arc(rnd(i*7)*512,rnd(i*11)*512,2+rnd(i)*26,0,7);g.fill()}});wallT.repeat.set(2,1);
 const woodT=noise(512,256,(g)=>{g.fillStyle='#b98a58';g.fillRect(0,0,512,256);for(let i=0;i<170;i++){g.strokeStyle=`rgba(${rnd(i)>.5?'90,56,26':'226,182,130'},${.10+.16*rnd(i*3)})`;g.lineWidth=.6+rnd(i*5)*2.4;const y=rnd(i*7)*256;g.beginPath();g.moveTo(0,y);for(let x=0;x<=512;x+=32)g.lineTo(x,y+Math.sin(x*.012+i)*4);g.stroke()}});
 const wood=M('#ffffff',.5,{map:woodT}),wall=M('#ffffff',.92,{map:wallT}),metal=M('#6d747a',.35,{metalness:.7}),white=M('#dcdad0',.7);
 B(X,6.8,.1,7.8,0,-.05,.3,M('#ffffff',.42,{map:floorT}),0);B(X,6.8,.1,7.8,0,3.05,.3,M('#c9cac2',.95),0);B(X,6.8,3,.1,0,1.5,-3.65,wall,0);B(X,6.8,3,.1,0,1.5,4.25,wall,0);B(X,.1,3,7.8,3.45,1.5,.3,wall,0);B(X,.1,3,7.8,-3.45,1.5,.3,wall,0);
 // windows on the left: a pale morning outside
 const skyT=noise(256,512,(g)=>{const q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,'#c9d8ea');q.addColorStop(.6,'#e6ebee');q.addColorStop(.72,'#7e8d86');q.addColorStop(1,'#58645c');g.fillStyle=q;g.fillRect(0,0,256,512);g.filter='blur(5px)';for(let i=0;i<34;i++){g.fillStyle=`rgba(60,74,66,${.25+.3*rnd(i)})`;g.beginPath();g.arc(rnd(i*3)*256,330+rnd(i*5)*90,18+rnd(i*7)*34,0,7);g.fill()}g.filter='none'});
 const sky=new THREE.MeshBasicMaterial({map:skyT});sky.color.setScalar(1.55);for(const z of[-2.2,-.1,2.0]){B(X,.02,1.55,1.5,-3.39,1.78,z,sky,0);for(const d of[-.75,0,.75])B(X,.07,1.62,.05,-3.36,1.78,z+d,white,0);for(const y of[.98,1.95,2.58])B(X,.07,.05,1.55,-3.36,y,z,white,0);B(X,.24,.04,1.7,-3.28,.95,z,white,0)}
 // ceiling lights
 const lm=new THREE.MeshBasicMaterial({color:'#f2f7ff'});lamps=lm;for(const z of[-2.1,.4,2.6])for(const x of[-1.5,1.5]){B(X,1.25,.05,.3,x,2.98,z,white,0);B(X,1.18,.02,.24,x,2.945,z,lm,0)}
 // chalkboard: a rule nobody explains
 const[bc,g]=cv(1536,640);g.fillStyle='#22372f';g.fillRect(0,0,1536,640);for(let i=0;i<240;i++){g.strokeStyle=`rgba(210,225,215,${.035*rnd(i)})`;g.lineWidth=10+40*rnd(i*3);g.beginPath();const y=rnd(i*7)*640,x=rnd(i*5)*1536;g.moveTo(x,y);g.lineTo(x+240*(rnd(i*9)-.3),y+60*(rnd(i*11)-.5));g.stroke()}g.fillStyle='rgba(236,240,232,.86)';g.font='700 128px Poppins, sans-serif';g.textAlign='center';g.fillText('Answer only to',768,270);g.fillText('YOUR name.',768,430);
 B(X,3.9,1.62,.04,0,1.72,4.18,wood,0);const bm=M('#ffffff',.85,{map:tex(bc)}),bd=new THREE.Mesh(new THREE.PlaneGeometry(3.7,1.46),bm);bd.rotation.y=Math.PI;bd.position.set(0,1.72,4.15);bd.receiveShadow=true;X.add(bd);B(X,3.7,.04,.1,0,.96,4.12,wood,0);
 // back wall: coats on hooks, papers, clock
 B(X,2.6,.12,.03,-1.9,1.72,-3.58,wood,0);['#3b4a63','#6b3a3a','#2f4a3d','#54505c','#7a6a3c'].forEach((c,i)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(.09,.2,.78,14,1),M(c,.95));o.scale.z=.45;o.position.set(-2.95+i*.5,1.3,-3.5);o.castShadow=o.receiveShadow=true;X.add(o)});
 B(X,1.5,.95,.03,2.35,1.75,-3.58,M('#9a7148',.95),0);for(let i=0;i<9;i++){const o=B(X,.24+.1*rnd(i),.2+.1*rnd(i*3),.006,1.85+(i%3)*.48,2.02-Math.floor(i/3)*.28,-3.555,M(['#e8e2cf','#cfdbe2','#e3c9b4','#d6dfc4'][i%4],.95),0);o.rotation.z=(rnd(i*5)-.5)*.16}
 const[cc,q]=cv(256,256);q.fillStyle='#ece9df';q.beginPath();q.arc(128,128,126,0,7);q.fill();q.lineWidth=14;q.strokeStyle='#24272b';q.stroke();for(let i=0;i<12;i++){q.save();q.translate(128,128);q.rotate(i*Math.PI/6);q.fillStyle='#24272b';q.fillRect(-4,-106,8,20);q.restore()}q.lineCap='round';q.lineWidth=11;q.beginPath();q.moveTo(128,128);q.lineTo(88,82);q.moveTo(128,128);q.lineTo(128,36);q.stroke();const ck=new THREE.Mesh(new THREE.CircleGeometry(.17,40),M('#fff',.6,{map:tex(cc)}));ck.position.set(.2,2.45,-3.59);X.add(ck);
 B(X,.95,2.1,.05,3.38,1.05,2.6,wood,0).rotation.y=Math.PI/2;
 // desks and chairs
 const leg=(p,x,z,h,y=0)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,h,8),metal);o.position.set(x,y+h/2,z);o.castShadow=true;p.add(o)};
 for(const n in SEAT){const[x,z]=SEAT[n],d=new THREE.Group();B(d,.70,.03,.48,0,.735,0,wood);B(d,.62,.10,.40,0,.665,-.0,M('#4d5558',.6));for(const a of[-.31,.31])for(const b of[-.2,.2])leg(d,a,b,.72);d.position.set(x,0,z+.50);X.add(d);
  const[c,gg]=cv(512,224),t=tex(c),cd=new THREE.Group(),m=M('#ffffff',.9,{map:t}),f=new THREE.Mesh(new THREE.PlaneGeometry(.26,.114),m),b2=new THREE.Mesh(new THREE.PlaneGeometry(.26,.114),M('#d9d5c8',.9,{side:THREE.DoubleSide}));f.position.set(0,.054,.026);f.rotation.x=-.42;b2.position.set(0,.054,-.022);b2.rotation.x=.42;f.castShadow=b2.castShadow=true;cd.add(f,b2);cd.position.set(x+(n==='maya'?0:0),.752,z+.66);X.add(cd);cards[n]={g:gg,t,o:cd};
  if(n!=='maya'){const bk=B(X,.17,.02,.23,x+.19,.762,z+.42,M(['#6e3b32','#2e4a6b','#4f5b2f','#7a6a3c'][Object.keys(SEAT).indexOf(n)%4],.8));bk.rotation.y=.2}}
 card('gia','CHLOE');card('ben','OMAR');card('cal','RUBEN');card('spare','');
 for(const n of['gia','ben','cal','maya']){const c=new THREE.Group(),m=n==='maya'?M('#c0241c',.45):M('#3d5a73',.5);const s=new THREE.Mesh(new THREE.CylinderGeometry(.215,.2,.022,28),m);s.scale.z=.95;s.position.y=.43;const b=new THREE.Mesh(new THREE.CylinderGeometry(.30,.30,.22,20,1,true,Math.PI-.68,1.36),n==='maya'?M('#c0241c',.45,{side:THREE.DoubleSide}):M('#3d5a73',.5,{side:THREE.DoubleSide}));b.position.set(0,.75,.08);for(const o of[s,b]){o.castShadow=o.receiveShadow=true;c.add(o)}for(const a of[-.17,.17]){leg(c,a,.15,.42);leg(c,a,-.17,.80)}X.add(c);chairs[n]=c}
 // teacher's desk, open register, pen
 B(X,1.3,.04,.65,2.45,.77,3.1,wood);B(X,1.2,.72,.05,2.45,.4,2.84,wood);const[pc,pg]=cv(1024,1024);pageC=pg;page=tex(pc);page.anisotropy=8;const pm=new THREE.Mesh(new THREE.PlaneGeometry(.30,.30),M('#ffffff',.95,{map:page}));pm.rotation.x=-Math.PI/2;pm.position.set(BK[0],BK[1]+.010,BK[2]);pm.receiveShadow=true;X.add(pm);B(X,.31,.02,.33,BK[0],BK[1]-.002,BK[2],white);B(X,.31,.02,.33,BK[0]-.31,BK[1]-.002,BK[2],white);B(X,.66,.012,.36,BK[0]-.155,BK[1]-.012,BK[2],M('#5a2020',.6));
 pen=new THREE.Group();const pb=new THREE.Mesh(new THREE.CylinderGeometry(.0052,.0052,.15,16),M('#14213f',.25)),pt=new THREE.Mesh(new THREE.ConeGeometry(.0052,.02,16),M('#c9a64a',.3,{metalness:.8}));pb.position.y=.095;pt.rotation.x=Math.PI;pt.position.y=.01;pb.castShadow=pt.castShadow=true;pen.add(pb,pt);X.add(pen);
 // the register she carries
 book=new THREE.Group();const cov=M('#5a2020',.6);for(const s of[-1,1]){const a=B(book,.17,.012,.25,s*.083,0,0,cov),b=B(book,.155,.012,.235,s*.080,.011,0,white);a.rotation.z=b.rotation.z=s*.16;a.position.y+=.012;b.position.y+=.012}X.add(book);
 scuff=new THREE.Group();for(const o of[-.15,.0,.17]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.016),new THREE.MeshStandardMaterial({color:'#14110f',roughness:1,transparent:true,opacity:.75,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(.51,.004,-1.43+o);m.rotation.z=.15;scuff.add(m)}X.add(scuff);
 pencil=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.17,6),M('#d8a21c',.5));pencil.castShadow=true;X.add(pencil);
 dust=K.motes(api,{n:90,box:[4,2.4,4],size:.009})}

// ---------- light: grey morning from the windows on the left ----------
const DAY=(at,o={})=>({key:{p:[at[0]-1.75,at[1]+1.05,at[2]+(o.z??1.25)],t:at,c:'#e4edff',i:o.k??19,r:.55},rim:{p:[at[0]+1.4,at[1]+1.2,at[2]-(o.z??1.25)*1.3],t:at,c:'#a9c4ea',i:o.r??15,r:.35},dome:{c:'#cfdcf0',i:o.d??.62},env:.25,amb:.1,exp:o.e??1.0,shade:'#04100f',sat:o.s??.82,con:1.08,vig:.54,bloom:.10,at:[at[0],1.1,at[2]]});
const flick=(L,f)=>({...L,...Object.fromEntries(['key','rim','dome'].map(k=>[k,{...L[k],i:(u,l)=>L[k].i*f(u,l)}])),env:(u,l)=>L.env*f(u,l)});
const PALE={c:'#7d8a90',k:.55};
const sit=(n,o={})=>({at:[SEAT[n][0],0,SEAT[n][1]],ry:0,move:'m_sit_table_breathe_01',from:n.length*1.7+n.charCodeAt(0)%5,look:[TP[0],1.55,TP[1]],face:'calm',...o});
const F=v=>[v,'x'],eyes=[TP[0],1.55,TP[1]];
const kids=(o={})=>({[GIA]:sit('gia',o.gia),[BEN]:sit('ben',o.ben),[CAL]:sit('cal',o.cal)});
const teach=(o={})=>({[TEA]:{at:[TP[0],0,TP[1]],ry:Math.PI,move:'f_idle_neutral_01',L:'hold',R:'hold',look:[TP[0],1.0,TP[1]-1],lookAmt:.6,face:{browsDown:.25},...o}});
const eliBack=(o={})=>({[ELI]:{at:[BACK[0],0,BACK[1]],ry:0,move:'m_idle_breathe_01',look:'cam',face:{browInnerUp:.2},tint:PALE,...o}});
const mayaBack=(o={})=>({[MAYA]:{at:[BACK[0],0,BACK[1]],ry:0,move:'f_idle_neutral_01',look:'cam',face:{sad:.35},tint:PALE,...o}});
const std=(o={})=>({[MAYA]:{at:[SEAT.maya[0],0,SEAT.maya[1]],ry:0,move:'f_idle_neutral_01',look:eyes,face:'calm',...o}});
const HEAD=(n)=>[SEAT[n][0],1.18,SEAT[n][1]+.1],TH=[TP[0],1.52,TP[1]];
const top=(a,b,o={})=>u=>{const k=io(u),q=onPage(lerp(a[0],b[0],k),lerp(a[1],b[1],k));return{p:[q[0]+.0001,q[1]+lerp(a[2],b[2],k),q[2]+.12],t:q,fov:38,blur:.002,...o}};
const BOOKL={key:{p:[1.3,1.9,2.5],t:BK,c:'#e8f0ff',i:7.5,r:.25},rim:{p:[3.1,1.7,3.6],t:BK,c:'#ffdcb0',i:2.2,r:.2},dome:{c:'#cfdcf0',i:.7},env:.3,exp:1,shade:'#04100f',sat:.85,con:1.08,vig:.5,bloom:.05,at:BK,reach:.6};

// the first picture: the room is dark, one cold light on the boy nobody sees
const WIDE=u=>({p:[lerp(.02,.07,u),1.50,lerp(1.95,1.55,u)],t:[.20,1.17,-2.0],fov:41,blur:.012,focus:lerp(4.6,4.2,u)}),GLOOM=at=>({key:{p:[at[0]-.75,2.75,at[2]+1.55],t:[at[0],1.35,at[2]],c:'#cfe2ff',i:19,r:.18,a:.24,soft:.7},rim:{p:[-2.6,2.2,.6],t:[0,1.15,-1.3],c:'#9dbcec',i:26,r:.4},dome:{c:'#9fb6da',i:.42},env:.16,exp:1.12,shade:'#031012',sat:.78,con:1.1,vig:.62,bloom:.14,at:[0,1.1,-1.8]});
const BL=[BACK[0],1.45,BACK[1]];
const shots=[
 // "Every morning, my teacher calls" : he already stands at the back, and one desk has no chair
 {at:0,red:'maya',lamp:()=>.35,cam:WIDE,light:GLOOM(BL),actors:{...kids(),[MAYA]:sit('maya'),...eliBack({look:(u,l)=>l>.22?'cam':eyes,blink:false,face:{browInnerUp:.2,eyeWideLeft:.4,eyeWideRight:.4}})}},
 // "one extra name."
 {at:W(0,5)-.12,page:(u)=>drawPage(PG1,[],0,'Eli',clamp((u-.06)/.62)),cam:top([345,690,.52],[320,790,.38]),light:BOOKL,pen:1},
 // "Nobody ever answers it."
 {at:L(1).s-.10,red:'maya',cam:u=>({p:[lerp(-1.05,-.72,u),1.22,1.45],t:[lerp(-.86,-.62,u),1.08,-.3],fov:36,blur:.018,focus:1.35}),light:DAY(HEAD('gia')),actors:{[GIA]:sit('gia',{look:[-.75,.7,.9],eyes:(u)=>u>.45?[1.6,1.1,1.6]:[-.75,.75,1.0],face:{fear:.45,mouthPressLeft:.5,mouthPressRight:.5}}),[CAL]:sit('cal',{look:[-1.0,.7,-.7],face:{sad:.4}}),[MAYA]:sit('maya',{face:'calm'})}},
 // "They say if you do, you vanish."
 {leo:1,at:L(2).s-.10,red:'maya',cam:CAM.zoom_in({at:[SEAT.ben[0],1.08,SEAT.ben[1]],d:1.62,side:-.22,h:.14,fov:40,blur:.014}),light:DAY(HEAD('ben'),{e:.95,s:.5}),actors:{[LEO]:sit('ben',{at:(u,l)=>l>L(2).words[6][1]-L(2).s+.42?[0,-9,0]:[SEAT.ben[0],0,SEAT.ben[1]],from:3,R:{do:'up',k:(u,l)=>out3(l/.5),add:[0,-.08,.05]},look:'cam',face:(u,l)=>({shock:.75*clamp((l-(W(2,5)-L(2).s))/.3)}),ghost:(u,l)=>({c:'#a8d4ff',k:clamp((l-(W(2,5)-L(2).s))/.45)})})}},
 // "Today, she calls it again."
 {at:L(3).s-.10,cam:u=>({p:[TP[0]+.35,1.18,TP[1]-lerp(1.55,1.2,io(u))],t:[TP[0],1.43,TP[1]],fov:36,blur:.014,roll:.02}),light:DAY(TH,{z:-1.25,k:15}),actors:teach({look:(u)=>[TP[0]+.1,lerp(.9,1.45,io((u-.35)/.5)),TP[1]-1.4],lookAmt:1,face:{browsDown:.35,eyeSquintLeft:.2,eyeSquintRight:.2}})},
 // "Eli?"
 {at:L(4).s-.12,cam:u=>({on:TEA,p:[.10,.03,-lerp(.66,.58,u)],t:[0,-.01,0],fov:31,blur:.010}),light:DAY(TH,{z:-1.25,k:15}),actors:teach({look:[BACK[0],1.5,BACK[1]],lookAmt:1,talk:'teacher',face:{browInnerUp:.45,browsDown:.15}})},
 // "And the new boy says," : her name card is already fading
 {at:L(5).s-.10,red:'maya',cam:u=>({p:[lerp(-.42,-.30,u),1.16,.55],t:[.05,1.0,-1.2],fov:35,blur:.012,focus:1.75}),light:DAY(HEAD('maya')),actors:{[MAYA]:sit('maya',{ry:(u)=>lerp(0,.55,io(u*1.2)),look:(u)=>[lerp(-.3,1.9,io((u-.1)/.6)),1.4,lerp(2.4,-2.0,io((u-.1)/.6))],face:{shock:.35,browInnerUp:.5}}),...eliBack()}},
 // "Here."
 {at:L(6).s-.12,cam:CAM.snap_in({on:ELI,d:1.12,side:-.04,h:.0,fov:35,when:.05,blur:.012}),light:DAY([BACK[0],1.45,BACK[1]],{k:15}),actors:eliBack({look:eyes,talk:'eli',R:{do:'up',k:(u,l)=>.55+.45*out3(l/.5),add:[.06,-.20,.10]},face:{smile:.1,browInnerUp:.2}})},
 // "The whole class freezes." : all of them turned round, seen past him
 {at:L(7).s-.10,red:'maya',cam:u=>({p:[lerp(1.0,.94,u),1.66,-3.45],t:[-.02,1.0,-.6],fov:52,blur:.012,focus:2.3}),light:{...DAY([-.1,1.1,-1.0],{z:-1.5,k:24,r:12})},actors:{...eliBack({look:eyes}),[MAYA]:sit('maya',{ry:1.9,at:[SEAT.maya[0],0,SEAT.maya[1]],look:ELI,face:'shock'}),[GIA]:sit('gia',{ry:1.7,look:ELI,face:{shock:.7}}),[BEN]:sit('ben',{ry:-1.9,look:ELI,face:{fear:.8}}),[CAL]:sit('cal',{ry:1.6,look:ELI,face:{shock:.8}}),...teach({look:ELI,lookAmt:1})}},
 // "We wait for him to disappear." and the silence
 {at:W(7,4)-.12,cam:u=>({on:ELI,p:[lerp(.16,.04,u),.0,lerp(1.25,.62,io(u))],t:[0,-.02,0],fov:33,blur:.012}),light:flick(DAY([BACK[0],1.45,BACK[1]],{k:15}),(u,l)=>l>L(7).e-W(7,4)+.42&&l<L(7).e-W(7,4)+.85?(rnd(Math.floor(l*14))>.45?.25:1):1),lamp:(u,l)=>l>L(7).e-W(7,4)+.42&&l<L(7).e-W(7,4)+.85?(rnd(Math.floor(l*14))>.45?.1:1):1,actors:eliBack({look:eyes,blink:false,face:(u,l)=>({eyeBlinkLeft:smooth(l,1.1,1.5),eyeBlinkRight:smooth(l,1.1,1.5),browInnerUp:.35})})},
 // "But he's fine. He even smiles."
 {at:L(8).s-.12,cam:CAM.snap_in({on:ELI,d:.60,side:.02,h:0,fov:32,when:W(8,3)-L(8).s+.05,blur:.009}),light:DAY([BACK[0],1.45,BACK[1]],{k:15}),actors:eliBack({look:(u,l)=>l>W(8,3)-L(8).s?'cam':eyes,blink:false,face:(u,l)=>{const k=smooth(l,W(8,4)-L(8).s-.05,W(8,5)-L(8).s+.35);return{mouthSmileLeft:1.15*k,mouthSmileRight:1.15*k,'=cheeksUp':.55*k,'=bigSmile':.35*k,eyeWideLeft:.35,eyeWideRight:.35}}})},
 // "Then she reaches my name."
 {at:L(9).s-.10,page:(u,l)=>{const a=W(9,4)-L(9).s;drawPage(PG1,[1],smooth(l,a-.1,a+.75),'Eli',1)},pen:(u,l)=>{const k=io((l-.15)/.6);return[lerp(600,480,k),lerp(ROW(0)-100,ROW(1)-40,k),.012]},cam:top([345,380,.52],[345,420,.47]),light:BOOKL},
 // "And skips it."
 {at:W(9,5)-.14,page:(u,l)=>drawPage(PG1,[1,0,clamp((l-.42)/.32)],1,'Eli',1),pen:(u,l)=>{const k=io((l-.02)/.36),q=clamp((l-.42)/.32);return[lerp(480,470,k)+(q>.4?36+84*(q-.4)/.6:36*q*2.5),lerp(ROW(1)-40,ROW(2)-42,k)+(q>.4?38-88*(q-.4)/.6:38*q*2.5),q>0?0:.012]},cam:top([345,420,.47],[345,480,.44]),light:BOOKL},
 // "I put my hand up."
 {at:L(10).s-.12,red:'maya',cam:CAM.zoom_in({at:[0,1.18,-1.2],d:1.35,side:.22,h:.05,fov:38,blur:.013}),light:DAY(HEAD('maya')),actors:{[MAYA]:sit('maya',{R:{do:'up',k:(u,l)=>out3(l/.45),add:[0,-.10,.06]},face:{browInnerUp:.8,jawOpen:.12,mouthSmileLeft:.25,mouthSmileRight:.25}}),[CAL]:sit('cal')}},
 // "I shout."
 {at:W(10,5)-.12,red:'maya',cam:CAM.static_shake({on:MAYA,d:.62,side:-.05,h:-.01,fov:34,blur:.010}),light:DAY([0,1.5,-1.35],{k:17}),actors:{...std({move:'f_idle_nervous_01',look:eyes,face:(u,l)=>({'=scream':clamp(l/.18),jawOpen:.7*clamp(l/.18),browInnerUp:.6,eyeWideLeft:.9,eyeWideRight:.9})})}},
 // "Nobody turns around."
 {at:W(10,7)-.12,red:'maya',cam:u=>({p:[lerp(.08,-.06,u),1.50,lerp(2.75,2.45,u)],t:[0,1.08,-1.0],fov:46,blur:.010,focus:3.8}),light:DAY([0,1.2,-.9],{k:24,r:18}),actors:{...kids({gia:{look:[-.8,.7,.8],face:'calm'},ben:{look:[.8,.7,.8],face:'calm'},cal:{look:[-1.0,.7,-.8]}}),...std({move:'f_gestic_talk_sad_01',from:1.2,face:(u,l)=>({'=scream':.7+.3*Math.sin(l*9),jawOpen:.6,browInnerUp:.6}),R:{do:'up'}}),}},
 // "I look down."
 {at:L(11).s-.12,red:'spare',cam:CAM.zoom_in({at:[0,1.40,-1.3],d:1.2,side:.24,h:-.24,fov:37,blur:.012}),light:DAY([0,1.35,-1.35],{d:1.5,k:16}),actors:{...std({look:(u)=>[.25,lerp(1.4,.75,io((u-.1)/.6)),lerp(1.2,-.75,io((u-.1)/.6))],lookAmt:1,face:{shock:.5,browInnerUp:.6},tint:{c:'#7d8a90',k:.1}})}},
 // "My chair is gone." : bare floor behind her desk
 {at:W(11,3)-.12,red:'none',cam:u=>({p:[lerp(-.55,-.42,u),1.95,-2.55],t:[lerp(.10,.42,io(u)),.12,-1.38],fov:46,blur:.006,focus:1.8}),light:DAY([0,.9,-1.35],{z:-1.0,k:20}),actors:{...std({ry:0,look:[0,.1,-1.7],lookAmt:1,tint:{c:'#7d8a90',k:.15}})}},
 // "He's sitting in it."
 {at:L(12).s-.12,red:'spare',cam:(u,l)=>{const k=out3(l/.13),q=out3((l-(W(12,3)-L(12).s)-.08)/.12);return{p:[-.66,1.34,lerp(-.80,-.86,u)],t:[lerp(-.1,SEAT.spare[0]+.02,k),lerp(lerp(.3,.86,k),1.06,q),lerp(-1.2,SEAT.spare[1]+.10,k)],fov:lerp(46,27,q),blur:.010,focus:1.8}},light:DAY(HEAD('spare')),actors:{[ELI]:sit('spare',{look:'cam',lookAmt:(u,l)=>out3((l-(W(12,3)-L(12).s)-.06)/.14),pose:(a,u,l)=>a.turn('Spine1',new THREE.Vector3(0,1,0),-.45*out3((l-(W(12,3)-L(12).s)-.04)/.16)),blink:false,face:(u,l)=>{const k=clamp((l-(W(12,3)-L(12).s)-.1)/.15);return{mouthSmileLeft:1.15*k,mouthSmileRight:1.15*k,'=cheeksUp':.5*k,'=bigSmile':.35*k,eyeWideLeft:.8*k,eyeWideRight:.8*k}}})}},
 // "Sorry. I waited a whole year."
 {at:L(13).s-.12,red:'spare',cam:CAM.zoom_in({on:ELI,d:.70,side:-.10,h:.02,fov:32,blur:.009}),light:DAY(HEAD('spare'),{k:17}),actors:{[ELI]:sit('spare',{look:[.35,1.42,-.3],blink:false,talk:'whisper',face:{sad:.45,browInnerUp:.45}})}},
 // "a whole year." : her face, losing its colour
 {at:W(13,3)-.12,red:'spare',cam:CAM.zoom_in({on:MAYA,d:.62,side:.42,h:.0,fov:33,blur:.010}),light:{...DAY([0,1.45,-1.35],{k:15,s:.66,d:1}),key:{p:[1.5,2.0,-.2],t:[0,1.45,-1.35],c:'#dfe9ff',i:12,r:.5}},actors:{...std({blink:false,ry:.45,look:[SEAT.spare[0],1.15,SEAT.spare[1]],face:{cry:.55,fear:.4},tint:u=>({c:'#7d8a90',k:lerp(.15,.55,u)})})}},
 // "Next morning, she calls one extra name."
 {at:L(14).s-.10,red:'spare',cam:u=>({p:[TP[0]-.35,1.30,TP[1]-lerp(1.5,1.05,io(u))],t:[TP[0],1.42,TP[1]],fov:36,blur:.013,roll:-.02}),light:DAY(TH,{z:-1.25,k:15}),actors:teach({look:(u)=>[TP[0]-.1,lerp(1.4,1.0,io(u*1.6)),TP[1]-1.2],lookAmt:1,face:{browsDown:.3}})},
 // "It's mine."
 {at:W(14,4)-.12,page:(u,l)=>drawPage(PG2,[1,1,1,1],0,'Maya',clamp((l-.12)/(L(15).s-W(14,4)-.05))),cam:top([340,700,.54],[340,800,.38]),light:BOOKL,pen:1},
 // "I can have a chair again."
 {at:L(16).s-.12,red:'spare',cam:u=>({on:MAYA,p:[lerp(-.30,-.16,u),.02,lerp(1.1,.8,io(u))],t:[0,-.03,0],fov:34,blur:.012}),light:DAY([BACK[0],1.45,BACK[1]],{k:13,s:.66}),actors:mayaBack({look:[-.4,1.1,0],face:{sad:.6,browInnerUp:.3}})},
 // "I just have to" : what she sees
 {at:W(16,6)-.12,red:'spare',cam:u=>({p:[lerp(.98,.86,u),1.62,-3.42],t:[lerp(.75,-.55,io((u-.05)/.9)),1.0,-.7],fov:47,blur:.010,focus:2.4}),light:DAY([0,1.1,-.9],{z:-1.5,k:22,r:14}),actors:{...mayaBack({look:[-.4,1.1,0]}),...kids(),[ELI]:sit('spare'),...teach()}},
 // "take someone else's." : the first picture again, and now it is her
 {at:W(16,10)-.12,red:'spare',cam:u=>{const k=io((u-.10)/.90),w=WIDE(0);return{p:[lerp(w.p[0],.32,k),1.50,lerp(w.p[2],-.95,k)],t:[lerp(.20,.42,k),lerp(1.17,1.60,k),lerp(-2.0,-2.85,k)],fov:lerp(41,36,k),blur:.012,focus:lerp(4.6,1.95,k)}},lamp:()=>.35,light:GLOOM(BL),actors:{...teach(),...kids(),[ELI]:sit('spare'),...mayaBack({blink:false,face:u=>({sad:.3*(1-u),mouthSmileLeft:1.2*smooth(u,.5,.85),mouthSmileRight:1.2*smooth(u,.5,.85),'=cheeksUp':.55*smooth(u,.5,.85),'=bigSmile':.35*smooth(u,.5,.85),eyeWideLeft:.5*smooth(u,.5,.85),eyeWideRight:.5*smooth(u,.5,.85),browInnerUp:.2*(1-u)})})}},
];
export default {id:'extraname',title:'My Teacher Calls One Extra Name',fps:24,dur:TL.T,steps:6,lines:TL.lines,lips:TL.lips,
 vote:{at:L(16).e+.15,q:'What would you do?',a:'UNSEEN',b:'TAKE ONE'},
 assets:{cast:[MAYA,ELI,TEA,GIA,BEN,CAL,LEO],plates:{hall:{file:'plates/hall.jpg',win:[0,.2,.4,.7],yaw:0,eye:[0,1.55,1.2],size:[6,2.9,8]}}},
 setup,
 update(api,s,u,lt,t){api.plates.hall.visible=false;dust.set(t,[0,1.4,0],s.page?0:.35);lamps.color.set('#f2f7ff').multiplyScalar(1.5*(s.lamp?s.lamp(u,lt):1));
  // where the chairs stand. The red one is hers, until it is his
  for(const n in chairs){const c=chairs[n];let p=SEAT[n];if(n==='maya')p=SEAT[s.red]||null;c.visible=!!p;if(p){const w=n==='maya'?(s.red==='spare'?ELI:MAYA):{gia:GIA,ben:BEN,cal:CAL}[n],r=s.actors?.[w],y=r&&Math.abs(typeof r.ry==='number'?r.ry:0)>1?r.ry*.0:0;c.position.set(p[0],0,p[1]-.02);c.rotation.y=y}}
  // her name leaves her desk a little more each time
  const mk=t<W(6,0)?1-.5*smooth(t,0,W(6,0)):t<W(9,4)?.42:Math.max(0,.42*(1-(t-W(9,4))/1.2));card('maya','MAYA',mk);{const v=!!s.leo;card('ben',v?'LEO':'OMAR',v?1-clamp((lt-(W(2,5)-L(2).s))/.55):1)}card('spare',t>L(12).s-.2?'ELI':'',1);
  if(s.page){const tip=s.page(u,lt)||last.tip;const p=typeof s.pen==='function'?s.pen(u,lt):[tip[0],tip[1],.001];pen.visible=typeof s.pen==='function';if(pen.visible){const q=onPage(p[0],p[1]);pen.position.set(q[0],q[1]+p[2],q[2]);pen.rotation.set(.62,0,-.62)}}else pen.visible=false;scuff.visible=s.red==='none'||s.red==='spare';
  const T=api.cast[TEA];book.visible=!!s.actors?.[TEA];if(book.visible){const a=T.where('L Hand'),b=T.where('R Hand');book.position.copy(a).lerp(b,.5);book.position.y+=.03;const f=new THREE.Vector3(0,0,1).applyQuaternion(T.root.quaternion);book.position.addScaledVector(f,.06);book.rotation.set(0,T.root.rotation.y,0);book.rotateX(.5)}
  // the pencil he drops when he is gone
  const V=!!s.leo,v0=W(2,6)-L(2).s+.45;pencil.visible=V&&lt>v0-.02;if(pencil.visible){const k=lt-v0;pencil.position.set(SEAT.ben[0]-.12,Math.max(.756,1.02-4.9*k*k),SEAT.ben[1]+.40);pencil.rotation.set(1.57,0,.6+Math.min(k,.35)*6)}},
 shots:shots.map(s=>({set:'hall',...s,at:Math.round(s.at*24)/24}))};
