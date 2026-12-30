// Route names are exact suffixes after known service names, not partial city matches.
const tfnRouteCities = {"ahmedabad":"Ahmedabad","amritsar":"Amritsar","balotra":"Balotra","bangalore":"Bangalore","berhampur":"Berhampur","bhagalpur":"Bhagalpur","bhopal":"Bhopal","bhubaneswar":"Bhubaneswar","bokaro":"Bokaro","chennai":"Chennai","dehradun":"Dehradun","delhi":"Delhi","dhanbad":"Dhanbad","ghaziabad":"Ghaziabad","giridih":"Giridih","greater-noida":"Greater Noida","gurugram":"Gurugram","guwahati":"Guwahati","gwalior":"Gwalior","hyderabad":"Hyderabad","indore":"Indore","jalandhar":"Jalandhar","jamshedpur":"Jamshedpur","kalyan":"Kalyan","kanpur":"Kanpur","kolkata":"Kolkata","lucknow":"Lucknow","mangaluru":"Mangaluru","morena":"Morena","mumbai":"Mumbai","nagpur":"Nagpur","nellore":"Nellore","noida":"Noida","patna":"Patna","prayagraj":"Prayagraj","pune":"Pune","ranchi":"Ranchi","rangareddy":"Rangareddy","secunderabad":"Secunderabad","surat":"Surat","thane":"Thane","udaipur":"Udaipur","vadodara":"Vadodara","varanasi":"Varanasi","new-delhi":"New Delhi","delhi-ncr":"Delhi NCR","secunderabad-hyderabad":"Secunderabad / Hyderabad"};
const tfnRouteServices = ['furniture-assembly-repair','wardrobe-installation','furniture-assembly','furniture-repair','handyman-service','bed-assembly','bed-repair','sofa-assembly','sofa-repair','home-services'];
function tfnRoute(file) {
  const service=tfnRouteServices.find(s=>file.startsWith(s+'-'));
  let slug=service && file.endsWith('.html')?file.slice(service.length+1,-5):'';
  let locality='';
  // Existing locality landings use home-services-<locality>-<city>.html.
  // Match the longest known city suffix, so Delhi NCR is not reduced to Delhi or Noida.
  if(service==='home-services' && !tfnRouteCities[slug]){
    const citySlug=Object.keys(tfnRouteCities).sort((a,b)=>b.length-a.length)
      .find(c=>slug.endsWith('-'+c));
    if(citySlug){locality=slug.slice(0,-citySlug.length-1).replaceAll('-',' ');slug=citySlug;}
  }
  return {service,slug,city:tfnRouteCities[slug]||'',locality};
}
(() => {
'use strict';
const cities = [['new-delhi','New Delhi',28.6139,77.209,25],['noida','Noida',28.5355,77.391,22],['gurugram','Gurugram',28.4595,77.0266,22],['mumbai','Mumbai',19.076,72.8777,45],['pune','Pune',18.5204,73.8567,35],['chennai','Chennai',13.0827,80.2707,40],['hyderabad','Hyderabad',17.385,78.4867,40],['kolkata','Kolkata',22.5726,88.3639,35],['lucknow','Lucknow',26.8467,80.9462,30],['jamshedpur','Jamshedpur',22.8046,86.2029,25],['vadodara','Vadodara',22.3072,73.1812,25],['surat','Surat',21.1702,72.8311,30],['indore','Indore',22.7196,75.8577,30]];
const services=['furniture-assembly','furniture-repair','bed-assembly','bed-repair','sofa-repair'];
const file=location.pathname.split('/').pop() || 'index.html';
const service=services.find(s=>file.startsWith(s+'-'));
const isHub=file==='services.html' && window.TFN_HUB_CITIES && window.TFN_HUB_ROUTES;
const selectableCities=isHub?Object.entries(window.TFN_HUB_CITIES).map(([slug,name])=>{
  const legacy=cities.find(c=>c[0]===(slug==='delhi'?'new-delhi':slug));
  return legacy?[slug,name,...legacy.slice(2)]:[slug,name];
}):cities;
const route=tfnRoute(file);
const routeCity=route.city?(cities.find(c=>c[0]===route.slug)||[route.slug,route.city]):null;
const legacyCity=service && !routeCity;
let saved='';try{saved=localStorage.getItem('tfn-active-city')||'';}catch{}
const requestedCity=new URLSearchParams(location.search).get('city');
const hubAlias=slug=>isHub&&slug==='new-delhi'?'delhi':slug;
let city=routeCity || selectableCities.find(c=>c[0]===hubAlias(requestedCity)) || (!legacyCity && selectableCities.find(c=>c[0]===hubAlias(saved)));
const pickers=[...document.querySelectorAll('[data-city-picker]')];
const status=document.querySelector('[data-location-status]');
let locationRequest=0;
function apply(next,persist=true){
 city=next;
 if(persist){try{if(city)localStorage.setItem('tfn-active-city',city[0]);else localStorage.removeItem('tfn-active-city');}catch{}}
 pickers.forEach(el=>{if(city && ![...el.options].some(o=>o.value===city[0])){const option=document.createElement('option');option.value=city[0];option.textContent=city[1];el.append(option);}el.value=city?city[0]:'';});
 document.querySelectorAll('[data-active-city]').forEach(el=>el.textContent=city?city[1]:'your city');
 document.querySelectorAll('[data-city-summary]').forEach(el=>el.textContent=city?`Furniture installation and repair in ${city[1]}. Call or WhatsApp to confirm your area, availability and charges.`:'Choose a listed city or see our city service directory. Contact us to confirm availability; no online booking.');
 document.querySelectorAll('[data-slug]').forEach(a=>{
  const name=a.dataset.name||a.textContent.trim();
  if(isHub){
    delete a.dataset.hubEnquiry;
    const exact=city&&window.TFN_HUB_ROUTES[city[0]]?.[a.dataset.slug];
    if(exact){a.href=exact;a.textContent=name+' in '+city[1];}
    else if(city){
      a.dataset.hubEnquiry='1';
      a.href='https://wa.me/919407840541?text='+encodeURIComponent(`Hi The Fix Nation, I need ${a.dataset.slug.replaceAll('-',' ')} in ${city[1]}. My locality and PIN: . Please share availability and charges.`);
      a.textContent='Enquire: '+name+' in '+city[1];
    }else{a.href='#choose-city';a.textContent=name;}
  }else a.href=city?`${a.dataset.slug}-${city[0]}.html`:'#choose-city';
  a.setAttribute('aria-label',`${a.dataset.name||a.textContent.trim()}${city?' in '+city[1]:' — select city first'}`);
 });
 const description=route.service?route.service.replaceAll('-',' '):service?service.replaceAll('-',' '):'furniture installation or repair';
 document.querySelectorAll('[data-city-whatsapp],a[href*="wa.me/"]').forEach(a=>{
  let url;try{url=new URL(a.href,location.href);}catch{return;}
  if(url.hostname!=='wa.me'||url.pathname!=='/919407840541')return;
  if(isHub && a.dataset?.hubEnquiry==='1')return;
  // Explicit page-specific quote messages take precedence on a matching service route.
  if(routeCity && city?.[0]===routeCity[0] && url.searchParams.has('text') && !a.hasAttribute('data-city-whatsapp'))return;
  const locality=route.locality && city?.[0]===routeCity?.[0]?route.locality+' (please confirm PIN)':'';
  a.href='https://wa.me/919407840541?text='+encodeURIComponent(`Hi The Fix Nation, I need ${description}${city?' in '+city[1]:'. Please help me check my service city'}. My locality and PIN: ${locality}. Please share availability and charges.`);
 });
}
function choose(next){
 locationRequest++;
 if(service && next && (!routeCity || routeCity[0]!==next[0])){
  try{localStorage.setItem('tfn-active-city',next[0]);}catch{}
  location.assign(`${service}-${next[0]}.html`);return;
 }
 apply(next);
 if(status)status.textContent=city?`${city[1]} selected. Contact us to confirm your exact area.`:'Choose your city to see local services.';
}
pickers.forEach(el=>{el.id='choose-city';el.addEventListener('change',()=>choose(selectableCities.find(c=>c[0]===el.value)||(routeCity?.[0]===el.value?routeCity:undefined)));});
if(isHub)document.querySelectorAll('[data-hub-select]').forEach(a=>a.addEventListener('click',e=>{
  const target=selectableCities.find(c=>c[0]===a.dataset.hubSelect);
  if(target){choose(target);pickers[0]?.focus();}
}));
document.querySelectorAll('[data-slug]').forEach(a=>a.addEventListener('click',e=>{if(!city){e.preventDefault();pickers[0]?.focus();if(status)status.textContent='Please select your city first.';}}));
const radians=v=>v*Math.PI/180;
function distance(lat,lon,c){const a=Math.sin(radians(c[2]-lat)/2)**2+Math.cos(radians(lat))*Math.cos(radians(c[2]))*Math.sin(radians(c[3]-lon)/2)**2;return 6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));}
document.querySelectorAll('[data-locate]').forEach(button=>button.addEventListener('click',()=>{
 const request=++locationRequest;
 if(!navigator.geolocation || !window.isSecureContext){status.textContent='Location is unavailable here. Please select your city manually.';return;}
 button.disabled=true;status.textContent='Finding your nearest service city…';
 navigator.geolocation.getCurrentPosition(pos=>{
  button.disabled=false;if(request!==locationRequest)return;
  if(pos.coords.accuracy>10000){status.textContent='Location is too approximate. Please select your city manually.';return;}
  const nearest=cities.map(c=>({c,d:distance(pos.coords.latitude,pos.coords.longitude,c)})).sort((a,b)=>a.d-b.d)[0];
  if(nearest.d>nearest.c[4]){status.textContent=isHub?'Automatic location matching covers selected cities. Please choose your city manually or call.':'Your location is outside our listed city areas. Select a city manually or call to check coverage.';return;}
  // Approximate city detection, never an address or availability guarantee.
  choose(isHub?(selectableCities.find(c=>c[0]===hubAlias(nearest.c[0]))||nearest.c):nearest.c);
  status.textContent=`Nearest city: ${nearest.c[1]}. Check the selection; our team will confirm your exact area.`;
 },err=>{button.disabled=false;if(request!==locationRequest)return;status.textContent=err.code===1?'Location permission was not allowed. Select your city manually.':err.code===3?'Location request timed out. Select your city or try again.':'Could not find your location. Please select your city manually.';},{enableHighAccuracy:false,timeout:12000,maximumAge:60000});
}));
const search=document.querySelector('#search');
function filter(){let count=0;const q=(search?.value||'').trim().toLowerCase();document.querySelectorAll('.service[data-name]').forEach(a=>{a.hidden=!a.dataset.name.toLowerCase().includes(q);if(!a.hidden)count++;});const empty=document.querySelector('#empty');if(empty)empty.hidden=count>0;}
search?.addEventListener('input',filter);
document.querySelector('#searchform')?.addEventListener('submit',e=>{e.preventDefault();filter();document.querySelector('#services')?.scrollIntoView({behavior:'smooth'});});
apply(city,Boolean(routeCity));
if(city && status)status.textContent=city[1]+" selected. Contact us to confirm your exact area.";
if(legacyCity && status)status.textContent='This is a previous service-area page. Choose a listed city or call to check availability.';
})();

