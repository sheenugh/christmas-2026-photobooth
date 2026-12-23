(() => {
  const $=id=>document.getElementById(id);
  let code='',offset=0,busy=false,admin=false;
  const status=$('status'),grid=$('photos'),login=$('login'),gallery=$('gallery'),more=$('more');
  async function api(action,params={}) {
    const res=await fetch('/api/christmas-gallery',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,code,...params})});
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
    if(admin){
      const del=document.createElement('button');del.className='xmas-btn xmas-danger';del.textContent='Delete photo';
      del.onclick=async()=>{if(busy||!confirm('Permanently delete this photo from the family gallery?'))return;controls(true);
        try{await api('delete',{name:photo.name});el.remove();status.textContent='Photo deleted.';}
        catch(e){status.textContent=e.message;}finally{controls(false);}
      };el.append(del);
    }
    return el;
  }
  async function load(reset=false) {
    if(busy||!code)return;
    controls(true);status.textContent='Loading photos…';
    try{
      const result=await api('list',{offset:reset?0:offset});
      admin=result.admin;
      if(reset){grid.replaceChildren();offset=0;}
      result.photos.forEach(p=>grid.append(card(p)));offset+=24;
      login.hidden=true;gallery.hidden=false;more.hidden=!result.more;
      $('role').textContent=admin?'Organizer access':'Family access';
      status.textContent=grid.children.length?'Refresh to see new photos or renew expired download links.':'No photos saved yet.';
    }catch(e){status.textContent=e.message;if(gallery.hidden)code='';}
    finally{controls(false);}
  }
  login.addEventListener('submit',e=>{e.preventDefault();if(busy)return;code=$('code').value;$('code').value='';load(true);});
  $('refresh').onclick=()=>load(true);more.onclick=()=>load();
  $('logout').onclick=()=>{if(busy)return;code='';admin=false;offset=0;grid.replaceChildren();gallery.hidden=true;login.hidden=false;status.textContent='Gallery locked.';$('code').focus();};
})();
