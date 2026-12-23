import * as T from './three.js';
import {add,shape,group,material,ball,box,tor,cyl,shadow,glow,batch,TAU,Q} from './art.js';
const white='#fffaff',navy='#172047',cyan='!#66fbff',red='#ff3346',gold='#ffb514';
function line(g,c,a,b,w){
 const A=new T.Vector3(...a),B=new T.Vector3(...b);
 const center=A.clone().lerp(B,.5);
 const o=cyl(g,c,...center.toArray(),w,A.distanceTo(B),w,8);
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());
 return o;
}
function poly(g,c,pts,depth,b=.025){
 const s=new T.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
 const geo=new T.ExtrudeGeometry(s,{depth,bevelThickness:b,bevelSize:b,bevelSegments:2,steps:1});
 return shape(g,geo,c,0,0,-depth/2)
}
function blade(g){
 cyl(g,navy,0,.025,0,.077,.6,.078,10);
 for(let i=-1;i<3;i++)cyl(g,'#693764',0,i*.079,0,.081,.031);
 ball(g,gold,0,-.285,0,.105);
 box(g,gold,0,.281,0,.64,.125,.168,.05);
 for(let i of [-1,1]){
  const a=box(g,'#ffa414',.301*i,.323,0,.12,.225,.14,.032);a.rotation.z=-.64*i;
 }
 box(g,'#fa7920',0,.306,.07,.221,.221,.13,.03).rotation.z=Q/2;
 box(g,cyan,0,.305,.15,.13,.13,.028,.02).rotation.z=Q/2;
 poly(g,'#286396',[[-.113,.33],[-.164,1.32],[0,1.65],[.164,1.32],[.113,.33]],.09,.027);
 for(let side of [1,-1]){
  const face=group(g);face.rotation.y=side<0?Math.PI:0;
  poly(face,'!#f5ffff',[[-.105,.36],[-.154,1.31],[0,1.655],[.01,1.36],[.005,.36]],.012,.009).position.z=.08;
  poly(face,'!#68e7ff',[[0,.36],[0,1.645],[.154,1.31],[.105,.36]],.013,.009).position.z=.08;
  poly(face,'!#34abeb',[[-.028,.4],[0,1.2],[.028,.4]],.01,.002).position.z=.096;
 }
 batch(g)
}
function sweep(g){
 const node=group(g,0,.84,0);
 for(let i=0;i<3;i++){
  const mat=new T.MeshBasicMaterial({color:['#36befe','#87faff','#ffffff'][i],transparent:true,side:T.DoubleSide,depthWrite:false});
  const geo=new T.RingGeometry([1.03,1.63,1.95][i],[2.09,2.1,2.11][i],36,1,-1.99,3.98);
  geo.rotateX(-Q);geo.rotateY(-Q);
  const o=shape(node,geo,mat);o.castShadow=false;
 }
 return node
}
export function astronaut(root){
 const body=group(root),suit=group(body),head=group(body,0,1.397,0),feet=[],pivot=group(body,0,.65,0),scarf=group(body,-.17,.937,-.22);
 const drop=shadow(root,1.43,.62);
 // Ceramic flight suit, twin tanks and a front life support panel.
 ball(suit,'#35356c',0,.504,0,.313,.236,.25);
 ball(suit,'#f6f5ff',0,.725,0,.349,.332,.28);
 box(suit,navy,0,.744,-.293,.59,.59,.29,.093);
 for(const i of [-1,1]){
  cyl(suit,'#adbde7',i*.305,.753,-.284,.08,.404);
  ball(suit,'#e6faff',i*.305,.943,-.284,.081);
  const leg=group(body,i*.186,.48,0);feet.push(leg);
  cyl(leg,navy,0,-.166,0,.128,.32,.113);
  box(leg,'#424975',0,-.39,.04,.3,.141,.415,.068);
  box(leg,white,0,-.289,.04,.295,.209,.387,.087);
  box(leg,'#ff7925',0,-.239,.206,.193,.075,.038,.02);batch(leg);
 }
 box(suit,'#41456b',0,.697,.263,.267,.21,.078,.033);
 box(suit,cyan,0,.734,.306,.167,.055,.021);
 box(suit,'#ff8225',-.045,.661,.306,.067,.028,.021);
 ball(suit,red,0,.979,0,.43,.14,.396);
 ball(suit,'#e51a38',-.154,.904,.288,.173,.132,.072);
 line(suit,navy,[-.28,.803,0],[-.436,.586,.25],.117);
 ball(suit,white,-.375,.745,.059,.156,.168,.145);
 ball(suit,navy,-.47,.525,.19,.122,.16,.136);
 ball(suit,white,-.46,.601,.195,.139,.119,.146);
 batch(suit);
 // Rippling red neckerchief.
 poly(scarf,red,[[.03,.07],[-.43,.13],[-.8,.1],[-1.07,.27],[-.95,.08],[-1.08,-.014],[-.83,-.113],[-.38,-.08],[0,-.136]],.048,.012);
 scarf.rotation.y=-.48;
 // Oversized helmet with an inset dark glass faceplate.
 head.rotation.x=-.26;
 ball(head,'#fafaff',0,.026,0,.606,.581,.541,28);
 ball(head,'#b2bfe0',0,-.014,.158,.588,.483,.498,24);
 ball(head,'#202245',0,.002,.189,.568,.441,.502,26);
 const visor=new T.MeshPhongMaterial({color:'#101638',shininess:32,specular:'#5969a9'});
 const glass=ball(head,visor,0,.04,.256,.536,.393,.454,28);
 glass.receiveShadow=false;
 for(let i of [-1,1]){
  const ear=group(head,i*.542,.025,.019);ear.rotation.z=Q;
  cyl(ear,'#555986',0,0,0,.229,.136,.228);
  cyl(ear,'#e5e9ff',0,-i*.086,0,.195,.122);
  cyl(ear,'#ff7613',0,-i*.159,0,.14,.055);
  cyl(ear,'#ffcd39',0,-i*.194,0,.094,.024);
  const eye=ball(head,'!#66ffff',i*.18,.032,.688,.048,.115,.028,12);
  eye.rotation.y=i*.3;
  ball(head,'!#edffff',i*.18,.092,.705,.03,.042,.016,10);
 }
 ball(head,'!#758cd1',-.259,.257,.572,.113,.028,.021).rotation.z=.37;
 line(head,'#40416c',[-.52,.11,0],[-.612,.59,-.042],.029);
 ball(head,'#ff4b48',-.614,.611,-.042,.086);
 ball(head,'!#ffdc88',-.636,.645,.008,.033);
 batch(head);
 const arm=group(pivot),grip=group(pivot,.44,-.006,.447);
 line(arm,'#44477a',[.207,.113,.03],[.447,-.01,.427],.111);
 ball(arm,white,.358,.098,.134,.159,.167,.169);
 ball(arm,navy,.432,-.003,.39,.151);
 ball(arm,white,.446,.01,.47,.141);
 batch(arm);blade(grip);
 const slash=sweep(body);
 return {body,drop,head,feet,pivot,scarf,grip,slash}
}
export function star(parent){
 const g=group(parent),gem=group(g);
 const pts=[];
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5,r=i%2?.156:.291;
  pts.push([Math.sin(a)*r,Math.cos(a)*r])
 }
 poly(gem,'#f6920d',pts,.095,.034);
 const face=poly(gem,'!#ffe431',pts,.017,.016);
 face.position.z=.084;
 const tip=poly(gem,'!#fff7a0',[[0,.255],[-.069,.098],[-.232,.067],[-.075,.042]],.003,.003);tip.position.z=.111;
 batch(gem);glow(g,'#ffe240',0,0,0,1.18,1.18,.49);
 const drop=shadow(parent,.55,.29);
 return {g,gem,drop}
}
export function portal(parent,pos){
 const g=group(parent,pos.u,pos.y,-pos.v);
 const base=group(g);
 cyl(base,'#303259',0,.075,0,1.04,.18,1,12);
 cyl(base,'#8387bf',0,.18,0,1,.14,.87,12);
 cyl(base,'#3e477a',0,.25,0,.72,.045,.72,24);
 tor(base,'#495283',0,1.25,0,1.027,.175);
 tor(base,'#9eb4e2',0,1.25,.089,1.05,.107);
 for(let i=0;i<10;i++){
  const a=TAU*i/10;
  box(base,'#494b87',Math.sin(a)*1.063,1.25+Math.cos(a)*1.063,0,.179,.359,.415,.048).rotation.z=-a
 }
 for(let i of [-1,1]){
  box(base,'#5f639b',i*.815,.399,0,.421,.65,.599,.081);
  box(base,'#a2b1dd',i*.81,.72,0,.444,.144,.612,.03)
 }
 batch(base);
 let neon=new T.MeshBasicMaterial({color:'#ff8eb7'});
 const ring=tor(g,neon,0,1.25,.143,.894,.051);
 tor(g,neon,0,.291,0,.668,.024).rotation.x=Q;
 for(let i of [-1,1])box(g,neon,i*.812,.46,.304,.224,.072,.036);
 const surface=shape(g,new T.CircleGeometry(.91,48),new T.MeshBasicMaterial({color:'#563886',transparent:true,opacity:.76,side:T.DoubleSide}),0,1.25,.03);
 surface.castShadow=false;
 const lock=group(g,0,1.3,.24);
 tor(lock,'!#ffe5e3',0,.11,0,.144,.047);
 box(lock,'!#ffe6ed',0,-.072,0,.45,.326,.119,.051);
 ball(lock,'!#59377c',0,-.048,.066,.058);
 box(lock,'!#59377c',0,-.128,.067,.054,.11,.014);
 const vortex=group(g,0,1.25,.07);
 for(let i=0;i<3;i++){
  const o=shape(vortex,new T.TorusGeometry(.36+i*.21,.035,5,36,4.5),i===2?'!#caffff':'!#51f1ff');
  o.rotation.z=i*1.4;
 }
 glow(vortex,'#56efff',0,0,0,2.84,2.84,.89);
 return {g,ring,neon,surface,lock,vortex}
}
