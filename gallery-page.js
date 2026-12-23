(() => {
  const $=id=>document.getElementById(id);
  let offset=0,busy=false;
  const status=$('status'),grid=$('photos'),more=$('more');
  async function api(action,params={}) {
    const res=await fetch('/api/christmas-gallery',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...params})});
    const result=await res.json().catch(()=>({error:'Open this gallery on the deployed Netlify website.'}));
    if(!res.ok||result.error) throw Error(result.error||'Request failed.');
    return result;
  }
  function controls(disabled){busy=disabled;document.querySelectorAll('button').forEach(b=>b.disabled=disabled);}
  function card(photo) {
    const el=document.createElement('article');el.className='xmas-card';
    const img=document.createElement('img');img.src=photo.url;img.alt='Christmas 2026 family photo';img.loading='lazy';img.referrerPolicy='no-referrer';
    const date=document.createElement('p');date.textContent=photo.date?new Date(photo.date).toLocaleString('en-PH',{timeZone:'Asia/Manila'}):'Christmas 2026';
    const a=document.createElement('a');a.className='xmas-btn';a.href=photo.download;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Download JPG';
    el.append(img,date,a);
    return el;
  }
  async function load(reset=false) {
    if(busy)return;
    controls(true);status.textContent='Loading photos…';
    try{
      const result=await api('list',{offset:reset?0:offset});
      if(reset){grid.replaceChildren();offset=0;}
      result.photos.forEach(p=>grid.append(card(p)));offset+=24;
      more.hidden=!result.more;
      status.textContent=grid.children.length?'Refresh to see new photos or renew expired download links.':'No photos saved yet.';
    }catch(e){status.textContent=e.message;}
    finally{controls(false);}
  }
  $('refresh').onclick=()=>load(true);more.onclick=()=>load();
  load(true);
})();
