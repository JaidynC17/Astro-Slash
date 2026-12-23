// Cosmic backdrop. The entire painting is static between resizes.
window.drawSky = function drawSky(canvas, w, h, level = 0) {
  if (!w || !h) return;
  const ctx = canvas.getContext('2d');
  const tau = Math.PI * 2, unit = Math.min(h, w*.82);
  let state = 178119 + 327 * level;
  const rnd = () => { state = (Math.imul(1664525, state) + 1013904223) >>> 0; return state / 4294967296; };
  function stops(gradient, colors) {
    colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c));
    return gradient;
  }
  const linear=(x,y,m,n,...colors)=>stops(ctx.createLinearGradient(x,y,m,n),colors);
  const radial=(x,y,r,...colors)=>stops(ctx.createRadialGradient(x,y,0,x,y,r),colors);
  function disc(x,y,r,color) {
    ctx.fillStyle=color; ctx.beginPath(); ctx.arc(x,y,r,0,tau); ctx.fill();
  }
  function haze(x,y,sx,sy,angle,col) {
    ctx.save(); ctx.translate(x,y); ctx.rotate(angle); ctx.scale(sx,sy);
    disc(0,0,1,radial(0,0,1,col,col.slice(0,7)+'00')); ctx.restore();
  }
  const p = [
    {sky:['#0c204e','#164c87','#197fab','#42b9c8','#a7dddd','#ffbb90','#fa8392'],shine:'#65dbf7',gas:'#31b8de',clouds:['#7cafd2','#548ccc','#346dab','#295192'],rim:'#ffebb9',shade:'#3b357e',moon:['#fdffff','#aff1f9','#82c4ec','#4886c8']},
    {sky:['#160c40','#3f207b','#5f33af','#8854d3','#b078e6','#e19df2'],shine:'#6985f9',gas:'#fb76eb',clouds:['#bd7de3','#9561c7','#653da5','#522777'],rim:'#ffdbff',shade:'#381e80',moon:['#fff3ff','#f9b3e8','#cb73d8','#913fbe']},
    {sky:['#0e0b2c','#241438','#532045','#8b2f49','#d44e38','#ff893a','#ffcb63'],shine:'#ad4471',gas:'#fd612f',clouds:['#bc4d44','#803049','#482142','#211132'],rim:'#ffb154',shade:'#200e36',moon:['#ffe989','#ff9242','#ef5328','#b63134']},
    {sky:['#0a113a','#192069','#3436a0','#7651d2','#ba74de','#ffc2e4'],shine:'#309cff',gas:'#bd56ff',clouds:['#ca9af0','#9870e0','#764fc9','#4834a1'],rim:'#ffedfb',shade:'#392183',moon:['#e7feff','#7ce3ff','#4786f5','#5438bd']}
  ][level];
  const menu=level===3,vertical=w/h<.94;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle=linear(0,0,0,h,...p.sky); ctx.fillRect(0,0,w,h);
  haze(.25*w,.28*h,.51*w,.43*h,-.32,p.shine+'4b');
  haze(.95*w,.41*h,.72*w,.4*h,-.22,p.gas+'59');
  haze(.43*w,.66*h,.86*w,.36*h,-.08,p.shine+'77');
  // The horizon glows over Clawford's reef. Prism light ripples across the
  // Queen's sky, while banks of hot ash catch light from King Meteor's core.
  if(level===0){
    haze(0,.72*h,.48*w,.22*h,0,'#ffbc8ece');
    haze(w,.74*h,.48*w,.24*h,0,'#ffaa8bc7');
    for(const side of [0,1]){
      ctx.save();ctx.translate(side*w,h*.67);ctx.scale((side?-1:1)*unit,unit);
      ctx.fillStyle=linear(0,.07,0,-.28,'#ffcd8c62','#ffdaab00');
      for(let i=0;i<6;i++){
        const x=.08+rnd()*.38;
        ctx.beginPath();ctx.moveTo(.05,.09);ctx.lineTo(x,-.29);ctx.lineTo(x+.075,-.29);ctx.fill()
      }
      ctx.restore()
    }
  }else if(level===1){
    ctx.save();ctx.globalCompositeOperation='screen';
    for(let j=0;j<3;j++){
      const c=['#5ffff9','#d687ff','#fd91eb'][j];
      const width=Math.max(1.5,w/700);
      for(let x=0;x<=w;x+=width){
        const t=x/w;
        const y=(.27+j*.033+.076*Math.sin(9*t+j*.82)+.047*Math.sin(t*17+.5)-.118*t)*h;
        const height=(.14+.033*Math.sin(33*t)+rnd()*.078)*h;
        ctx.fillStyle=linear(x,y-height,x,y+height*.13,c+'00',c+'0a',c+'1c',c+'43',c+'00');
        ctx.globalAlpha=(.49+.45*rnd())*(.62+.38*Math.cos(2*Math.PI*t));
        ctx.fillRect(x,y-height,width*1.22,height*1.13)
      }
    }
    ctx.restore()
  }else if(level===2){
    for(const side of [0,1]){
      haze(side*w,h*.77,.45*unit,.32*unit,0,'#ff8c2fe3');
      for(let i=0;i<33;i++){
        const t=rnd(),x=side*w+(side?-1:1)*unit*(t*.28+rnd()*.14);
        haze(x,h*(.75-t*.34),unit*(.076+.09*rnd()),.084*h,.55,'#35152c20')
      }
    }
  }
  // Drifting plumes and the distant star field.
  ctx.save(); ctx.scale(w,h);
  for (let i=0;i<48;i++) {
    let x=rnd()*1.2-.1,y=.5-.32*x+.075*Math.sin(x*6+1)+.135*(rnd()-.5);
    haze(x,y,.035+rnd()*.21,.015+rnd()*.072,-.32,(rnd()>.48?p.shine:p.gas)+'10');
  }
  ctx.restore();
  const starScale = Math.max(.8, Math.min(w/800,h/750));
  const count = Math.max(200,Math.min(1100,Math.round(w*h/(starScale*starScale*3500))));
  for (let i=0;i<count;i++) {
    const x=rnd()*w,y=h*Math.pow(rnd(),1.16);
    const size = (.28+Math.pow(rnd(),4)*1.18)*starScale;
    const color = rnd()>.13?'#f4faff':(rnd()>.5?'#77f3ff':'#fff0b8');
    ctx.globalAlpha=(.28+rnd()*.66)*(1-.57*y/h);
    if (size>1.02*starScale) {
      disc(x,y,size*6,radial(x,y,6*size,color+'bb',color+'20',color+'00'));
    }
    disc(x,y,size,color);
  }
  ctx.globalAlpha=1;
  if(level!==2)for (const [x,y,dx,dy] of [[.03,.51,.086,-.046],[.77,.13,.05,-.026],[.9,.47,.135,-.074]]) {
    const X=x*w,Y=y*h;
    ctx.beginPath(); ctx.moveTo(X,Y);ctx.lineTo(X+dx*unit,Y+dy*unit);
    ctx.strokeStyle=linear(X,Y,X+dx*unit,Y+dy*unit,'#ddfaff9a','#f8f8ff00');
    ctx.lineWidth=1.5*starScale;ctx.stroke();
    disc(X,Y,starScale*6,radial(X,Y,starScale*6,'#edffff84','#c3faff00'));
  }

  // A distant, cratered moon.
  if(menu){
    for(let i=0;i<46;i++){
     const x=rnd()*w,y=rnd()*h*.9,s=(1+rnd()**3*7)*starScale;
     ctx.save();ctx.translate(x,y);ctx.scale(s,s);
     ctx.fillStyle=i%3?'#e6faff':'#ffdb99';
     ctx.beginPath();ctx.moveTo(0,-1.42);
     ctx.quadraticCurveTo(.08,-.08,1,0);ctx.quadraticCurveTo(.09,.1,0,1.42);
     ctx.quadraticCurveTo(-.1,.1,-1,0);ctx.quadraticCurveTo(-.12,-.12,0,-1.42);
     ctx.fill();ctx.restore();
    }
    haze(w*.75,h*.52,w*.39,.51*h,0,'#62c1ff4a');
  }
  const mr=unit*.044;
  ctx.save(); ctx.translate(menu?w*(vertical?.917:.082):w*.895,menu?h*(vertical?.193:.552):h*.22);ctx.scale(mr,mr);
  disc(0,0,2,radial(0,0,2,p.moon[1]+'ce',p.moon[1]+'33',p.moon[1]+'00'));
  disc(0,0,1,radial(-.66,-.67,1.9,...p.moon));
  ctx.clip();
  function crater(x,y,a,b,t) {
    ctx.save(); ctx.translate(x,y); ctx.rotate(t); ctx.scale(a,b);
    disc(0,.1,1,'#f6ecff66');disc(0,0,1,linear(0,-1,0,1,'#39299083','#5546ab23'));
    ctx.restore();
  }
  crater(-.5,-.28,.17,.24,.52); crater(-.45,.16,.08,.11,-.23);
  crater(-.02,-.46,.08,.07,-.1); crater(.21,.37,.22,.18,-.43);
  crater(.6,.1,.065,.092,0);
  disc(.23,.2,1.02,radial(.23,.2,1.02,p.shade+'4b',p.shade+'0f'));
  ctx.beginPath();ctx.arc(0,0,.98,0,tau);ctx.lineWidth=.045;
  ctx.strokeStyle=linear(-.5,-.6,.4,.4,'#f7faffba','#e0ddff00');ctx.stroke();
  ctx.restore();

  // The rings wrap from behind the planet into the foreground.
  const pr=unit*(level===2?.096:menu?.073:.085);
  ctx.save(); ctx.translate(menu?w*(vertical?.14:.561):Math.max(1.84*pr,.111*w),menu?h*(vertical?.286:.146):.252*h); ctx.scale(pr,pr);ctx.rotate(-.335);
  disc(0,0,1.88,radial(0,0,1.88,'#ffd8fd68','#ffb2fc32','#ff9ff800'));
  const tilt=.246;
  function arc(radius,width,paint,front,y=0) {
    ctx.beginPath();ctx.ellipse(0,y,radius,radius*tilt,0,front?0:Math.PI,front?Math.PI:tau);
    ctx.strokeStyle=paint;ctx.lineWidth=width;ctx.stroke();
  }
  function rings(front) {
    if(level===2)return;
    const edge=front?'#fff4b9':'#ffc9b9', inner=front?'#ffbbbb':'#ef92b1';
    arc(1.64,.375,'#fcc9c426',front);
    arc(1.81,.08,'#ffc7f26b',front);
    arc(1.69,.115,linear(-1.6,0,1.6,0,edge,inner,edge),front);
    arc(1.63,.025,'#fffcdbde',front);
    arc(1.56,.025,'#ffb8bd9d',front);
    arc(1.48,.048,'#ffcdd9a8',front);
    arc(1.96,.016,'#ffecedc8',front);
  }
  rings(false);
  ctx.save();
  const deep = level===1;
  disc(0,0,1,linear(0,-1,0,1,...(level===2?['#ffb943','#a3423e','#663046','#381737','#221339']:deep?['#effcff','#6fecf8','#53b9f9','#4973e3','#684ace']:['#fff099','#ffbc83','#ff8889','#f4699c','#b456bb'])));
  ctx.clip();
  // Vary the curvature along each latitude to describe the globe.
  function band(y1,y2,shade) {
    const edge=(y,k)=>y+tilt*Math.sqrt(Math.max(0,1-y*y-k*k));
    ctx.beginPath();
    for(let i=-110;i<=110;i++)ctx.lineTo(i/100,edge(y1,i/100));
    for(let i=110;i>=-110;i--)ctx.lineTo(i/100,edge(y2,i/100));
    ctx.closePath();ctx.fillStyle=shade;ctx.fill();
  }
  if(level===2){
    for(let i=0;i<21;i++){
      const r=rnd()*.78,t=rnd()*tau,s=.035+rnd()*.11;
      crater(Math.sin(t)*r,Math.cos(t)*r,s*1.12,s*.8,t)
    }
    function fault(points){
      ctx.beginPath();
      for(const [x,y] of points)ctx.lineTo(x,y);
      ctx.lineJoin='round';
      for(const [width,c] of [[.095,'#ff5717a0'],[.043,'#ff631f'],[.018,'#ffcf65']]){
        ctx.lineWidth=width;ctx.strokeStyle=c;ctx.stroke()
      }
    }
    fault([[-1,.12],[-.51,.16],[-.31,-.18],[.17,-.2],[.4,-.52],[.97,-.54]]);
    fault([[-.31,-.18],[-.32,-.44],[-.67,-.86]]);
    fault([[.17,-.2],[.09,.11],[.43,.38],[.34,.6],[.63,1]]);
    fault([[-.51,.16],[-.4,.51],[-.59,.87]]);
    disc(0,0,1,radial(0,0,1,'#ff641f00','#ffa42800','#ff62113a','#ff9b3888'))
  }else{
  band(-.84,-.8,'#fffbd852');band(-.63,-.52,'#fffbd858');
  band(-.51,-.445,'#fffbe542');band(-.29,-.25,'#fff1cd90');
  band(-.1,.13,'#fffaeb4a');band(.34,.4,'#ffddd961');band(.49,.65,'#fcbeda60');
  }
  disc(0,0,1,radial(-.65,-.65,1.75,'#fff6c731','#994ed000','#762baf4a'));
  ctx.beginPath();ctx.arc(0,0,1,0,tau);ctx.arc(-.15,-.2,1.07,0,tau,true);
  ctx.fillStyle='#5c1eaa3b';ctx.fill('evenodd');
  if(level!==2)arc(1.72,.135,'#742fb343',true,.09);
  ctx.strokeStyle=linear(-.7,-.7,.6,.6,'#fffce6dc','#fffbed13','#fdb5f565');
  ctx.beginPath();ctx.arc(0,0,.978,0,tau);ctx.lineWidth=.05;ctx.stroke();
  ctx.restore();
  rings(true);
  if(level!==2)haze(-1.14,.31,.24,.084,-.15,'#fffdeb99');
  ctx.restore();

  // Distant objects remain at the edges of the play area and behind terrain.
  function polygon(pts,fill){
    ctx.beginPath();
    for(const [x,y] of pts)ctx.lineTo(x,y);
    ctx.closePath();ctx.fillStyle=fill;ctx.fill()
  }
  function prism(x,y,size,angle,tone){
    ctx.save();ctx.translate(w*x,h*y);ctx.scale(size*unit,size*unit);ctx.rotate(angle);
    disc(0,0,2.4,radial(0,0,2.4,tone[0]+'64',tone[2]+'18',tone[0]+'00'));
    const top=[0,-1.1],left=[-.5,-.21],right=[.5,-.21],center=[-.08,-.07],base=[0,1.08];
    ctx.globalAlpha=.81;
    polygon([top,left,center],tone[0]);polygon([top,center,right],tone[1]);
    polygon([left,center,base],linear(0,-.21,0,1.08,tone[1],tone[2]));
    polygon([center,right,base],linear(0,-.21,0,1.08,tone[2],tone[3]));
    polygon([top,left,[-.38,-.26]],'#fffaff');
    polygon([left,center,[-.07,-.115]],'#ffffffb0');
    polygon([center,[-.024,-.07],base],'#ffe7ffab');
    ctx.restore()
  }
  function meteor(x,y,size,angle){
    ctx.save();ctx.translate(w*x,h*y);ctx.scale(size*unit,size*unit);ctx.rotate(angle);
    haze(2,0,5.2,1.5,0,'#ff5949ab');
    ctx.globalAlpha=.92;
    polygon([[-.63,-.7],[7,-.72],[12,0],[3.2,.29],[5,.59],[0,1]],linear(0,0,11,0,'#ff7315','#ff4a218f','#ff5e4600'));
    polygon([[0,-.85],[4,-.4],[3,-.12],[8,.12],[1,.81]],linear(0,0,8,0,'#fff48e','#ff9a2dae','#ff762900'));
    disc(0,0,1,radial(.3,0,1.3,'#fffed7','#ffca36','#ff6332'));
    polygon([[-.86,-.08],[-.4,-.74],[.36,-.49],[.64,.19],[-.18,.76],[-.72,.53]],linear(0,-.6,0,.74,'#d64b32','#872439','#491635'));
    polygon([[-.4,-.74],[.36,-.49],[.64,.19],[-.04,-.04]],'#ff8636');
    polygon([[-.86,-.08],[-.04,-.04],[-.18,.76],[-.72,.53]],'#722338');
    for(let i=0;i<13;i++){
      const a=(rnd()-.5)*2,b=.5+rnd()*5;
      haze(b,Math.sign(a)*(.91+Math.abs(a)*.47),rnd()*.44+.11,.06+rnd()*.05,0,'#ffbd57ec')
    }
    ctx.restore()
  }
  if(level===1){
    const blue=['#ebffff','#69f8ff','#6875ed','#8c3cc8'],pink=['#fff6ff','#f79ffc','#aa58f1','#5639bf'];
    for(const [i,x,y,s,a] of [[1,.045,.49,.047,.4],[0,.074,.54,.021,-.32],[0,.935,.411,.055,-.39],[1,.893,.472,.025,.38],[0,.197,.164,.016,-.35],[1,.854,.61,.013,.82],[0,.104,.71,.035,-.54]])prism(x,y,s,a,i?pink:blue)
  }
  if(level===2){
    meteor(.858,.422,.021,-.67);meteor(.934,.479,.009,-.67);
    meteor(.04,.516,.015,-.67);meteor(.188,.409,.006,-.67);
    meteor(.69,.15,.007,-.67)
  }

  // Simultaneous paths keep overlapping cloud lobes seamless.
  function bank(flip,body,offset,scale,opacity,points) {
    ctx.save();ctx.translate(flip?w:0,h);ctx.scale((flip?-1:1)*scale*unit,scale*unit);
    ctx.translate(0,offset);ctx.globalAlpha=opacity;
    function shapes(dy) {
      ctx.beginPath();for(const [x,y,r] of points) {
        ctx.moveTo(x+r,y+dy);ctx.arc(x,y+dy,r,0,tau);
      }
    }
    shapes(0); ctx.fillStyle=linear(0,-.43,0,.03,p.rim,p.rim+'ad',body);ctx.fill();ctx.clip();
    shapes(.0055);ctx.fillStyle=linear(0,-.39,0,.02,body,body,p.shade);ctx.fill();
    shapes(.025);ctx.fillStyle=linear(0,-.31,0,.05,body,body,p.shade);ctx.fill();
    ctx.restore();
  }
  const far=[[-.12,-.125,.245],[.122,-.124,.127],[.251,-.129,.052],[.27,-.031,.096],[.366,-.024,.061],[.46,.124,.186],[.633,.14,.16],[.802,.2,.18]];
  const near=[[-.12,-.049,.217],[.105,-.049,.116],[.23,.062,.144],[.345,.079,.134],[.536,.18,.199]];
  const middle=[[-.04,-.13,.17],[.098,-.096,.079],[.16,-.031,.129],[.269,.005,.075],[.337,.103,.167],[.54,.211,.217]];
  bank(false,p.clouds[0],-.022,1.08,.59,far);
  bank(true,p.clouds[0],-.037,1.14,.55,far);
  bank(false,p.clouds[1],-.013,.98,.76,middle);
  bank(true,p.clouds[1],-.022,1.24,.73,middle);
  bank(false,p.clouds[2],.036,1,.95,near);
  bank(true,p.clouds[2],-.004,1.14,.96,near);
  bank(true,p.clouds[3],.104,.81,1,middle);
  bank(false,p.clouds[3],.157,1.03,1,middle);
  haze(0,h*.8,.31*unit,.28*unit,0,p.shine+'30');
  haze(w,h*.75,.35*unit,.3*unit,0,p.gas+'30');
  function coral(x,y,size,flip,c){
    ctx.save();ctx.translate(x*w,y*h);ctx.scale((flip?-1:1)*size*unit,size*unit);
    ctx.lineCap='round';ctx.lineJoin='round';
    ctx.strokeStyle=linear(0,-1,0,0,c,p.clouds[3]);
    function arm(t,coords){
      ctx.beginPath();ctx.lineWidth=t;
      for(let i=0;i<coords.length;i+=2)ctx.lineTo(coords[i],coords[i+1]);
      ctx.stroke()
    }
    arm(.116,[0,.35,.041,-.44,-.039,-.63,-.027,-.97]);
    arm(.084,[.03,-.33,.25,-.53,.27,-.81]);
    arm(.083,[-.025,-.58,-.27,-.72,-.29,-.91]);
    arm(.063,[.27,-.61,.443,-.7,.453,-.86]);
    arm(.067,[-.034,-.8,.101,-.907,.121,-1.11]);
    arm(.096,[.02,-.22,-.22,-.36,-.25,-.49]);
    arm(.059,[-.21,-.36,-.377,-.4,-.419,-.59]);
    ctx.restore()
  }
  if(level===0){
    ctx.globalAlpha=.76;
    coral(.07,.96,.164,false,'#fa8994'); coral(.162,1.012,.11,true,'#ffb884');
    coral(.982,.905,.206,true,'#ff9f87');coral(.89,.983,.17,true,'#db6e90');
    coral(.015,1.03,.178,true,'#274481');coral(.966,1.05,.193,true,'#344773');
    for(const [x,y,r] of [[.047,.625,.026],[.09,.554,.012],[.09,.715,.009],[.143,.667,.015],[.098,.457,.018],[.928,.432,.017],[.96,.599,.011],[.908,.562,.031],[.861,.698,.015],[.947,.354,.008]]){
      const a=x*w,b=y*h,k=r*unit;
      disc(a,b,k,radial(a-.1*k,b-.1*k,k,'#78edff00','#8df9ff13','#cdf9ff6a'));
      ctx.beginPath();ctx.arc(a,b,k,0,tau);
      ctx.strokeStyle=linear(a,b-k,a,b+k,'#dcfcffdc','#b8fcff33','#ffdfb7b0');ctx.lineWidth=k*.052;ctx.stroke();
      disc(a-k*.42,b-k*.51,k*.16,'#eeffff');disc(a-k*.13,b-k*.65,k*.069,'#f0ffff')
    }
  }else if(level===2){
    for(let i=0;i<105;i++){
      const x=w*rnd(),y=h*(1-.5*rnd()**1.62),s=starScale*(.6+1.5*rnd());
      ctx.globalAlpha=.32+rnd()*.56;
      haze(x,y,s*2.8,s*3.5,0,'#ff7027a0');
      polygon([[x-s,y],[x+s,y-2.1*s],[x+s*.67,y+s],[x-s,y+1.8*s]],rnd()<.4?'#ff8535':'#ffd569')
    }
  }
  ctx.restore();
};
