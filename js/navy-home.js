(() => {
'use strict';
const cities = [['new-delhi','New Delhi',28.6139,77.209,25],['noida','Noida',28.5355,77.391,22],['gurugram','Gurugram',28.4595,77.0266,22],['mumbai','Mumbai',19.076,72.8777,45],['pune','Pune',18.5204,73.8567,35],['chennai','Chennai',13.0827,80.2707,40],['hyderabad','Hyderabad',17.385,78.4867,40],['kolkata','Kolkata',22.5726,88.3639,35],['lucknow','Lucknow',26.8467,80.9462,30],['jamshedpur','Jamshedpur',22.8046,86.2029,25],['vadodara','Vadodara',22.3072,73.1812,25],['surat','Surat',21.1702,72.8311,30],['indore','Indore',22.7196,75.8577,30]];
const status=document.querySelector('[data-location-status]');
let locationRequest=0;
heroCity.addEventListener('change',()=>{locationRequest++;status.textContent=''});
function choose(c){state.city=c[1];sync()}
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
  if(nearest.d>nearest.c[4]){status.textContent='Your location is outside our listed city areas. Select a city manually or call to check coverage.';return;}
  // Approximate city detection, never an address or availability guarantee.
  choose(nearest.c);
  status.textContent=`Nearest city: ${nearest.c[1]}. Check the selection; our team will confirm your exact area.`;
 },err=>{button.disabled=false;if(request!==locationRequest)return;status.textContent=err.code===1?'Location permission was not allowed. Select your city manually.':err.code===3?'Location request timed out. Select your city or try again.':'Could not find your location. Please select your city manually.';},{enableHighAccuracy:false,timeout:12000,maximumAge:60000});
}));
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
    const knownCities = ['new-delhi','noida','gurugram','mumbai','pune','chennai','hyderabad','kolkata','lucknow','jamshedpur','vadodara','surat','indore'];
    const picker = {value:state.city.toLowerCase().replaceAll(' ','-')};
    const selected = knownCities.includes(picker?.value) ? picker.value : '';
    const routeCity = knownCities.find(c => file.endsWith('-' + c + '.html'));
    const service = ['furniture-assembly-repair','furniture-assembly','furniture-repair','bed-assembly','bed-repair','sofa-repair','wardrobe-installation'].find(s => file === s + '.html' || file.startsWith(s + '-')) || 'general-furniture';
    const area = anchor.closest('header') ? 'header' : anchor.closest('footer') ? 'footer' : 'page';
    try {
      window.gtag('event', 'contact_click', {
        contact_method: method,
        service_city: selected || routeCity || 'not-selected',
        service_type: state.service || service,
        contact_placement: area,
        page_path: location.pathname
      });
    } catch { /* Analytics must never interrupt calling or WhatsApp. */ }
  });
})();
