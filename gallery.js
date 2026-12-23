/* Add-on: loads after frames.js. Does not replace the camera or frame renderer. */
(() => {
  'use strict';
  const download=document.getElementById('download');
  const preview=document.getElementById('frame-preview');
  if(!download||!preview) return;
  const css=document.createElement('link');css.rel='stylesheet';css.href='gallery.css';document.head.append(css);
  const section=document.createElement('section');section.className='xmas-share';
  section.innerHTML='<button type="button" class="xmas-btn" id="xmas-save" disabled>Save to gallery &amp; get QR</button><a class="xmas-btn xmas-outline" href="gallery.html" target="_blank" rel="noopener">Family photo gallery</a><p class="xmas-note" role="status"></p>';
  download.after(section);
  const save=section.querySelector('button'),note=section.querySelector('p');
  const visibility=document.createElement('p');visibility.className='xmas-note';visibility.textContent='Saving shares this finished photo in the gallery with anyone who can access the site.';section.append(visibility);
  const sync=()=>{ save.disabled=download.disabled||save.dataset.saving==='yes'; };
  new MutationObserver(sync).observe(download,{attributes:true,attributeFilter:['disabled']});
  sync();
  const dialog=document.createElement('dialog');dialog.className='xmas-dialog';
  dialog.innerHTML='<form method="dialog"><button class="xmas-close" aria-label="Close">×</button></form><h2>Take the memory home</h2><p>Scan to open this photo. The link expires in 24 hours.</p><img class="xmas-qr" alt="Scan this QR code to open your photo"><a class="xmas-btn xmas-download" target="_blank" rel="noopener">Download JPG</a><p class="xmas-note">Anyone with this QR can access this one photo until the link expires. Share it only with family.</p>';
  document.body.append(dialog);
  const blob=(c,q)=>new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('Unable to prepare photo.')),'image/jpeg',q));
  async function jpeg(c) {
    for (const q of [.94,.87,.78,.65,.5]) {
      const b=await blob(c,q);
      if(b.size<=3*1024*1024) return b;
    }
    throw Error('Photo exceeds the 3 MB limit. You can still use Download photo.');
  }
  const base64=b=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(b);});
  save.addEventListener('click',async()=>{
    if(download.disabled||save.dataset.saving==='yes') return;
    save.dataset.saving='yes';sync();note.textContent='Saving photo…';
    try {
      const snapshot=document.createElement('canvas');snapshot.width=preview.width;snapshot.height=preview.height;
      snapshot.getContext('2d').drawImage(preview,0,0);
      const b=await jpeg(snapshot);
      const res=await fetch('/api/christmas-gallery',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save',jpeg:await base64(b)})});
      const result=await res.json().catch(()=>({error:'Gallery must be tested on the deployed Netlify website.'}));
      if(!res.ok||result.error) throw Error(result.error||'Upload failed.');
      note.textContent='Saved to the family gallery.';
      dialog.querySelector('img').src=result.qr;
      dialog.querySelector('a').href=result.download;
      if(!dialog.open) dialog.showModal();
    } catch(e) {note.textContent=e.message||'Could not save this photo. Try again.';}
    finally {save.dataset.saving='no';sync();}
  });
})();
