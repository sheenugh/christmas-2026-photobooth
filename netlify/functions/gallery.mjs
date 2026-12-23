import { randomUUID, createHash, timingSafeEqual } from 'node:crypto';
import QRCode from '../lib/QRCode/index.js';
import Level from '../lib/QRCode/QRErrorCorrectLevel.js';

export const config = {
  path: '/api/christmas-gallery',
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] }
};

const BUCKET = 'christmas-photos';
const MAX = 3 * 1024 * 1024;
const NAME = /^christmas-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$/;
const PAGE = 24;
const reply = (body, status=200) => new Response(JSON.stringify(body), {
  status, headers: {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
});
const digest = s => createHash('sha256').update(s).digest();
const matches = (a,b) => typeof a === 'string' && a.length<=256 && timingSafeEqual(digest(a),digest(b));
function failure(message,status) { throw Object.assign(new Error(message),{status}); }

function qrData(url) {
  const qr = new QRCode(-1,Level.M);
  qr.addData(url); qr.make();
  const n=qr.getModuleCount(), size=n+8;
  let path='';
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) if(qr.isDark(y,x)) path+=`M${x+4},${y+4}h1v1h-1z`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="${path}" fill="black"/></svg>`;
  return 'data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64');
}

export default async function handler(request) {
  if(request.method !== 'POST') return reply({error:'Use POST.'},405);
  try {
    const {SUPABASE_URL, SUPABASE_SECRET_KEY, FAMILY_CODE, ADMIN_CODE}=process.env;
    if(!SUPABASE_URL || !SUPABASE_SECRET_KEY?.startsWith('sb_secret_') || !FAMILY_CODE || !ADMIN_CODE ||
       FAMILY_CODE.length<12 || ADMIN_CODE.length<12 || FAMILY_CODE===ADMIN_CODE)
      failure('Gallery configuration is incomplete. Ask the organizer to check Netlify keys.',503);
    const root=new URL(SUPABASE_URL);
    if(root.protocol!=='https:' || !root.hostname.endsWith('.supabase.co') || root.username || root.password)
      failure('Invalid storage configuration.',503);
    const storage=root.origin+'/storage/v1';
    if(!request.headers.get('content-type')?.includes('application/json')) return reply({error:'Invalid content type.'},415);
    if(Number(request.headers.get('content-length')) > 4*1024*1024+2048) failure('Photo is too large.',413);
    const raw=await request.text();
    if(raw.length > 4*1024*1024+2048) failure('Photo is too large.',413);
    let data; try {data=JSON.parse(raw);} catch {return reply({error:'Invalid request.'},400);}
    if(!data || typeof data!=='object') failure('Invalid request.',400);
    const admin=matches(data.code,ADMIN_CODE);
    if(!admin && !matches(data.code,FAMILY_CODE)) failure('Incorrect access password.',401);
    const call=async (path,method,body,extra={})=>{
      const response=await fetch(storage+path,{method,headers:{apikey:SUPABASE_SECRET_KEY,
        'Content-Type':'application/json',...extra},body:body===undefined?undefined:
        Buffer.isBuffer(body)?body:JSON.stringify(body),signal:AbortSignal.timeout(12000)});
      if(!response.ok) {
        console.error('Storage operation failed:',method,path.split('/').slice(0,4).join('/'),response.status);
        failure('Storage request failed. Please try again or contact the organizer.',502);
      }
      return response.json();
    };
    const signed=(relative)=>{
      if(typeof relative!=='string' || !relative.startsWith('/object/sign/'+BUCKET+'/')) failure('Storage link unavailable.',502);
      return storage+relative;
    };
    if(data.action==='save'){
      if(typeof data.jpeg!=='string'|| data.jpeg.length>Math.ceil(MAX/3)*4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data.jpeg)) failure('Invalid or oversized JPEG.',400);
      const bytes=Buffer.from(data.jpeg,'base64');
      if(bytes.length>MAX || bytes.length<4 || bytes[0]!==255 || bytes[1]!==216 || bytes[2]!==255 ||
          bytes[bytes.length-2]!==255 || bytes[bytes.length-1]!==217) failure('Only JPEG photos are allowed (up to 3 MB).',400);
      const name='christmas-'+randomUUID()+'.jpg';
      await call('/object/'+BUCKET+'/'+name,'POST',bytes,{'Content-Type':'image/jpeg','x-upsert':'false','Cache-Control':'no-store'});
      const result=await call('/object/sign/'+BUCKET+'/'+name,'POST',{expiresIn:86400});
      const url=signed(result.signedURL);
      return reply({name,url,download:url+'&download='+name,qr:qrData(url)});
    }
    if(data.action==='list'){
      const offset=Number.isInteger(data.offset)&&data.offset>=0&&data.offset<=10000?data.offset:0;
      const rows=await call('/object/list/'+BUCKET,'POST',{prefix:'',limit:PAGE,offset,sortBy:{column:'created_at',order:'desc'}});
      const photos=rows.filter(x=>NAME.test(x.name));
      if(!photos.length) return reply({photos:[],admin,more:rows.length===PAGE});
      const links=await call('/object/sign/'+BUCKET,'POST',{paths:photos.map(p=>p.name),expiresIn:3600});
      const byName=new Map(links.filter(x=>!x.error&&x.signedURL).map(x=>[x.path,signed(x.signedURL)]));
      return reply({admin,more:rows.length===PAGE,photos:photos.filter(p=>byName.has(p.name)).map(p=>({
          name:p.name,date:p.created_at,url:byName.get(p.name),download:byName.get(p.name)+'&download='+p.name
      }))});
    }
    if(data.action==='delete'){
      if(!admin) failure('Organizer password required.',403);
      if(typeof data.name!=='string'||!NAME.test(data.name)) failure('Invalid photo.',400);
      await call('/object/'+BUCKET,'DELETE',{prefixes:[data.name]});
      return reply({ok:true});
    }
    return reply({error:'Unknown action.'},400);
  } catch(e) {
    if(e.status) return reply({error:e.message},e.status);
    console.error('Gallery request failed:',e.name);
    return reply({error:'Gallery temporarily unavailable. Try again.'},500);
  }
}