// Contact intent only: never represents a completed call or confirmed lead.
(() => {
  if (window.tfnContactTrackingInstalled) return;
  window.tfnContactTrackingInstalled = true;
  document.addEventListener('click', event => {
    if (event.defaultPrevented || typeof window.gtag !== 'function') return;
    const anchor = event.target?.closest?.('a[href]');
    if (!anchor) return;
    let url; try { url = new URL(anchor.href, location.href); } catch { return; }
    const method = url.protocol === 'tel:' ? 'phone' :
      url.protocol === 'https:' && ['wa.me', 'api.whatsapp.com'].includes(url.hostname) ? 'whatsapp' : '';
    if (!method) return;
    const file = location.pathname.split('/').pop() || 'index.html';
    const route=tfnRoute(file);
    const picker = document.querySelector('[data-city-picker]');
    const hub=file==='services.html'&&window.TFN_HUB_CITIES;
    const selected = (tfnRouteCities[picker?.value] || (hub&&hub[picker?.value])) ? picker.value : '';
    const routeCity=route.city?route.slug:'';
    const service=route.service||(hub&&anchor.dataset?.slug)||tfnRouteServices.find(s=>file===s+'.html')||'general-furniture';
    const area = anchor.closest('header') ? 'header' : anchor.closest('footer') ? 'footer' : 'page';
    try {
      window.gtag('event', 'contact_click', {
        contact_method: method,
        service_city: routeCity || selected || 'not-selected',
        service_type: service,
        contact_placement: area,
        page_path: location.pathname
      });
    } catch { /* Analytics must never interrupt calling or WhatsApp. */ }
  });
})();
