import * as T from './three.js';
import {add,group,ball,box,cyl,shadow,glow,batch,Q} from './art.js';
import {bossAlien} from './bossArt.js';
const white='#fffaff',navy='#252253';
function line(g,c,a,b,w){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),mid=A.clone().lerp(B,.5);
 const o=cyl(g,c,...mid.toArray(),w,A.distanceTo(B),w,8);
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());
 return o
}

const skins=[
 ['#a6ee24','#48b829','#d9ff56','#2d8844','#ff819d'],
 ['#ff74ae','#c53c8f','#ffb6d8','#803288','#ff4080'],
 ['#aa78ff','#7134c7','#e8acff','#5743ad','#ff7d98'],
 ['#ff8541','#e74637','#ffcf63','#aa3260','#f63c63'],
 ['#26d9de','#1285bc','#a7ffe6','#2478af','#ff7392'],
 ['#ffca26','#ff812c','#fff59f','#c77718','#ff666e']
];

// The gun body follows the alien's aim, independent of the swinging hands.
function launcher(body){
 const gun=group(body,.575,1.49,.115);
 const barrel=(c,z,r,length)=>{
  const o=cyl(gun,c,0,0,z,r,length,r,16);o.rotation.x=Q;
 };
 box(gun,navy,-.17,-.174,-.095,.39,.16,.32,.05);
 ball(gun,navy,0,0,-.216,.228,.228,.184);
 barrel('#ff7021',-.018,.25,.48);
 barrel('#ffa628',.13,.254,.062);
 barrel(navy,.286,.184,.253);
 barrel('!#ff4bc7',.314,.196,.069);
 barrel('#ff8e17',.472,.228,.18);
 barrel('#ffd044',.573,.217,.057);
 barrel(navy,.607,.175,.036);
 barrel('!#ff3ab2',.631,.123,.026);
 ball(gun,'!#ffd2fc',0,0,.651,.072,.072,.03,10);
 for(let i=-1;i<2;i++)box(gun,navy,0,.241,i*.082-.053,.18,.039,.036,.01);
 batch(gun);
 return glow(gun,'#ff28aa',0,0,.697,.64,.64,.8)
}

function gunnerBody(body,face,legs,arms,stalks,palette){
 const [skin,feet,light]=palette;
 const trunk=group(body);
 ball(trunk,skin,0,1.023,0,.328,.604,.31,16);
 ball(trunk,light,0,.94,.155,.229,.417,.198,14);
 cyl(trunk,navy,0,1.333,0,.31,.133,.36);
 cyl(trunk,'#ffc438',0,1.389,0,.363,.05);
 box(trunk,navy,0,.978,-.277,.426,.648,.314,.085);
 for(const i of [-1,1]){
  const x=i*.179;
  line(trunk,skin,[x,.663,0],[x*1.21,.356,.12],.087);
  ball(trunk,feet,x*1.21,.365,.112,.103);
  const leg=group(body,x*1.21,.36,.11);legs.push(leg);
  line(leg,skin,[0,0,0],[0,-.234,-.097],.074);
  ball(leg,feet,0,-.238,-.016,.146,.115,.248,12);
  batch(leg);
  const arm=group(body,i*.266,1.212,0);arms.push(arm);
  line(arm,skin,[0,0,0],[i*.187,-.354,-.02],.085);
  line(arm,skin,[i*.187,-.354,-.02],[i*.214,-.41,.211],.075);
  ball(arm,feet,i*.216,-.41,.235,.128,.14,.153,10);
  batch(arm);
  const stalk=group(face,i*.204,.375,0);stalks.push(stalk);
  line(stalk,feet,[0,0,0],[0,.229,0],.038);
  ball(stalk,'#ff8021',0,.244,0,.084);
  ball(stalk,'!#fff4bd',0,.253,.067,.039);
  batch(stalk);
 }
 batch(trunk);
 return launcher(body)
}

