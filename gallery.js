/* Christmas 2026 gallery add-on v3 — inline QR, no password. */
(() => {
  'use strict';
  const download=document.getElementById('download');
  const preview=document.getElementById('frame-preview');
  if(!download||!preview||document.getElementById('xmas-share')) return;
  const css=document.createElement('link');css.rel='stylesheet';css.href='gallery.css?v=3';document.head.append(css);
  const section=document.createElement('section');section.className='xmas-share';section.id='xmas-share';
  section.innerHTML='<button type="button" class="xmas-btn" id="xmas-save" disabled>Save photo &amp; get QR</button><div class="xmas-inline-qr" hidden><h3>Scan to get your photo</h3><img class="xmas-qr" alt="QR code for the saved photo"><p class="xmas-note">Scan with your phone camera. Link valid for 24 hours.</p><a class="xmas-btn xmas-outline xmas-download" target="_blank" rel="noopener noreferrer">Open saved JPG</a></div><a class="xmas-btn xmas-outline" href="gallery.html?v=3" target="_blank" rel="noopener">Family photo gallery</a><p class="xmas-note" role="status"></p><p class="xmas-note xmas-visibility">Saved photos are shared with anyone who can access the gallery.</p>';
  download.after(section);
  const save=section.querySelector('button'),note=section.querySelector('[role=status]');
  const qrBox=section.querySelector('.xmas-inline-qr'),qrImage=qrBox.querySelector('img'),qrLink=qrBox.querySelector('a');
  let revision=0,lastSavedRevision=-1;
  const clearQR=()=>{
    revision++;
    qrBox.hidden=true;qrImage.removeAttribute('src');qrLink.removeAttribute('href');
    note.textContent='';
    save.textContent='Save photo & get QR';
  };
  const sync=()=>{ save.disabled=download.disabled||save.dataset.saving==='yes'||revision===lastSavedRevision; };
  new MutationObserver(()=>{
    if(download.disabled){clearQR();}
    sync();
  }).observe(download,{attributes:true,attributeFilter:['disabled']});
  // A changed frame, retake, or session must not retain the previous photo's QR.
  document.addEventListener('change',event=>{
    if(!section.contains(event.target)){clearQR();sync();}
  });
  document.addEventListener('click',event=>{
    const button=event.target.closest?.('button');
    if(button&&!section.contains(button)&&/^(new session|start photo session|retake)$/i.test(button.textContent.trim())){
      clearQR();sync();
    }
  });
  sync();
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
    if(save.disabled||download.disabled) return;
    save.dataset.saving='yes';const startedRevision=revision;
    qrBox.hidden=true;sync();note.textContent='Saving photo…';
    try {
      const snapshot=document.createElement('canvas');snapshot.width=preview.width;snapshot.height=preview.height;
      snapshot.getContext('2d').drawImage(preview,0,0);
      const b=await jpeg(snapshot);
      const res=await fetch('/api/christmas-gallery',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save',jpeg:await base64(b)})});
      const result=await res.json().catch(()=>({error:'Gallery must be tested on the deployed Netlify website.'}));
      if(!res.ok||result.error) throw Error(result.error||'Upload failed.');
      if(revision!==startedRevision || download.disabled){
        note.textContent='Previous photo saved. Open the gallery to find it.';
        return;
      }
      lastSavedRevision=revision;
      note.textContent='Saved to family gallery.';
      qrImage.src=result.qr;qrLink.href=result.url;
      qrBox.hidden=false;
      save.textContent='Photo saved ✓';
      qrBox.scrollIntoView({block:'nearest',behavior:'smooth'});
    } catch(e) {note.textContent=e.message||'Could not save this photo. Try again.';}
    finally {save.dataset.saving='no';sync();}
  });
})();
