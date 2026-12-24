/* CHRISTMAS 2026 — optional 1080 × 1920 Story / My Day render.
   Load after frames.js and before gallery.js. All original layouts remain. */
(() => {
  'use strict';
  if(document.getElementById('story-size')) return;
  const layout=$('layout'),themeSelect=$('theme');
  const wrapper=document.createElement('div');
  wrapper.className='story-size-control';
  wrapper.style.cssText='margin:12px 0 16px;';
  const label=document.createElement('label');
  label.htmlFor='story-size';label.textContent='Photo size';
  label.style.cssText='display:block;margin-bottom:6px;';
  const size=document.createElement('select');
  size.id='story-size';
  size.style.width='100%';
  size.add(new Option('Original layout','original'));
  size.add(new Option('Story / My Day (9:16)','story'));
  wrapper.append(label,size);
  (layout.closest('label')||layout).after(wrapper);
  const original=drawFrame;
  const base=new URL('.',document.currentScript.src);
  const W=1080,H=1920;
  const designs=[
    {ink:'#fae7cb',border:'#fae7cb',font:'italic bold',bg:'#9a2f28'},
    {ink:'#f0d195',border:'#d7b56c',font:'normal',bg:'#113b30'},
    {ink:'#8c264a',border:'#fff0f1',font:'italic bold',bg:'#e7a8b9'},
    {ink:'#ffdc88',border:'#f9d16c',font:'bold',bg:'#8e241f'},
    {ink:'#fff1dc',border:'#fff1dc',font:'bold',bg:'#a56539'},
    {ink:'#234f78',border:'#eff8ff',font:'normal',bg:'#c5e1f0'},
    {ink:'#704c3d',border:'#f9f2df',font:'italic',bg:'#e9d9bc'},
    {ink:'#ffe568',border:'#ffe568',font:'bold',bg:'#b72322'},
    {ink:'#e4c680',border:'#d0b679',font:'normal',bg:'#111c37'},
    {ink:'#314b36',border:'#fffdf6',font:'normal',bg:'#f3ead9'}
  ];
  const sheets=[];
  function artwork(file){
    const img=new Image();
    img.onload=()=>{if(size.value==='story')drawFrame();};
    img.onerror=()=>{if(size.value==='story')drawFrame();};
    img.src=new URL(file,base).href;
    return img;
  }
  const slots={
    // Keep the four classic horizontal images wide for group photos.
    0:[[91,222,898,310],[91,572,898,310],[91,922,898,310],[91,1272,898,310]],
    // A portrait-friendly 2×2 collage.
    4:[[93,227,438,664],[549,227,438,664],[93,909,438,664],[549,909,438,664]],
    // Hero portrait with two accent photos, in reading order.
    7:[[93,227,894,695],[93,940,438,633],[549,940,438,633]],
    // Six near-square photos in a 2×3 grid.
    8:[[93,227,438,436],[549,227,438,436],[93,681,438,436],[549,681,438,436],[93,1135,438,436],[549,1135,438,436]]
  };
  function path(x,y,w,h,r){
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);
  }
  function drawArt(i){
    const first=i<6, n=first?i:i-6, cols=first?3:2,rows=2;
    const img=sheets[first?0:1];
    if(!img||!img.complete||!img.naturalWidth)return;
    const cw=img.naturalWidth/cols;
    const seam=first?img.naturalHeight*.492:img.naturalHeight*.5;
    const rowIndex=Math.floor(n/cols);
    let x=(n%cols)*cw+1,y=(rowIndex?seam:0)+2,sw=cw-2,sh=(rowIndex?img.naturalHeight-seam:seam)-4;
    // Preserve complete corners and decorative bands at a uniform scale.
    // Only the quiet central texture expands to fill the 9:16 canvas.
    const scale=Math.min(W/sw,H/sh);
    const SX=[0,sw*.12,sw*.88,sw],SY=[0,sh*.20,sh*.80,sh];
    const DX=[0,SX[1]*scale,W-(sw-SX[2])*scale,W];
    const DY=[0,SY[1]*scale,H-(sh-SY[2])*scale,H];
    for(let row=0;row<3;row++)for(let col=0;col<3;col++){
      ctx.drawImage(img,x+SX[col],y+SY[row],SX[col+1]-SX[col],SY[row+1]-SY[row],
        DX[col],DY[row],DX[col+1]-DX[col],DY[row+1]-DY[row]);
    }
  }
  drawFrame=function(){
    if(size.value!=='story')return original();
    const li=Number(layout.value),ti=Number(themeSelect.value);
    const d=designs[ti]||designs[1],boxes=slots[li]||slots[0];
    canvas.width=W;canvas.height=H;
    ctx.fillStyle=d.bg;ctx.fillRect(0,0,W,H);
    drawArt(ti);
    const top=[285,250,289,410,303,300,270,253,296,290][ti]||250;
    const end=[1540,1550,1540,1570,1580,1550,1570,1570,1590,1580][ti]||1570;
    const boxScale=(end-top)/1368;
    boxes.forEach(([x,y,w,h],i)=>{
      y=top+(y-222)*boxScale;h*=boxScale;
      ctx.save();
      ctx.shadowColor='#00000038';ctx.shadowBlur=12;ctx.shadowOffsetY=4;
      ctx.fillStyle=d.border;path(x-5,y-5,w+10,h+10,10);ctx.fill();
      ctx.restore();
      ctx.save();path(x,y,w,h,5);ctx.clip();
      if(photos[i])drawPhoto(photos[i],x,y,w,h);
      else {
        ctx.fillStyle='#e9e5da';ctx.fillRect(x,y,w,h);
        ctx.fillStyle='#777970';ctx.font='20px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText('PHOTO '+(i+1),x+w/2,y+h/2);
      }
      ctx.restore();
    });
    // Typography sits in a dedicated footer safe area, above common Story controls.
    ctx.save();
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
    // A coordinated small label improves legibility against heavily illustrated art.
    const light=[2,5,6,9].includes(ti);
    ctx.fillStyle=light?'#fff7eced':d.bg+'ed';
    ctx.strokeStyle=d.border;ctx.lineWidth=3;
    path(222,1644,636,158,20);ctx.fill();ctx.stroke();
    ctx.fillStyle=d.ink;
    const font=ti===7?'Arial':'Georgia';
    ctx.font=d.font+' 64px '+font;
    ctx.fillText('CHRISTMAS',W/2,1700,590);
    ctx.font=d.font+' 54px '+font;
    ctx.fillText('2026',W/2,1760,440);
    ctx.restore();
    updateControls();
  };
  size.addEventListener('change',()=>drawFrame());
  sheets.push(artwork('assets/story-frames-01.png'),artwork('assets/story-frames-02.png'));
  drawFrame();
})();