function hopperBody(body,face,egg,legs,arms,palette){
 const [skin,feet,light]=palette;
 ball(egg,skin,0,0,0,.62,.403,.487,18);
 ball(egg,light,0,-.147,.192,.527,.272,.316,16);
 for(const i of [-1,1]){
  const x=i*.334;
  ball(egg,skin,x,.287,.166,.276,.271,.236,14);
  ball(egg,feet,i*.476,-.048,.324,.109,.052,.04,10);
  ball(egg,'#a45627',i*.096,.069,.487,.031,.032,.021,8);
  for(let j=0;j<3;j++)ball(egg,'#ed7723',i*(.403-.084*j),.181,-.204-j*.04,.087,.137,.09,10);
  const leg=group(body,.481*i,.313,-.104);legs.push(leg);
  const thigh=ball(leg,feet,i*.079,.046,-.045,.247,.304,.253,14);thigh.rotation.z=i*.43;
  ball(leg,skin,i*.133,.071,.021,.178,.237,.223,12);
  line(leg,skin,[.128*i,.179,.024],[i*.179,-.2,-.166],.093);
  ball(leg,feet,.14*i,-.195,.047,.208,.101,.341,12);
  for(let j=-1;j<=1;j++){
   const tx=(.155+j*.117)*i,tz=.397-Math.abs(j)*.063;
   line(leg,feet,[.134*i,-.192,.189],[tx,-.212,tz],.062);
   ball(leg,'#ffab21',tx,-.211,tz,.082,.071,.088,9)
  }
  batch(leg);
  const arm=group(body,i*.279,.386,.254);arms.push(arm);
  line(arm,skin,[0,0,0],[.025*i,-.21,.099],.079);
  ball(arm,feet,.027*i,-.205,.106,.104,.096,.134,10);
  batch(arm)
 }
 // Wide cheeks, lopsided grin and dangling tongue.
 ball(egg,'#611d3a',0,-.119,.488,.251,.101,.038,15);
 ball(egg,'#fe4b78',.062,-.202,.527,.104,.106,.034,11);
 ball(egg,'#ffacc4',.027,-.221,.558,.022,.042,.01,7)
}

