import {stays, featured, provinces, image, money, recommend, replaceStays} from './data.js';
import {getConfig,createSupabase} from './supabase.js';
const {useState,useEffect,useRef}=window.React;
const html=window.htm.bind(window.React.createElement);
const paths={
 home:html`<${window.React.Fragment}><path d="m3 10 9-7 9 7v10h-6v-7H9v7H3z"/></${window.React.Fragment}>`,
 bed:html`<${window.React.Fragment}><path d="M3 18v-8m18 8v-5a3 3 0 0 0-3-3H3m0 6h18M7 10V7a2 2 0 0 1 2-2h8a3 3 0 0 1 3 3v2"/></${window.React.Fragment}>`,
 sparkle:html`<${window.React.Fragment}><path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/></${window.React.Fragment}>`,
 bookmark:html`<path d="M6 4h12v17l-6-4-6 4z"/>`,
 search:html`<${window.React.Fragment}><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></${window.React.Fragment}>`,
 user:html`<${window.React.Fragment}><circle cx="12" cy="8" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/></${window.React.Fragment}>`,
 arrow:html`<${window.React.Fragment}><path d="M3 12h17m-6-6 6 6-6 6"/></${window.React.Fragment}>`,
 left:html`<path d="m15 5-7 7 7 7"/>`, right:html`<path d="m9 5 7 7-7 7"/>`,
 pin:html`<${window.React.Fragment}><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/></${window.React.Fragment}>`,
 close:html`<path d="m5 5 14 14M19 5 5 19"/>`,
 monkey:html`<${window.React.Fragment}><circle cx="12" cy="12" r="6"/><circle cx="6" cy="10" r="3"/><circle cx="18" cy="10" r="3"/><circle cx="9.5" cy="11" r=".8" fill="currentColor" stroke="none"/><circle cx="14.5" cy="11" r=".8" fill="currentColor" stroke="none"/><path d="M9.5 15c1.5 1.2 3.5 1.2 5 0"/><path d="M12 6c-1-2-3-3-5-2"/><path d="M18 15c2 1 3 3 2 5"/></${window.React.Fragment}>`,
 people:html`<${window.React.Fragment}><circle cx="9" cy="8" r="3"/><path d="M2 20c0-5 3-7 7-7s7 2 7 7m1-15a3 3 0 0 1 0 6m1 3c3 1 4 3 4 6"/></${window.React.Fragment}>`,
 compare:html`<${window.React.Fragment}><path d="M4 20h16M7 17V8m5 9V3m5 14v-6"/></${window.React.Fragment}>`,
 check:html`<path d="m4 12 5 5L20 6"/>`
};
function Icon({name,size=22,fill=false}){return html`<svg width=${size} height=${size} viewBox="0 0 24 24" fill=${fill?'currentColor':'none'} stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`}
function Logo(){return html`<svg className="logo" viewBox="0 0 64 64" role="img" aria-label="DiscoverZed safari house and elephant logo"><path d="M7 38 32 16l25 22" fill="none" stroke="#d0ad78" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 35v19h36V35L32 19z" fill="#a47a57" stroke="#d0ad78" stroke-width="2" stroke-linejoin="round"/><path d="M27 54V40h10v14" fill="#302d28"/><circle cx="32" cy="33" r="3.5" fill="#302d28"/><path d="M18 46c3-5 8-7 14-7 7 0 12 3 15 8" fill="none" stroke="#302d28" stroke-width="3" stroke-linecap="round"/><path d="M22 48c-2-7 1-13 7-15 7-2 14 2 16 9l-2 9c-1 4-5 6-9 4l-2-5h-5l-1 5h-6z" fill="#a9aaa6" stroke="#302d28" stroke-width="2" stroke-linejoin="round"/><path d="M45 42c7 1 9 6 6 11-2 3-5 4-8 2" fill="none" stroke="#a9aaa6" stroke-width="4" stroke-linecap="round"/><path d="M27 43c-4-1-7 1-8 4" fill="none" stroke="#302d28" stroke-width="2" stroke-linecap="round"/><circle cx="36" cy="38" r="1.5" fill="#302d28"/><path d="M8 57c8-4 16-4 24 0 8-4 16-4 24 0" fill="none" stroke="#625846" stroke-width="2" stroke-linecap="round"/><circle cx="51" cy="22" r="4" fill="#d0ad78"/></svg>`}
const tabs=[['discover','Discover','home'],['stays','Explore','bed'],['boots','Boots','monkey'],['saved','Saved','bookmark']];
const heroSlides=[['river','Lower Zambezi','Riverfront escapes'],['sun','Livingstone','Sunset retreats'],['luangwa','South Luangwa','Wildlife journeys']];
const route=()=>[...tabs,['admin','Admin','compare']].some(t=>t[0]===location.hash.slice(1))?location.hash.slice(1):'discover';
const fmtLocation=s=>s.place+', '+s.province;
function App(){
 const [page,setPage]=useState(route),[saved,setSaved]=useState(()=>{try{return JSON.parse(localStorage.getItem('discoverzed-saved')||'[]')}catch{return []}}),
 [modal,setModal]=useState(null),[slide,setSlide]=useState(0),[messages,setMessages]=useState([]),[compare,setCompare]=useState([]),
 [profile,setProfile]=useState(()=>localStorage.getItem('discoverzed-profile')||''),[toast,setToast]=useState('');
 const [supabase,setSupabase]=useState(null),[session,setSession]=useState(()=>{try{return JSON.parse(localStorage.getItem('discoverzed-session')||'null')}catch{return null}});
 const [isAdmin,setIsAdmin]=useState(false);
 const [,setStayVersion]=useState(0);
 useEffect(()=>{getConfig().then(config=>setSupabase(createSupabase(config)))},[]);
 useEffect(()=>{
  if(!supabase)return;
  supabase.getStays().then(rows=>{
   if(replaceStays(rows))setStayVersion(version=>version+1);
  }).catch(()=>{});
 },[supabase]);
 useEffect(()=>{if(session?.access_token)localStorage.setItem('discoverzed-session',JSON.stringify(session));else localStorage.removeItem('discoverzed-session')},[session]);
 useEffect(()=>{
  if(!supabase||!session?.access_token||!session?.user?.id){setIsAdmin(false);return}
  supabase.getProfile(session.access_token,session.user.id).then(profiles=>{
   setIsAdmin(profiles?.[0]?.role==='admin');
  }).catch(()=>setIsAdmin(false));
 },[supabase,session]);
 useEffect(()=>{
  if(location.hash==='#account')setModal({type:'account'});
 },[]);
 useEffect(()=>{
  if(!supabase)return;
  const params=new URLSearchParams(location.hash.replace(/^#/,''));
  const accessToken=params.get('access_token');
  if(!accessToken)return;
  supabase.getUser(accessToken).then(user=>{
   setSession({access_token:accessToken,refresh_token:params.get('refresh_token'),user});
   setProfile(user.email||'');
   notice('Email verified successfully');
   history.replaceState(null,'','/#account');
   setModal({type:'account'});
  }).catch(()=>notice('Email verification could not be completed'));
 },[supabase]);
 const timer=useRef(null);
 useEffect(()=>{const fn=()=>{setPage(route());setModal(location.hash==='#account'?{type:'account'}:null);window.scrollTo(0,0)};window.addEventListener('hashchange',fn);return()=>window.removeEventListener('hashchange',fn)},[]);
 useEffect(()=>{localStorage.setItem('discoverzed-saved',JSON.stringify(saved))},[saved]);
 useEffect(()=>{localStorage.setItem('discoverzed-profile',profile)},[profile]);
 function notice(t){setToast(t);clearTimeout(timer.current);timer.current=setTimeout(()=>setToast(''),2400)}
 async function refreshStays(){
  if(!supabase)return;
  try{
   const rows=await supabase.getStays();
   if(replaceStays(rows))setStayVersion(version=>version+1);
  }catch{}
 }
 function go(p){setModal(null);if(page===p){window.scrollTo({top:0,behavior:'smooth'})}else location.hash=p}
 function toggle(id){const exists=saved.includes(id);setSaved(a=>exists?a.filter(x=>x!==id):[...a,id]);notice(exists?'Removed from saved':'Added to saved')}
 function addCompare(id){if(compare.includes(id)){setCompare(a=>a.filter(x=>x!==id));notice('Removed from comparison')}else if(compare.length<3){setCompare(a=>[...a,id]);notice('Added to comparison')}else notice('Compare up to 3 stays at a time')}
 function ask(q){if(!q.trim())return;let found=recommend(q);let lower=q.toLowerCase();let text;
  if(!found.length)text='I couldn’t find a stay matching that budget. Try a higher nightly budget or another destination.';
  else if(/romantic|couple|honeymoon/.test(lower))text='Lovely choice! Here are some romantic stays to consider. When are you thinking of going, and what is your nightly budget?';
  else if(/camp|safari|wildlife/.test(lower))text='For a wilderness escape, these camps are a great place to start. Are you thinking of going on dates I can check, and how many people are coming?';
  else text='Here are a few stays that may fit your plans. Tell me your dates, preferred area, or nightly budget to narrow the options.';
  setMessages(m=>[...m,{role:'user',text:q},{role:'assistant',text,ids:found.map(s=>s.id)}]);if(page!=='boots')go('boots');else setModal(null);
 }
 const cardProps={saved,toggle,onView:s=>setModal({type:'detail',stay:s}),compare,addCompare};
 return html`<div className="app">
  <header className="site-header"><div className="header-inner">
   <button className="brand" onClick=${()=>go('discover')} aria-label="DiscoverZed home"><${Logo}/> <span>DiscoverZed</span></button>
   <nav className="desktop-nav" aria-label="Main navigation">${tabs.map(([id,label,icon])=>html`<button key=${id} className=${page===id?'nav-link active':'nav-link'} onClick=${()=>go(id)}> <${Icon} name=${icon} size=${18}/>${label}</button>`)}${isAdmin&&html`<button className=${page==='admin'?'nav-link active':'nav-link'} onClick=${()=>go('admin')}> <${Icon} name="compare" size=${18}/>Admin</button>`}</nav>
   <div className="header-actions"><button className="icon-button" aria-label="Search stays" onClick=${()=>setModal({type:'search'})}><${Icon} name="search"/></button><button className="icon-button" aria-label="Account" onClick=${()=>setModal({type:'account'})}><${Icon} name="user"/></button></div>
  </div></header>
  <main className="main-wrap">
   ${page==='discover'&&html`<div className="discover">
    <section className="hero" style=${{'--hero-image':'url('+image(heroSlides[slide][0])+')'}}>
      <div className="hero-copy"><div className="eyebrow hero-eyebrow"><span className="green-dot"></span> Discover-Zed</div>
       <h1>New adventures await.<br/>Experience something different.</h1>
       <p>Explore beautiful landscapes and experiences across Zambia.</p>
       <button className="primary hero-cta" onClick=${()=>go('stays')}>Explore Zed <${Icon} name="arrow" size=${19}/></button>
      </div>
      <div className="hero-controls"><span className="location-pill"><${Icon} name="pin" size=${16}/>${heroSlides[slide][1]}</span><span className="slide-count">0${slide+1} / 03</span>
       <button className="slide-btn" aria-label="Previous image" onClick=${()=>setSlide((slide+2)%3)}><${Icon} name="left" size=${17}/></button>
       <button className="slide-btn" aria-label="Next image" onClick=${()=>setSlide((slide+1)%3)}><${Icon} name="right" size=${17}/></button>
      </div>
    </section>
    <DiscoveryPrompt onAsk=${ask}/>
    <section className="section featured-section"><div className="section-heading"><div><div className="eyebrow">Handpicked</div><h2>Featured places</h2></div>
     <button className="text-button" onClick=${()=>go('stays')}>View all <${Icon} name="arrow" size=${18}/></button></div>
     <div className="featured-grid">${featured.map(s=>html`<${StayCard} key=${s.id} stay=${s} ...${cardProps}/>`)}</div>
    </section>
    <section className="section"><div className="section-heading"><div><div className="eyebrow">Curated destination</div><h2>Start exploring</h2></div><button className="text-button" onClick=${()=>setModal({type:'destinations'})}>Explore all <${Icon} name="arrow" size=${18}/></button></div>
      <div className="destination"><div className="destination-image" style=${{backgroundImage:'url('+image('river')+')'}}><span className="badge">Featured highlight</span></div>
       <div className="destination-copy"><div className="eyebrow">Riverfront · Wildlife · Canoe safaris</div><h3>The Lower Zambezi</h3><p>Discover the landscape, stays and experiences.</p><p className="muted">Quiet floodplains, winterthorn forests, and intimate riverside camps where elephants wander past at dusk.</p>
       <div className="button-row"><button className="light-btn" onClick=${()=>setModal({type:'destinations',region:'Lower Zambezi'})}>Explore Lower Zambezi <${Icon} name="arrow" size=${17}/></button><button className="outline" onClick=${()=>ask('Lower Zambezi river stays')}><${Icon} name="monkey" size=${17}/> Ask Boots</button></div></div>
      </div>
    </section>
    <section className="section"><div className="eyebrow muted">A little more to explore</div><button className="destination-link" onClick=${()=>setModal({type:'destinations'})}><span><strong>Destinations across Zambia</strong><small>Explore all ten provinces, parks, and regional hubs</small></span><${Icon} name="arrow"/></button></section>
   </div>`}
   ${page==='stays'&&html`<${StaysPage} cardProps=${cardProps} compare=${compare} onCompare=${()=>setModal({type:'compare'})}/>`}
   ${page==='saved'&&html`<section className="page-section"><div className="eyebrow">Your shortlist</div><h1>Saved</h1>
      ${saved.length?html`<div className="stays-grid">${stays.filter(s=>saved.includes(s.id)).map(s=>html`<${StayCard} key=${s.id} stay=${s} ...${cardProps}/>`)}</div>`:html`<div className="empty"><span className="empty-icon"><${Icon} name="bookmark" size=${28}/></span><h2>Nothing saved yet</h2><p>Tap the bookmark on any stay to keep it here.</p><button className="primary" onClick=${()=>go('stays')}>Browse stays <${Icon} name="arrow" size=${18}/></button></div>`}
   </section>`}
   ${page==='boots'&&html`<${BootsPage} messages=${messages} onAsk=${ask} onReset=${()=>setMessages([])} cardProps=${cardProps}/>`}
   ${page==='admin'&&html`<${AdminDashboard} session=${session} supabase=${supabase} isAdmin=${isAdmin} openAccount=${()=>setModal({type:'account'})} onStaysChanged=${refreshStays}/>`}
  </main>
  ${page!=='boots'&&html`<footer className="footer"><div className="footer-inner"><div><div className="brand footer-brand"><${Logo}/> DiscoverZed</div><p>Explore more with DiscoverZed — Zambia’s best discovery guide for outdoor adventures and experiences.</p></div>
   <div><div className="eyebrow muted">Explore</div><button onClick=${()=>go('stays')}>Browse Zed</button><button onClick=${()=>setModal({type:'destinations'})}>Destinations</button><button onClick=${()=>go('boots')}>Ask Boots</button></div>
   <div><div className="eyebrow muted">Account & support</div><button onClick=${()=>setModal({type:'account'})}>My account</button><button onClick=${()=>setModal({type:'info',title:'Help & contact'})}>Help & contact</button><button onClick=${()=>setModal({type:'info',title:'About DiscoverZed'})}>About DiscoverZed</button></div>
  </div></footer>`}
  <nav className="mobile-nav" aria-label="Mobile navigation">${tabs.map(([id,label,icon])=>html`<button key=${id} className=${page===id?'active':''} onClick=${()=>go(id)}><${Icon} name=${icon} size=${23}/><span>${label}</span></button>`)}</nav>
  ${modal&&html`<${Modal} onClose=${()=>setModal(null)}>
    ${modal.type==='search'&&html`<${SearchPanel} onView=${s=>setModal({type:'detail',stay:s})}/>`}
    ${modal.type==='detail'&&html`<${Detail} stay=${modal.stay} saved=${saved} toggle=${toggle} compare=${compare} addCompare=${addCompare} onAsk=${ask} session=${session} supabase=${supabase} setModal=${setModal} notice=${notice}/>`}
    ${modal.type==='compare'&&html`<${ComparePanel} ids=${compare} onRemove=${addCompare}/>`}
    ${modal.type==='account'&&html`<${Account} profile=${profile} setProfile=${setProfile} session=${session} setSession=${setSession} supabase=${supabase} close=${()=>setModal(null)} notice=${notice}/>`}
    ${modal.type==='destinations'&&html`<${Destinations} region=${modal.region} onView=${s=>setModal({type:'detail',stay:s})}/>`}
    ${modal.type==='info'&&html`<div className="modal-content"><div className="eyebrow">DiscoverZed</div><h2>${modal.title}</h2><p className="muted">${modal.title==='Help & contact'?'Browse Zed, save your favourites, or ask Boots for help planning your trip. Property details and availability should be confirmed before booking.':'DiscoverZed is a discovery guide to Zambia’s stays, landscapes and experiences.'}</p><button className="primary" onClick=${()=>ask('Help me find a stay')}>Ask Boots</button></div>`}
  </${Modal}>`}
  ${toast&&html`<div className="toast" role="status">${toast}</div>`}
 </div>`
}
function DiscoveryPrompt({onAsk}){const [q,setQ]=useState('');return html`<section className="discovery-prompt"><div className="prompt-title"><span className="spark-box"><${Icon} name="monkey" size=${24}/></span><div><div className="eyebrow">Travel companion</div><h2>Where would you like to discover?</h2></div></div>
 <div className="prompt-actions"><form className="ask-form" onSubmit=${e=>{e.preventDefault();onAsk(q.trim()||'Help me discover a stay')}}><input aria-label="Describe your ideal stay" placeholder="Describe your ideal stay..." value=${q} onChange=${e=>setQ(e.target.value)}/><button className="primary" type="submit">Ask Boots <${Icon} name="arrow" size=${18}/></button></form>
 <div className="suggestions"><span>Try:</span>${['Weekend escapes','Romantic getaways','Camping'].map(t=>html`<button key=${t} onClick=${()=>onAsk(t)}>${t}</button>`)}</div></div>
 </section>`}
function StayCard({stay:s,saved,toggle,onView,compare=[],addCompare,actions=false}){return html`<article className="stay-card">
 <div className="card-photo"><button className="photo-open" aria-label=${'View '+s.name} onClick=${()=>onView(s)}><img src=${image(s.image)} alt=${s.name+' landscape'} loading="lazy"/></button>
 <button className=${saved.includes(s.id)?'save-btn selected':'save-btn'} aria-label=${saved.includes(s.id)?'Remove '+s.name+' from saved':'Save '+s.name} onClick=${()=>toggle(s.id)}><${Icon} name="bookmark" size=${19} fill=${saved.includes(s.id)}/></button></div>
 <div className="card-body"><div className="card-location">${fmtLocation(s)}</div><button className="card-name" onClick=${()=>onView(s)}>${s.name}</button><div className="price">From <strong>${money(s.price)}</strong> / night</div>
 ${actions&&html`<div className="button-row card-actions"><button className="outline" onClick=${()=>onView(s)}>View</button><button className="outline" onClick=${()=>addCompare(s.id)}>${compare.includes(s.id)?'Added':'Compare'}</button></div>`}</div></article>`}
function StaysPage({cardProps,compare,onCompare}){
 const [f,setF]=useState({province:'',checkin:'',checkout:'',guests:'',min:'',max:'',type:''});
 const update=(k,v)=>setF(a=>({...a,[k]:v}));
 const filtered=stays.filter(s=>(!f.province||s.province===f.province)&&(!f.guests||s.guests>=+f.guests)&&(!f.min||s.price>=+f.min)&&(!f.max||s.price<=+f.max)&&(!f.type||s.type===f.type));
 const invalid=f.checkin&&f.checkout&&f.checkout<=f.checkin;
 return html`<section className="page-section"><div className="eyebrow">Discover Zambia</div><h1>Discover</h1>
 <div className="filter-panel"><label className="full">Province<select value=${f.province} onChange=${e=>update('province',e.target.value)}><option value="">All of Zambia</option>${provinces.map(p=>html`<option key=${p}>${p}</option>`)}</select></label>
 <label>Check-in<input type="date" value=${f.checkin} onChange=${e=>update('checkin',e.target.value)}/></label><label>Check-out<input type="date" min=${f.checkin||undefined} value=${f.checkout} onChange=${e=>update('checkout',e.target.value)}/></label>
 <label>Guests<select value=${f.guests} onChange=${e=>update('guests',e.target.value)}><option value="">Any</option>${[1,2,3,4,5,6].map(n=>html`<option key=${n}>${n}</option>`)}</select></label>
 <label>Price per night (K)<span className="price-inputs"><input type="number" min="0" placeholder="Min" value=${f.min} onChange=${e=>update('min',e.target.value)}/><input type="number" min="0" placeholder="Max" value=${f.max} onChange=${e=>update('max',e.target.value)}/></span></label>
 <label className="full">Type of stay<select value=${f.type} onChange=${e=>update('type',e.target.value)}><option value="">Any</option>${['Lodge','Camp','Guesthouse'].map(t=>html`<option key=${t}>${t}</option>`)}</select></label>
 </div>
 ${invalid&&html`<p className="error">Check-out must be after check-in.</p>`}
 ${(f.checkin||f.checkout)&&html`<p className="muted small">Dates are for planning. Availability needs confirmation with the property.</p>`}
 <div className="results-heading"><span>${filtered.length} ${filtered.length===1?'stay':'stays'}</span><div className="button-row"><button className="text-button" onClick=${()=>setF({province:'',checkin:'',checkout:'',guests:'',min:'',max:'',type:''})}>Clear filters</button>${compare.length>0&&html`<button className="outline" onClick=${onCompare}>Compare (${compare.length})</button>`}</div></div>
 <div className="stays-grid">${filtered.map(s=>html`<${StayCard} key=${s.id} stay=${s} ...${cardProps} actions=${true}/>`)}</div>
 ${!filtered.length&&html`<div className="empty"><h2>No stays found</h2><p>Try changing your filters to see more options.</p></div>`}</section>`
}
function BootsPage({messages,onAsk,onReset,cardProps}){
 const [q,setQ]=useState('');const end=useRef(null);
 useEffect(()=>{if(messages.length)end.current?.scrollIntoView({behavior:'smooth',block:'end'})},[messages]);
 function submit(e){e.preventDefault();if(q.trim()){onAsk(q.trim());setQ('')}}
 return html`<section className="zuba-page"><div className="zuba-top"><div><div className="eyebrow">Travel companion</div><h1><${Icon} name="monkey" size=${28}/> Boots</h1></div><button className="outline" onClick=${onReset}>New chat</button></div>
 <div className="chat-body">${!messages.length?html`<div className="chat-welcome"><span className="empty-icon"><${Icon} name="monkey" size=${30}/></span><h2>Where are we going?</h2><p>What adventure and experiences are you looking for? Let me help you find the perfect place.</p><div className="suggestions">${['Romantic getaways','Camping','Weekend escapes','Stays under K2000'].map(t=>html`<button key=${t} onClick=${()=>onAsk(t)}>${t}</button>`)}</div></div>`:messages.map((m,i)=>m.role==='user'?html`<div className="user-message" key=${i}>${m.text}</div>`:html`<div className="assistant-message" key=${i}><div className="assistant-label"><${Icon} name="monkey" size=${17}/> Boots</div><p>${m.text}</p>
 <div className="chat-cards">${m.ids.map(id=>stays.find(s=>s.id===id)).filter(Boolean).map(s=>html`<${StayCard} key=${s.id} stay=${s} ...${cardProps} actions=${true}/>`)}</div></div>`)}<div ref=${end}></div></div>
 <div className="chat-compose"><form className="ask-form" onSubmit=${submit}><input placeholder="Ask a follow-up..." aria-label="Ask Boots" value=${q} onChange=${e=>setQ(e.target.value)}/><button className="primary" disabled=${!q.trim()} aria-label="Send message"><${Icon} name="arrow" size=${20}/></button></form><small>Boots can make mistakes. Check details before booking.</small></div>
 </section>`
}
function Modal({children,onClose}){
 const box=useRef(null);
 useEffect(()=>{const previous=document.activeElement;box.current?.focus();const key=e=>{if(e.key==='Escape')onClose();if(e.key==='Tab'&&box.current){let els=[...box.current.querySelectorAll('button:not([disabled]),input,select,a[href],[tabindex="0"]')];if(!els.length)return;let first=els[0],last=els[els.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};document.addEventListener('keydown',key);let old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.removeEventListener('keydown',key);document.body.style.overflow=old;previous?.focus()}},[onClose]);
 return html`<div className="modal-backdrop" onMouseDown=${e=>{if(e.target===e.currentTarget)onClose()}}><div className="modal" role="dialog" aria-modal="true" aria-label="DiscoverZed dialog" tabIndex="-1" ref=${box}><button className="modal-close icon-button" aria-label="Close dialog" onClick=${onClose}><${Icon} name="close" size=${19}/></button>${children}</div></div>`
}
function SearchPanel({onView}){const [q,setQ]=useState('');const matches=stays.filter(s=>[s.name,s.place,s.province,s.type,...s.tags].join(' ').toLowerCase().includes(q.toLowerCase()));return html`<div className="modal-content"><div className="eyebrow">Find a place</div><h2>Search stays</h2><input className="wide-input" autoFocus placeholder="Search by name or destination" value=${q} onChange=${e=>setQ(e.target.value)}/><div className="search-results">${matches.map(s=>html`<button key=${s.id} onClick=${()=>onView(s)}><img src=${image(s.image)} alt=""/><span><strong>${s.name}</strong><small>${fmtLocation(s)}</small></span><${Icon} name="right" size=${17}/></button>`)}${!matches.length&&html`<p className="muted">No matching stays.</p>`}</div></div>`}
function Detail({stay:s,saved,toggle,compare,addCompare,onAsk,session,supabase,setModal,notice}){
 const [checkIn,setCheckIn]=useState(''),[checkOut,setCheckOut]=useState(''),[guests,setGuests]=useState('2'),[bookingError,setBookingError]=useState('');
 async function book(){
  setBookingError('');
  if(!checkIn||!checkOut||checkOut<=checkIn){setBookingError('Choose valid check-in and check-out dates.');return}
  if(!session?.access_token||!supabase){setModal({type:'account'});return}
  try{
   const nights=Math.round((new Date(checkOut)-new Date(checkIn))/86400000);
   const booking={user_id:session.user.id,stay_id:s.id,stay_name:s.name,check_in:checkIn,check_out:checkOut,guests:Number(guests),nightly_price:s.price,total_price:s.price*nights,status:'pending'};
   await supabase.createBooking(session.access_token,booking);
   notice('Booking request saved');
   setModal({type:'info',title:'Booking request received'});
  }catch(err){setBookingError(err.message)}
 }
 return html`<div className="detail"><img className="detail-photo" src=${image(s.image)} alt=${s.name}/><div className="modal-content"><div className="eyebrow">${s.type} · Zambia</div><h2>${s.name}</h2><p className="muted"><${Icon} name="pin" size=${16}/> ${fmtLocation(s)}</p><p>${s.description}</p><div className="price">From <strong>${money(s.price)}</strong> / night</div><p className="muted small"><${Icon} name="people" size=${17}/> Up to ${s.guests} guests</p>
 <div className="booking-form"><label>Check-in<input type="date" value=${checkIn} min=${new Date().toISOString().slice(0,10)} onChange=${e=>setCheckIn(e.target.value)}/></label><label>Check-out<input type="date" value=${checkOut} min=${checkIn||new Date().toISOString().slice(0,10)} onChange=${e=>setCheckOut(e.target.value)}/></label><label>Guests<select value=${guests} onChange=${e=>setGuests(e.target.value)}>${[1,2,3,4,5,6].filter(n=>n<=s.guests).map(n=>html`<option key=${n} value=${n}>${n}</option>`)}</select></label></div>
 ${bookingError&&html`<p className="error">${bookingError}</p>`}
 <div className="button-row"><button className="primary" onClick=${book}>Request booking</button><button className="outline" onClick=${()=>onAsk('Help me plan a stay at '+s.name)}>Plan with Boots <${Icon} name="arrow" size=${17}/></button><button className="outline" onClick=${()=>toggle(s.id)}>${saved.includes(s.id)?'Saved':'Save'}</button><button className="outline" onClick=${()=>addCompare(s.id)}>${compare.includes(s.id)?'Compared':'Compare'}</button></div></div></div>`
}
function ComparePanel({ids,onRemove}){return html`<div className="modal-content"><div className="eyebrow">Your shortlist</div><h2>Compare stays</h2><div className="compare-list">${ids.map(id=>stays.find(s=>s.id===id)).filter(Boolean).map(s=>html`<div key=${s.id}><strong>${s.name}</strong><span>${fmtLocation(s)}</span><span>${s.type} · Up to ${s.guests} guests</span><b>${money(s.price)} / night</b><button className="text-button" onClick=${()=>onRemove(s.id)}>Remove</button></div>`)}</div>${!ids.length&&html`<p className="muted">Add stays to compare them here.</p>`}</div>`}
function Account({profile,setProfile,session,setSession,supabase,close,notice}){
 const [mode,setMode]=useState('Sign in'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[sent,setSent]=useState(false);
 const [fullName,setFullName]=useState(''),[error,setError]=useState('');
 const [bookings,setBookings]=useState([]);
 async function resendConfirmation(){
  if(!supabase||!email.trim())return;
  setError('');
  try{await supabase.resendConfirmation(email.trim());setSent(true)}
  catch(err){setError(err.message)}
 }
 useEffect(()=>{
  if(session?.access_token&&supabase)supabase.getBookings(session.access_token).then(setBookings).catch(()=>setBookings([]));
 },[session,supabase]);
 async function submit(e){
  e.preventDefault();setError('');
  if(mode==='Reset password'){
   if(supabase){try{await supabase.recover(email);setSent(true);return}catch(err){setError(err.message);return}}
   setSent(true);return;
  }
  if(supabase){
   try{
    const result=mode==='Sign up'?await supabase.signUp(email,password,fullName):await supabase.signIn(email,password);
    if(mode==='Sign up'){
     if(result.access_token){setSession(result);setProfile(email);if(result.user)await supabase.upsertProfile(result.access_token,{id:result.user.id,email:result.user.email,full_name:fullName})}
     else{setSent(true);setError('Check your email to confirm your account.')}
    }else{
     setSession(result);setProfile(result.user?.email||email);
     if(result.user&&result.access_token){
      await supabase.upsertProfile(result.access_token,{id:result.user.id,email:result.user.email,full_name:fullName}).catch(()=>null);
      const profiles=await supabase.getProfile(result.access_token,result.user.id);
      if(profiles?.[0]?.full_name)setFullName(profiles[0].full_name);
     }
     close();
    }
   }catch(err){
    if(/sending confirmation email|mailer|smtp/i.test(err.message)){
     setError('Supabase could not send the verification email. Configure an SMTP provider in Supabase, then try again.');
    }else setError(err.message);
   }
   return;
  }
  setProfile(email);setPassword('');close();
 }
 return html`<div className="modal-content account"><div className="brand"><${Logo}/> DiscoverZed</div><h2>${profile?'Your account':mode}</h2>
 ${profile?html`<p>Signed in as <strong>${profile}</strong>.</p><div className="eyebrow" style=${{marginTop:'18px'}}>My bookings</div><div className="compare-list">${bookings.map(b=>html`<div key=${b.id}><strong>${b.stay_name}</strong><span>${b.check_in} to ${b.check_out} · ${b.guests} guests</span><b>${money(b.total_price)} · ${b.status}</b></div>`)}${!bookings.length&&html`<p className="muted small">No bookings yet.</p>`}</div><button className="outline" style=${{marginTop:'16px'}} onClick=${()=>{setSession(null);setProfile('');close()}}>Sign out</button>`:html`<form onSubmit=${submit}>${mode==='Sign up'&&html`<label>Full name<input required value=${fullName} onChange=${e=>setFullName(e.target.value)}/></label>`}<label>Email<input type="email" required value=${email} onChange=${e=>setEmail(e.target.value)}/></label>
 ${mode!=='Reset password'&&html`<label>Password<input type="password" minLength="6" required value=${password} onChange=${e=>setPassword(e.target.value)}/></label>`}
 ${mode==='Sign in'&&html`<button type="button" className="text-button" onClick=${()=>{setMode('Reset password');setSent(false)}}>Forgot password?</button>`}
 <button className="primary" type="submit">${mode}</button>
 ${error&&html`<p className="error">${error}</p>`}
 ${mode==='Sign up'&&email&&html`<button type="button" className="text-button" onClick=${resendConfirmation}>Resend verification email</button>`}
 ${sent&&html`<p className="muted small">Check your email for the next step.</p>`}</form>
 <p className="small muted">${supabase?'Secure account powered by Supabase.':'Supabase is not configured. This is a local demo account.'}</p>
 <button className="text-button" onClick=${()=>{setMode(mode==='Sign in'?'Sign up':'Sign in');setSent(false)}}>${mode==='Sign in'?'Don’t have an account? Sign up':'Back to sign in'}</button>`}
 </div>`
}
function AdminDashboard({session,supabase,isAdmin,openAccount,onStaysChanged}){
 const [bookings,setBookings]=useState([]),[profiles,setProfiles]=useState([]),[staysList,setStaysList]=useState([]);
 const [loading,setLoading]=useState(false),[error,setError]=useState('');
 const [search,setSearch]=useState(''),[status,setStatus]=useState('');
 const emptyStay={id:'',name:'',place:'',province:'Central Province',price:'',type:'Lodge',guests:'2',image_url:'',tags:'',description:'',featured:false,active:true};
 const [stayForm,setStayForm]=useState(emptyStay),[editingStay,setEditingStay]=useState(false),[uploading,setUploading]=useState(false);
 async function load(){
  if(!session?.access_token||!supabase||!isAdmin)return;
  setLoading(true);setError('');
  try{
   const [allBookings,allProfiles,allStays]=await Promise.all([
    supabase.getAllBookings(session.access_token),
    supabase.getAllProfiles(session.access_token),
    supabase.getAllStays(session.access_token)
   ]);
   setBookings(allBookings||[]);
   setProfiles(allProfiles||[]);
   setStaysList(allStays||[]);
  }catch(err){setError(err.message||'Unable to load admin data')}
  finally{setLoading(false)}
 }
 useEffect(()=>{load()},[session,supabase,isAdmin]);
 async function updateStatus(id,nextStatus){
  setError('');
  try{
   await supabase.updateBookingStatus(session.access_token,id,nextStatus);
   setBookings(items=>items.map(item=>item.id===id?{...item,status:nextStatus,updated_at:new Date().toISOString()}:item));
  }catch(err){setError(err.message||'Unable to update booking')}
 }
 function editStay(stay){
  setEditingStay(true);
  setStayForm({
   id:stay.id,name:stay.name,place:stay.place,province:stay.province,price:String(stay.price),
   type:stay.type,guests:String(stay.guests),image_url:stay.image_url||'',tags:Array.isArray(stay.tags)?stay.tags.join(', '):'',
   description:stay.description||'',featured:Boolean(stay.featured),active:stay.active!==false
  });
 }
 function resetStayForm(){
  setEditingStay(false);setStayForm(emptyStay);
 }
 async function uploadImage(event){
  const file=event.target.files?.[0];
  if(!file)return;
  setUploading(true);setError('');
  try{
   const url=await supabase.uploadStayImage(session.access_token,file);
   setStayForm(form=>({...form,image_url:url}));
  }catch(err){setError(err.message||'Unable to upload image')}
  finally{setUploading(false)}
 }
 async function saveStay(event){
  event.preventDefault();
  setError('');
  if(!stayForm.name.trim()||!stayForm.place.trim()||!stayForm.description.trim()){
   setError('Name, place and description are required.');
   return;
  }
  if(!stayForm.image_url){
   setError('Upload an image or enter an image URL.');
   return;
  }
  const id=editingStay?stayForm.id:stayForm.name.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const payload={
   id,name:stayForm.name.trim(),place:stayForm.place.trim(),province:stayForm.province,
   price:Number(stayForm.price),type:stayForm.type,guests:Number(stayForm.guests),
   image_url:stayForm.image_url,tags:stayForm.tags.split(',').map(tag=>tag.trim()).filter(Boolean),
   description:stayForm.description.trim(),featured:Boolean(stayForm.featured),active:Boolean(stayForm.active),
   updated_at:new Date().toISOString()
  };
  if(!id||!Number.isFinite(payload.price)||payload.price<0||payload.guests<1){
   setError('Enter a valid price and guest capacity.');
   return;
  }
  try{
   let saved;
   if(editingStay) saved=await supabase.updateStay(session.access_token,id,payload);
   else saved=await supabase.createStay(session.access_token,payload);
   const row=Array.isArray(saved)&&saved[0]?saved[0]:payload;
   setStaysList(items=>editingStay?items.map(item=>item.id===id?row:item):[row,...items]);
   resetStayForm();
   await onStaysChanged?.();
  }catch(err){setError(err.message||'Unable to save stay')}
 }
 async function removeStay(stay){
  if(!confirm('Delete '+stay.name+'?'))return;
  setError('');
  try{
   await supabase.deleteStay(session.access_token,stay.id);
   setStaysList(items=>items.filter(item=>item.id!==stay.id));
   await onStaysChanged?.();
  }catch(err){setError(err.message||'Unable to delete stay')}
 }
 if(!session?.access_token){
  return html`<section className="page-section admin-page"><div className="admin-heading"><div><div className="eyebrow">Administration</div><h1>Admin dashboard</h1></div></div><div className="empty"><h2>Sign in required</h2><p>Sign in with an admin account to access the dashboard.</p><button className="primary" onClick=${openAccount}>Sign in</button></div></section>`;
 }
 if(!isAdmin){
  return html`<section className="page-section admin-page"><div className="admin-heading"><div><div className="eyebrow">Administration</div><h1>Admin dashboard</h1></div></div><div className="empty"><h2>Access denied</h2><p>This account does not have the admin role.</p><button className="outline" onClick=${openAccount}>Manage account</button></div></section>`;
 }
 const pending=bookings.filter(item=>item.status==='pending').length;
 const confirmed=bookings.filter(item=>item.status==='confirmed');
 const revenue=confirmed.reduce((total,item)=>total+(Number(item.total_price)||0),0);
 const query=search.trim().toLowerCase();
 const filtered=bookings.filter(item=>
  (!status||item.status===status)&&
  (!query||[item.stay_name,item.status,item.check_in,item.check_out,item.user_id].join(' ').toLowerCase().includes(query))
 );
 return html`<section className="page-section admin-page">
  <div className="admin-heading">
   <div><div className="eyebrow">Administration</div><h1>Admin dashboard</h1></div>
   <button className="outline" onClick=${load} disabled=${loading}>${loading?'Refreshing...':'Refresh'}</button>
  </div>
  ${error&&html`<p className="error admin-error">${error}</p>`}
  ${loading&&!bookings.length&&html`<p className="muted">Loading dashboard data...</p>`}
  ${!loading&&html`<div className="admin-stats">
   <div><span>Bookings</span><strong>${bookings.length}</strong></div>
   <div><span>Pending</span><strong>${pending}</strong></div>
   <div><span>Confirmed</span><strong>${confirmed.length}</strong></div>
   <div><span>Confirmed revenue</span><strong>${money(revenue)}</strong></div>
   <div><span>Profiles</span><strong>${profiles.length}</strong></div>
    <div><span>Places</span><strong>${staysList.length}</strong></div>
  </div>
  <div className="admin-toolbar">
   <input aria-label="Search bookings" placeholder="Search bookings..." value=${search} onChange=${e=>setSearch(e.target.value)}/>
   <select aria-label="Filter booking status" value=${status} onChange=${e=>setStatus(e.target.value)}>
    <option value="">All statuses</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option>
   </select>
  </div>
  <div className="admin-section">
   <div className="section-heading"><h2>Bookings</h2><span className="muted small">${filtered.length} shown</span></div>
   <div className="booking-table"><table>
    <thead><tr><th>Stay</th><th>Guest</th><th>Dates</th><th>Total</th><th>Status</th></tr></thead>
    <tbody>${filtered.map(item=>html`<tr key=${item.id}>
     <td><strong>${item.stay_name}</strong><small>${item.stay_id}</small></td>
     <td><strong>${item.guests} guest${item.guests===1?'':'s'}</strong><small>${item.user_id}</small></td>
     <td>${item.check_in}<small>to ${item.check_out}</small></td>
     <td><strong>${money(item.total_price)}</strong></td>
     <td><select className=${'status-select status-'+item.status} aria-label=${'Status for '+item.stay_name} value=${item.status} onChange=${e=>updateStatus(item.id,e.target.value)}>
      <option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option>
     </select></td>
    </tr>`)}</tbody>
   </table></div>
   ${!filtered.length&&html`<p className="muted">No bookings match these filters.</p>`}
  </div>
  <div className="admin-section">
   <div className="section-heading"><h2>Places</h2><span className="muted small">${staysList.length} listed</span></div>
   <form className="stay-editor" onSubmit=${saveStay}>
    <label>Place name<input required value=${stayForm.name} onChange=${e=>setStayForm(form=>({...form,name:e.target.value}))}/></label>
    <label>Location<input required value=${stayForm.place} onChange=${e=>setStayForm(form=>({...form,place:e.target.value}))}/></label>
    <label>Province<select value=${stayForm.province} onChange=${e=>setStayForm(form=>({...form,province:e.target.value}))}>${provinces.map(province=>html`<option key=${province}>${province}</option>`)}</select></label>
    <label>Type<select value=${stayForm.type} onChange=${e=>setStayForm(form=>({...form,type:e.target.value}))}>${['Lodge','Camp','Guesthouse'].map(type=>html`<option key=${type}>${type}</option>`)}</select></label>
    <label>Price per night (K)<input type="number" min="0" step="1" required value=${stayForm.price} onChange=${e=>setStayForm(form=>({...form,price:e.target.value}))}/></label>
    <label>Guest capacity<input type="number" min="1" max="20" required value=${stayForm.guests} onChange=${e=>setStayForm(form=>({...form,guests:e.target.value}))}/></label>
    <label className="stay-editor-wide">Tags<input placeholder="romantic, pool, safari" value=${stayForm.tags} onChange=${e=>setStayForm(form=>({...form,tags:e.target.value}))}/></label>
    <label className="stay-editor-wide">Description<textarea required rows="3" value=${stayForm.description} onChange=${e=>setStayForm(form=>({...form,description:e.target.value}))}/></label>
    <label className="stay-editor-wide">Image<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange=${uploadImage} disabled=${uploading}/></label>
    <label className="stay-editor-wide">Or image URL<input value=${stayForm.image_url} placeholder="https://..." onChange=${e=>setStayForm(form=>({...form,image_url:e.target.value}))}/></label>
    ${stayForm.image_url&&html`<div className="stay-image-preview stay-editor-wide"><img src=${image(stayForm.image_url)} alt="Stay preview"/></div>`}
    <label className="stay-check"><input type="checkbox" checked=${stayForm.featured} onChange=${e=>setStayForm(form=>({...form,featured:e.target.checked}))}/> Featured place</label>
    <label className="stay-check"><input type="checkbox" checked=${stayForm.active} onChange=${e=>setStayForm(form=>({...form,active:e.target.checked}))}/> Visible to clients</label>
    <div className="button-row stay-editor-wide">
     <button className="primary" type="submit" disabled=${uploading}>${editingStay?'Save changes':'Add place'}</button>
     ${editingStay&&html`<button className="outline" type="button" onClick=${resetStayForm}>Cancel edit</button>`}
    </div>
   </form>
   <div className="stay-admin-list">
    ${staysList.map(stay=>html`<article className="stay-admin-card" key=${stay.id}>
     <img src=${image(stay.image_url||stay.image)} alt=${stay.name}/>
     <div><strong>${stay.name}</strong><span>${stay.place} · ${stay.province}</span><small>${money(stay.price)} / night · ${stay.guests} guests · ${stay.active===false?'Hidden':'Visible'}</small></div>
     <div className="button-row"><button className="outline" type="button" onClick=${()=>editStay(stay)}>Edit</button><button className="text-button" type="button" onClick=${()=>removeStay(stay)}>Delete</button></div>
    </article>`)}
    ${!staysList.length&&html`<p className="muted">No places have been added.</p>`}
   </div>
  </div>
  <div className="admin-section">
   <div className="section-heading"><h2>Profiles</h2><span className="muted small">${profiles.length} registered</span></div>
   <div className="profile-grid">${profiles.map(profile=>html`<div className="profile-card" key=${profile.id}><strong>${profile.full_name||'Unnamed profile'}</strong><span>${profile.email||profile.id}</span><small>${profile.role||'customer'}</small></div>`)}</div>
   ${!profiles.length&&html`<p className="muted">No profiles found.</p>`}
  </div>`}
 </section>`;
}
function Destinations({region,onView}){const list=region?stays.filter(s=>s.tags.includes('river')):stays;return html`<div className="modal-content"><div className="eyebrow">Curated destinations</div><h2>${region||'Explore Zambia'}</h2><p className="muted">Discover stays across Zambia’s landscapes and national parks.</p><div className="search-results">${list.map(s=>html`<button key=${s.id} onClick=${()=>onView(s)}><img src=${image(s.image)} alt=""/><span><strong>${s.name}</strong><small>${fmtLocation(s)}</small></span><${Icon} name="right" size=${17}/></button>`)}</div></div>`}
window.ReactDOM.createRoot(document.getElementById('root')).render(html`<${App}/>`);
