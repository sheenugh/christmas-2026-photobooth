/* CHRISTMAS 2026 — Vintage print collection, edition 2.
   Original postcards, film, gazette and ticket prints + three double-strip arrangements.
   Load after story.js and before gallery.js. */
(() => {
  'use strict';
  const size=document.getElementById('story-size');
  if(!size||document.getElementById('editorial-style'))return;
  const layout=$('layout'),wrapper=document.createElement('div');
  wrapper.className='editorial-control';wrapper.style.cssText='margin:12px 0 16px;';
  const label=document.createElement('label');label.htmlFor='editorial-style';label.textContent='Print style';
  label.style.cssText='display:block;margin-bottom:6px;';
  const choice=document.createElement('select');choice.id='editorial-style';choice.style.width='100%';
  const options=[
    ['Use selected Christmas frame','illustrated'],
    ['Vintage Postcard — single strip','postcard'],
    ['Analog Film — single strip','film'],
    ['Christmas Newspaper — single strip','newspaper'],
    ['Retro Ticket — single strip','ticket'],
    ['Memory Desk — double strip','desk-double'],
    ['Newspaper Scrapbook — double strip','news-double'],
    ['Retro Ticket — double strip','ticket-double']
  ];
  options.forEach(([name,value])=>choice.add(new Option(name,value)));
  const hint=document.createElement('small');hint.style.cssText='display:block;margin-top:5px;line-height:1.4;color:#68736b;';
  wrapper.append(label,choice,hint);
  (size.closest('.story-size-control')||size).after(wrapper);
  const previous=drawFrame;
  const image=new Image();
  const root=new URL('.',document.currentScript.src);
  image.onload=()=>{if(choice.value.endsWith('-double')) drawFrame();};
  image.src=new URL('assets/editorial-reference-v2.png',root).href;
  const W=1080,H=1920;
  const styles={
    postcard:{paper:'#f2e4c8',ink:'#191711',accent:'#922d24',edge:'#a53a2c'},
    film:{paper:'#181816',ink:'#fff7df',accent:'#a72527',edge:'#b8916f'},
    newspaper:{paper:'#fffdf7',ink:'#171914',accent:'#20221d',edge:'#20221d'},
    ticket:{paper:'#f2e3bd',ink:'#161510',accent:'#161510',edge:'#161510'}
  };
  function rect(x,y,w,h,r=0){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2));else ctx.rect(x,y,w,h);}
  function fill(x,y,w,h,color,r=0){ctx.fillStyle=color;rect(x,y,w,h,r);ctx.fill();}
  function line(x1,y1,x2,y2,col,thickness=2){ctx.strokeStyle=col;ctx.lineWidth=thickness;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
  function txt(t,x,y,font,c,m,a='center'){ctx.font=font;ctx.fillStyle=c;ctx.textAlign=a;ctx.textBaseline='middle';ctx.fillText(t,x,y,Math.max(1,m));}
  function circle(x,y,r,col){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  function photoAt(i,x,y,w,h,r){
    ctx.save();rect(x,y,w,h,r);ctx.clip();
    if(photos[i])drawPhoto(photos[i],x,y,w,h);
    else {fill(x,y,w,h,'#e4e0d5');txt('PHOTO '+(i+1),x+w/2,y+h/2,'22px Arial','#7c7c72',w-10);}
    ctx.restore();
  }
  function bg(index){
    fill(0,0,W,H,['#2d2119','#40423d','#efe2c6'][index]);
    if(!image.complete||!image.naturalWidth)return;
    const cw=image.naturalWidth/3,ch=image.naturalHeight;
    let sx=cw*index+2,sy=2,sw=cw-4,sh=ch-4;
    const scale=Math.max(W/sw,H/sh),cropW=W/scale,cropH=H/scale;
    sx+=(sw-cropW)/2;sy+=(sh-cropH)/2;
    ctx.drawImage(image,sx,sy,cropW,cropH,0,0,W,H);
  }
  function perforate(x,y,w,h,color){
    for(let v=y+6;v<y+h-8;v+=31){fill(x+5,v,13,19,color,1);fill(x+w-18,v,13,19,color,1);}
  }
  function stampBorder(x,y,w,h,s){
    fill(x-11,y-11,w+22,h+22,s.accent,4);
    for(let u=x-9;u<x+w+12;u+=22){circle(u,y-11,5,s.paper);circle(u,y+h+11,5,s.paper);}
    for(let v=y;v<y+h;v+=22){circle(x-11,v,5,s.paper);circle(x+w+11,v,5,s.paper);}
  }
  // The internal print is authored in a fixed coordinate system and scaled uniformly.
  // h controls the exact photo spacing, not any distortion of the photographs.
  function print(type,indices,cx,cy,w,h,angle=0,shadow=true,grid=false){
    const S=styles[type];const scale=w/500,PH=h/scale;
    ctx.save();ctx.translate(cx,cy);ctx.rotate(angle*Math.PI/180);ctx.scale(scale,scale);ctx.translate(-250,-PH/2);
    if(shadow){ctx.save();ctx.shadowColor='#00000088';ctx.shadowBlur=18;ctx.shadowOffsetY=10;fill(0,0,500,PH,S.paper,2);ctx.restore();}
    else fill(0,0,500,PH,S.paper,2);
    let header=type==='film'?86:208, footer=type==='film'?220:type==='ticket'?265:145;
    if(type==='newspaper')header=194;
    if(type==='film'){
      txt('CHRISTMAS 2026',250,37,'bold 31px Georgia',S.ink,440);
      line(23,66,477,66,'#a94b38',2);
    }else if(type==='postcard'){
      txt('A LITTLE',250,39,'bold 27px Georgia',S.ink,420);
      txt('CHRISTMAS',250,99,'bold 68px Georgia',S.ink,435);
      txt('TO REMEMBER',250,157,'bold 29px Georgia',S.ink,420);
      line(65,181,435,181,S.accent,2);
      // Original little holly postage emblem.
      circle(39,42,13,S.accent);circle(56,54,9,S.accent);
    }else if(type==='newspaper'){
      line(20,15,480,15,S.accent,2);
      txt('Christmas News',250,38,'bold 34px Georgia',S.ink,450);
      line(20,60,480,60,S.accent,2);
      txt('December memories',250,94,'italic 39px Georgia',S.ink,450);
      txt('CHRISTMAS 2026',250,146,'bold 54px Georgia',S.ink,455);
      line(20,176,480,176,S.accent,2);
    }else{
      line(26,16,474,16,S.accent,2);
      txt('CAPTURED AT HOME',250,31,'bold 15px Georgia',S.ink,430);
      txt('CHRISTMAS',250,81,'bold 72px Georgia',S.ink,452);
      line(27,126,473,126,S.accent,5);
      txt('FAMILY EDITION   •   DEC 2026',250,151,'bold 15px Arial',S.ink,452);
      line(27,171,473,171,S.accent,2);
      header=185;
    }
    const margin=type==='film'?36:type==='postcard'?34:type==='ticket'?22:18;
    const cols=grid?2:1,rows=Math.ceil(indices.length/cols), gap=type==='postcard'?30:14;
    const innerW=(500-2*margin-(cols-1)*gap)/cols;
    const photoH=(PH-header-footer-(rows-1)*gap)/rows;
    indices.forEach((i,j)=>{
      const px=margin+(j%cols)*(innerW+gap),py=header+Math.floor(j/cols)*(photoH+gap);
      if(type==='postcard')stampBorder(px,py,innerW,photoH,S);
      if(type==='ticket')fill(px-6,py-6,innerW+12,photoH+12,S.accent,10);
      photoAt(i,px,py,innerW,photoH,type==='ticket'?9:2);
    });
    if(type==='film')perforate(3,header,494,PH-header-footer,'#f9f4e4');
    const fy=PH-footer;
    if(type==='film'){
      fill(0,fy+8,500,footer-8,'#8a2526');
      txt('Together is',250,fy+51,'italic 44px Georgia',S.ink,444);
      txt('our favorite gift.',250,fy+102,'italic 43px Georgia',S.ink,444);
      txt('CHRISTMAS 2026',250,fy+169,'bold 26px Georgia',S.ink,450);
    }else if(type==='ticket'){
      fill(16,fy+3,468,40,S.accent,3);
      txt('F A M I L Y    •    M E M O R I E S',250,fy+24,'bold 17px Arial','#f4e8c9',440);
      txt('2026',474,fy+116,'bold 100px Georgia',S.ink,260,'right');
      txt('A little holiday',22,fy+87,'italic 25px Georgia',S.ink,200,'left');
      txt('worth keeping.',22,fy+120,'italic 25px Georgia',S.ink,205,'left');
      fill(22,fy+171,456,41,S.accent);
      txt('CHRISTMAS KEEPSAKE TICKET',250,fy+192,'bold italic 19px Georgia','#f7edce',430);
      line(22,fy+230,478,fy+230,S.accent,2);
      txt('DECEMBER 2026   •   PHOTO BOOTH',250,fy+246,'bold 15px Arial',S.ink,440);
    }else{
      line(23,fy+17,477,fy+17,S.accent,2);
      txt(type==='newspaper'?'Memories worth keeping':'WITH LOVE, FROM HOME',250,fy+55,'italic 32px Georgia',S.ink,452);
      txt('CHRISTMAS 2026',250,fy+103,'bold 22px Georgia',S.accent,444);
    }
    ctx.restore();
  }
  function syncStyle(){
    const story=size.value==='story';
    Array.from(choice.options).forEach(o=>{if(o.value.endsWith('-double'))o.disabled=!story;});
    if(!story&&choice.value.endsWith('-double'))choice.value='illustrated';
    hint.textContent=choice.value==='illustrated'?'Choose any Christmas frame above.':choice.value.endsWith('-double')?'Double-strip print uses its own background.':'Individual vintage print with its own borders.';
  }
  drawFrame=function(){
    syncStyle();const mode=choice.value;
    if(mode==='illustrated')return previous();
    const count=({0:4,4:4,7:3,8:6})[Number(layout.value)]||4;
    const indices=Array.from({length:count},(_,i)=>i);
    if(!mode.endsWith('-double')){
      if(!styles[mode])return previous();
      const isStory=size.value==='story',grid=count===6&&isStory;
      // Output is a standalone print, not a screenshot of a print on a table.
      canvas.width=1080;
      const rows=grid?3:count;
      canvas.height=isStory?1920:Math.round((rows*260+420)*1080/500);
      print(mode,indices,canvas.width/2,canvas.height/2,canvas.width,canvas.height,0,false,grid);
      updateControls();return;
    }
    canvas.width=W;canvas.height=H;
    const left=count===6?indices.slice(0,3):indices;
    const right=count===6?indices.slice(3):indices;
    if(mode==='desk-double'){
      bg(0);
      txt('CHRISTMAS',86,177,'normal 78px Georgia','#f8f0dd',870,'left');
      txt('twenty twenty-six',88,255,'italic 55px Georgia','#e9d9bc',790,'left');
      // Leaning two prints, arranged with a small paper overlap.
      print('postcard',left,310,1090,405,1135,-5,true);
      print('film',right,617,1159,428,1190,10,true);
      ctx.save();ctx.shadowColor='#000b';ctx.shadowBlur=5;
      txt('Memories we will always keep',W/2,1788,'italic 44px Georgia','#fff6e6',960);ctx.restore();
    }else if(mode==='news-double'){
      bg(1);
      print('newspaper',left,388,1091,420,1190,-6,true);
      print('newspaper',right,746,967,430,1210,0,true);
      txt('Christmas 2026',W/2,164,'italic 54px Georgia','#fff9ed',890);
    }else{
      bg(2);
      // Two large printed tickets side by side; no framed-in margins.
      print('ticket',left,270,960,512,1844,0,false);
      print('ticket',right,810,960,512,1844,0,false);
      line(540,34,540,1886,'#322b20',2);
    }
    updateControls();
  };
  choice.addEventListener('change',()=>drawFrame());
  size.addEventListener('change',syncStyle);
  syncStyle();drawFrame();
})();