// Two screen-facing layers keep the meter legible even across height changes.
function overlay(c){
 return new T.MeshBasicMaterial({color:c,transparent:true,depthTest:false,depthWrite:false})
}
function meter(g,top){
 const bars=group(g,0,top,0);bars.rotation.x=-.593;
 const w=.924,h=.144;
 function pill(width,height,color,index){
  const r=height*.425,l=-width*.5,b=-height*.5,R=-l,t=-b;
  const s=new T.Shape();
  s.moveTo(l+r,b);s.lineTo(R-r,b);s.quadraticCurveTo(R,b,R,b+r);
  s.lineTo(R,t-r);s.quadraticCurveTo(R,t,R-r,t);s.lineTo(l+r,t);
  s.quadraticCurveTo(l,t,l,t-r);s.lineTo(l,b+r);s.quadraticCurveTo(l,b,l+r,b);
  const layer=add(bars,new T.Mesh(new T.ShapeGeometry(s,4),overlay(color)));
  layer.renderOrder=index;return layer
 }
 pill(w,h,'#251943',80);
 const fill=pill(w-.062,h-.061,'#ff5069',81);
 const alert=group(g,0,top+.334,0);alert.rotation.x=-.593;
 cyl(alert,overlay('#3d1238'),0,.068,0,.063,.271,.105);
 ball(alert,overlay('#3d1238'),0,-.16,0,.086);
 cyl(alert,overlay('#ffec4b'),0,.067,0,.034,.221,.071);
 ball(alert,overlay('#ffec4b'),0,-.16,0,.056);
 alert.children.forEach((o,i)=>{o.castShadow=o.receiveShadow=false;o.renderOrder=i<2?82:83});
 function update(e){
  const f=T.MathUtils.clamp(e.hp/e.max,0,1);
  bars.visible=f>0;alert.visible=f>0&&e.wind>0;
  fill.scale.x=f;fill.position.x=(f-1)*(w-.062)*.5;
  fill.material.color.set(e.stun>.18?'#fffadc':f<=.34?'#ff9736':'#ff4961')
 }
 return {bars,alert,update}
}
export function alien(parent,e){
 if(e.type===3)return bossAlien(parent,e);
 const [skin,feet,light,spots,blush]=skins[e.type];
 const tall=e.type===4,hopper=e.type===5;
 const g=group(parent),size=1,body=group(g),face=group(body,0,tall?1.782:hopper?.636:.642,.053);
 const drop=shadow(parent,size*(hopper?1.61:1.4),.49);
 const eyes=[],legs=[],arms=[],stalks=[];
 face.rotation.x=-.36;
 const egg=group(face);
 const muzzle=tall?gunnerBody(body,face,legs,arms,stalks,skins[e.type]):null;
 if(hopper)hopperBody(body,face,egg,legs,arms,skins[e.type]);
 else{
  ball(egg,skin,0,0,0,.582,.515,.49,22);
  ball(egg,light,0,-.19,.244,.425,.306,.25,18);
  for(let k of [-1,1]){
   ball(egg,blush,k*.362,-.078,.387,.088,.046,.048,12);
   for(let j=0;j<3;j++)ball(egg,spots,k*(.524-.025*j),j*.076,.174-.037*j,.051-j*.007,.054,.067,9);
   if(tall)continue;
   let foot=group(body,.239*k,.171,0);legs.push(foot);
   ball(foot,feet,0,0,.075,.188,.149,.226,12);
   let arm=group(body,.47*k,.548,0);arms.push(arm);
   ball(arm,skin,k*.129,0,.057,.17,.098,.11,12);
   ball(arm,feet,k*.236,.041,.056,.094,.113,.1,10);
   let antenna=group(face,k*.238,.385,0);stalks.push(antenna);
   if(e.type===2){
    ball(antenna,skin,0,.175,0,.132,.276,.128,12);
    ball(antenna,light,0,.269,.05,.085,.143,.099,10)
   }else{
    line(antenna,skin,[0,0,0],[0,.299,0],.046);
    ball(antenna,e.type===1?'#ffe23e':light,0,.309,0,.099,.105,.099,12);
   }
   batch(arm);batch(antenna)
  }
  ball(egg,'#401437',0,-.181,.49,.146,.098,.038,14);
  ball(egg,'#ff506c',.013,-.222,.521,.084,.039,.018,12);
  box(egg,white,-.036,-.124,.529,.066,.071,.026,.012);
  if(e.type===2||tall)box(egg,white,.046,-.124,.529,.061,.069,.027,.012);
 }
 const cyclops=e.type===1;
 for(let i of (cyclops?[0]:[-1,1])){
  const eye=group(face,i*(hopper?.336:.221),hopper?.3:.123,hopper?.314:cyclops?.417:.395);eyes.push(eye);
  eye.scale.setScalar(cyclops?1.41:1);
  eye.rotation.y=i*(hopper?.098:.24);
  ball(eye,white,0,0,0,.211,.218,.186,16);
  ball(eye,'#2c1949',-.016*i,.001,.16,.114,.132,.063,15);
  ball(eye,'!#fffaff',-.043-i*.016,.054,.219,.042,.044,.021,9);
  ball(eye,'!#8493ff',.035-i*.016,-.062,.213,.02,.02,.012,9);
  batch(eye)
 }
 batch(egg);
 const {alert,bars,update}=meter(g,tall?3.02:hopper?1.8:1.95);
 function updateBar(mob){
  update(mob);
  if(muzzle){
   const s=mob.wind>0?.79+.33*Math.sin(mob.wind*22):.29;
   muzzle.scale.set(s,s,1);muzzle.material.opacity=mob.wind>0?.98:.51
  }
 }
 g.scale.setScalar(size);updateBar(e);
 return {g,body,eyes,legs,arms,stalks,face,drop,alert,bars,size,updateBar,muzzle}
}
