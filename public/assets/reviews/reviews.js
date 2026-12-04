(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const panel=el('rv-panel'), deck=el('rv-cards'), viewport=el('rv-window'), track=el('rv-track');
  if (!panel || !deck || !viewport || !track) return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false, hovered=false, focused=false, touching=false, fetched=false;
  let duplicate=null, cycle=0, frame=0, last=0, x=0, debounce=0;
  let manualHold=false, resumeTimer=0;
  const qualifies=n=>[4,5].includes(Number(n));
  function cleanCards(){ [...deck.children].forEach(c=>{if(!qualifies(c.dataset.rating)) c.remove();}); }
  function wrap(value){return ((value%cycle)+cycle)%cycle;}
  function allowed(){return !!cycle && visible && !motion.matches && !manualHold && !hovered && !focused && !touching && !document.hidden;}
  function tick(now){
    frame=0;
    if(!allowed()) return;
    if(last){x=wrap(x+Math.min(now-last,60)*.025);viewport.scrollLeft=x;}
    last=now;frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);frame=0;last=0;x=viewport.scrollLeft;
    viewport.dataset.running=String(allowed());
    if(allowed())frame=requestAnimationFrame(tick);
  }
  function layout(){
    const oldX=cycle?wrap(viewport.scrollLeft):viewport.scrollLeft;
    if(duplicate){duplicate.remove();duplicate=null;}
    cycle=0;cleanCards();
    if(deck.children.length>1 && deck.getBoundingClientRect().width>viewport.clientWidth+1){
      duplicate=deck.cloneNode(true);duplicate.removeAttribute('id');duplicate.setAttribute('aria-hidden','true');
      duplicate.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
      duplicate.querySelectorAll('a,button,[tabindex]').forEach(n=>n.tabIndex=-1);
      track.append(duplicate);
      cycle=duplicate.getBoundingClientRect().left-deck.getBoundingClientRect().left;
      viewport.scrollLeft=wrap(oldX);
    }else{viewport.scrollLeft=0;}
    sync();
  }
  viewport.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;sync();}});
  viewport.addEventListener('pointerleave',()=>{hovered=false;sync();});
  viewport.addEventListener('focusin',e=>{focused=e.target.matches(':focus-visible');sync();});
  viewport.addEventListener('focusout',e=>{focused=viewport.contains(e.relatedTarget) && e.relatedTarget.matches(':focus-visible');sync();});
  // Give native panning (including momentum) priority. Resume after it settles.
  function resumeSoon(){
    clearTimeout(resumeTimer);
    if(!touching)resumeTimer=setTimeout(()=>{manualHold=false;sync();},1800);
  }
  function manual(){manualHold=true;sync();resumeSoon();}
  viewport.addEventListener('touchstart',()=>{touching=true;focused=false;hovered=false;manual();},{passive:true});
  for(const type of ['touchend','touchcancel']){
    viewport.addEventListener(type,()=>{touching=false;resumeSoon();},{passive:true});
  }
  viewport.addEventListener('scroll',()=>{if(manualHold&&!touching)resumeSoon();},{passive:true});
  viewport.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey)manual();},{passive:true});
  viewport.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)&&cycle){
    e.preventDefault();manual();const first=deck.firstElementChild;const gap=parseFloat(getComputedStyle(deck).columnGap)||0;
    const step=first.getBoundingClientRect().width+gap;
    const at=Math.round(wrap(viewport.scrollLeft)/step);
    const n=deck.children.length;
    viewport.scrollLeft=(e.key==='Home'?0:e.key==='End'?n-1:(at+(e.key==='ArrowLeft'?-1:1)+n)%n)*step;
  }});
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
  let width=0;
  function resized(){const w=viewport.clientWidth;if(w!==width){width=w;clearTimeout(debounce);debounce=setTimeout(layout,0);}}
  if('ResizeObserver' in window)new ResizeObserver(resized).observe(viewport);else window.addEventListener('resize',resized);
  layout();
  function node(tag, text, cls) {
    const n=document.createElement(tag);
    if (text) n.textContent=text;
    if (cls) n.className=cls;
    return n;
  }
  function https(s) {
    if (!s) return '';
    try { const u=new URL(s); return u.protocol==='https:' ? u.href : ''; } catch { return ''; }
  }
  function link(label, url) {
    const href=https(url); if (!href) return node('span',label);
    const a=node('a',label); a.href=href; a.target='_blank'; a.rel='noopener noreferrer'; return a;
  }
  function googleCard(r) {
    const fig=node('figure',null,'rv-card'); fig.dataset.rating=String(r.rating);
    const stars=node('span','★'.repeat(r.rating)+'☆'.repeat(5-r.rating),'rv-stars');
    stars.setAttribute('role','img'); stars.setAttribute('aria-label',r.rating+' out of 5 stars');
    const quote=node('blockquote',null,'rv-google-text');
    const p=node('p',r.originalText || r.text); p.dir='auto';
    const lang = r.originalText ? r.originalTextLanguageCode : r.textLanguageCode;
    if (lang) p.lang=lang; quote.append(p);
    const by=node('figcaption'), au=r.authorAttribution;
    if (https(au.photoURI)) { const img=node('img',null,'rv-avatar'); img.src=https(au.photoURI); img.alt=''; img.width=36; img.height=36; img.loading='lazy'; img.addEventListener('error',()=>img.remove()); by.append(img); }
    by.append(link(au.displayName,au.uri));
    const links=node('div',null,'rv-review-links');
    if (r.relativePublishTimeDescription) links.append(node('span',r.relativePublishTimeDescription));
    links.append(link('Original review',r.googleMapsURI));
    if (https(r.flagContentURI)) links.append(link('Report review',r.flagContentURI));
    by.append(stars); fig.append(by,quote,links);
    return fig;
  }
  function loadSdk(key) {
    if (window.google?.maps?.importLibrary) return Promise.resolve();
    return new Promise((resolve,reject) => {
      const script=document.createElement('script');
      const url=new URL('https://maps.googleapis.com/maps/api/js');
      const cb='sushiReviewsMapsReady';
      const stop=setTimeout(()=>{ reject(new Error('Maps timeout')); },12000);
      window[cb]=()=>{clearTimeout(stop); delete window[cb]; resolve();};
      url.search=new URLSearchParams({key,v:'weekly',loading:'async',callback:cb,language:'en'}).toString();
      script.async=true; script.src=url.href;
      script.onerror=()=>{clearTimeout(stop);delete window[cb];reject(new Error('Maps unavailable'));};
      document.head.append(script);
    });
  }
  async function loadReviews() {
    const cfg=window.SUSHI_REVIEWS || {};
    if (panel.dataset.mode === 'demo' || fetched || !cfg.browserKey || !cfg.placeId || !/^https?:$/.test(location.protocol)) return;
    fetched=true;
    try {
      await loadSdk(cfg.browserKey);
      const {Place}=await google.maps.importLibrary('places');
      const place=new Place({id:cfg.placeId});
      await place.fetchFields({fields:['reviews','googleMapsLinks']});
      // Keep Google's relevance order. Never assign a rating or invent an author.
      const selected=(place.reviews||[]).filter(r=>qualifies(r.rating) &&
        (r.originalText||r.text||'').trim() && r.authorAttribution?.displayName && https(r.googleMapsURI));
      if (!selected.length) return;
      const items=selected.map(googleCard);
      el('rv-source').textContent='Google review highlights';
      el('rv-description').textContent='Selected 4- and 5-star reviews, in Google’s relevance order. Visit Google Maps to see all ratings.';
      const all=el('rv-maps');
      if (https(place.googleMapsLinks?.reviewsURI)) all.href=place.googleMapsLinks.reviewsURI;
      const credits=el('rv-credits');
      const brand=node('span','Google Maps','rv-google');brand.setAttribute('translate','no');
      credits.append(brand,link('Google review policy','https://support.google.com/contributionpolicy/answer/7400114'));
      for (const at of place.attributions||[]) if (at.provider) credits.append(link(at.provider,at.providerURI));
      credits.hidden=false;
      panel.setAttribute('aria-label','Selected Google Maps reviews');
      deck.replaceChildren(...items); viewport.scrollLeft=0; layout();
    } catch {
      // A restricted/missing key, network failure or quota error must not affect the rest of the page.
      console.info('Google reviews unavailable; showing website testimonials.');
    }
  }
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)loadReviews();sync();});
    io.observe(viewport);
  }else{visible=true;loadReviews();sync();}
})();
