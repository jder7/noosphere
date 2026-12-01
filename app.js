'use strict';
/* The catalog is generated from library.json and repository-owned editions. */
const LIBRARY=window.NOOSPHERE_CATALOG;
const STARTING_BOOK='knowledge-of-reality';
const AUTO_BROWSE_ENABLED = true;
const AUTO_BROWSE_DELAY_MS = 15_000;
const LANGUAGE_NAMES={en:'English',ro:'Romanian',zh:'Chinese'};
const startingIndex=Math.max(0,LIBRARY.findIndex(book=>book.id===STARTING_BOOK));
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n2=i=>String(i+1).padStart(2,'0');
const state={scene:'archive',focus:startingIndex,book:startingIndex};
const motifs=window.NOOSPHERE_GLYPHS;
function emblem(name){return `<svg viewBox="0 0 140 140" preserveAspectRatio="xMidYMid meet" fill="none" stroke="currentColor" stroke-width=".85" aria-hidden="true"><circle cx="70" cy="70" r="60" stroke-opacity=".39"/>${motifs[name]||motifs.vesica}${['cross','seed-of-life','borromean','dharmachakra'].includes(name)?'':'<circle cx="70" cy="70" r="2.5" fill="currentColor"/>'}</svg>`}
function originalTitle(b,className,tag='div'){return b.original&&b.original!==b.title?`<${tag} class="${className}" lang="${b.lang}" dir="${b.dir}">${esc(b.original)}</${tag}>`:'';}
function crystalBook(b,readable=false){const faceTag=readable?'a':'div';return `<div class="crystal-book" style="--aura:${b.glow}"><div class="crystal-book-shell"><div class="book-top"></div><div class="spine"></div><div class="pages-edge"></div><${faceTag} class="face"${readable?` href="${esc(b.url)}" aria-label="Read ${esc(b.title)}"`:''}><span class="face-prism"></span><span class="face-top">${esc(b.author?.trim()||'Book of Wisdom')}</span><div class="face-art">${emblem(b.glyph)}</div><span class="face-rule"></span><span class="face-title">${esc(b.title)}</span>${originalTitle(b,'face-native','span')}<span class="face-bottom">${esc(b.tradition)}</span></${faceTag}></div></div>`}
function canopy(){
 const svg=$('#neuralCanopy');let paths=[],dots=[];
 // Neural tree: topological family of connected circles with a bilateral structure.
 for(let i=0;i<7;i++){
   const radius=43+i*31; paths.push(`<circle cx="500" cy="205" r="${radius}" fill="none" stroke="#a6f1df" stroke-opacity="${.42-i*.041}" stroke-width=".6"/>`);
 }
 for(let i=0;i<20;i++){
   const a=(i/20)*2*Math.PI;const x=500+268*Math.cos(a),y=205+188*Math.sin(a);
   paths.push(`<path d="M500 205 Q ${500+125*Math.cos(a+.38)} ${205+115*Math.sin(a+.38)} ${x.toFixed(1)} ${y.toFixed(1)}" stroke="${i%2?'#b1a1e7':'#93eed4'}" stroke-opacity=".28" stroke-width=".75" fill="none"/>`);
   dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2" fill="${i%3?'#9bf2df':'#cfb5f4'}" fill-opacity=".7"/>`);
 }
 for(let i=0;i<9;i++){
  let a=(i/9)*Math.PI*2,x=500+128*Math.cos(a),y=205+128*Math.sin(a);
  paths.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="61" fill="none" stroke="#a6f7e1" stroke-opacity=".36" stroke-width=".7"/>`);
 }
 paths.push('<path d="M500 8V600M370 205H630" stroke="#aeffe3" stroke-opacity=".38" stroke-width=".8"/>');
 paths.push('<path d="M500 205 C390 375 620 388 500 530 M500 205 C620 375 380 388 500 530" stroke="#aeffe3" stroke-opacity=".37" fill="none"/>');
 paths.push('<path d="M500 37L644 287H356Z M500 373L356 123H644Z" stroke="#d3cbf4" stroke-opacity=".38" stroke-width=".8" fill="none"/>');
 svg.innerHTML=`<defs><radialGradient id="ncore"><stop stop-color="#bcffe1" stop-opacity=".4"/><stop offset="1" stop-color="#90e3d2" stop-opacity="0"/></radialGradient></defs><circle cx="500" cy="205" r="160" fill="url(#ncore)"/>${paths.join('')}${dots.join('')}<circle cx="500" cy="205" r="6" fill="#f7fff1"/><circle cx="500" cy="205" r="20" fill="none" stroke="#a2f6e9" stroke-width=".8"/>`;
}
const shelf = $('#bookShelf');
const shelfTrack = $('#floatingArchive');
const shelfArtwork = $('#shelfArtwork');
const shelfStops = $('#shelfStops');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const bookCount = LIBRARY.length;
let covers = [], stops = [], glyphButtons = [];
let requestedStop = null, scrollFrame = 0, settleTimer = 0;
let autoBrowse = AUTO_BROWSE_ENABLED && !motionPreference.matches && bookCount > 1;
let autoTimer = 0;
let shelfHovered = false, shelfVisible = false;

function shelfPosition(index) {
 return stops[index].offsetLeft;
}

function bookAtStop(index) {
 return (startingIndex + index) % bookCount;
}

function middleStop(bookIndex) {
 if (bookCount === 1) return 0;
 return bookCount + (bookIndex - startingIndex + bookCount) % bookCount;
}

function shelfProgress() {
 const lastStop = stops.length - 1;
 if (!lastStop) return 0;
 const step = shelfPosition(lastStop) / lastStop;
 return Math.max(0, Math.min(lastStop, shelfTrack.scrollLeft / step));
}

function coverPose(index, focusedIndex, mobile) {
 const count = LIBRARY.length;
 let offset = index - focusedIndex;
 // Preserve how the original composition places the neighboring covers.
 if (offset > count / 2) offset -= count;
 if (offset < -count / 2) offset += count;
 const distance = Math.abs(offset);
 const side = Math.sign(offset);
 if (distance === 0) {
  return {x:mobile ? 0 : -60, y:0, depth:160, yaw:-13, roll:-2,
          scale:mobile ? 1.05 : 1.19, opacity:1, brightness:1, artScale:.9, distance};
 }
 return {
  x: side * (mobile ? 140 + (distance - 1) * 82 : 235 + (distance - 1) * 125),
  y: mobile ? -18 - distance * 19 : (distance % 2 ? -46 : 65) - distance * 9,
  depth: -distance * 92,
  yaw: side > 0 ? -29 : 34,
  roll: side * 8,
  scale: Math.max(.25, mobile ? .52 - distance * .10 : .76 - distance * .14),
  opacity: distance === 1 ? .64 : distance === 2 ? .33 : .13,
  brightness: .73,
  artScale: .72,
  distance,
 };
}

function renderShelfDepth() {
 if (!shelfTrack.clientWidth || !covers.length) return;
 const progress = shelfProgress();
 const position = motionPreference.matches ? Math.round(progress) : progress;
 const before = Math.floor(position);
 const after = Math.min(before + 1, stops.length - 1);
 const fraction = position - before;
 const mobile = innerWidth <= 720;
 covers.forEach((cover, index) => {
  const start = coverPose(index, bookAtStop(before), mobile);
  const end = coverPose(index, bookAtStop(after), mobile);
  const value = key => start[key] + (end[key] - start[key]) * fraction;
  cover.style.setProperty('--offset-x', `${value('x')}px`);
  cover.style.setProperty('--offset-y', `${value('y')}px`);
  cover.style.setProperty('--depth', `${value('depth')}px`);
  cover.style.setProperty('--rotate-y', `${value('yaw')}deg`);
  cover.style.setProperty('--rotate-z', `${value('roll')}deg`);
  cover.style.setProperty('--scale', value('scale'));
  cover.style.setProperty('--opacity', value('opacity'));
  cover.style.setProperty('--brightness', value('brightness'));
  cover.style.setProperty('--cover-art-scale', value('artScale'));
  const distance = Math.round(value('distance'));
  cover.style.setProperty('--level', distance === 0 ? 10 : 5 - distance);
 });
}

function updateShelfSelection(index) {
 const focusedCover = document.activeElement?.closest('.archive-volume');
 state.focus = index;
 covers.forEach((cover, i) => {
  const selected = i === index;
  const title = LIBRARY[i].title;
  cover.classList.toggle('is-selected', selected);
  cover.tabIndex = selected ? 0 : -1;
  cover.setAttribute('aria-label', selected ? `Open ${title}` : `Center ${title}`);
  glyphButtons[i].classList.toggle('is-current', selected);
  glyphButtons[i].setAttribute('aria-pressed', String(selected));
 });
 const book = LIBRARY[index];
 const position = n2(index);
 const count = String(LIBRARY.length).padStart(2, '0');
 $('#archiveIndex').innerHTML = `${position} <i>/ ${count}</i>`;
 $('#activeBook').style.setProperty('--aura', book.glow);
 $('#activeSignal').textContent = `✧ \u00a0 TRANSMISSION ${position} / ${count}`;
 $('#activeOriginal').innerHTML = originalTitle(book, 'active-original');
 $('#activeTitle').textContent = book.title;
 $('#activeCulture').textContent = book.source ? `${book.tradition} \u00a0 · \u00a0 ${book.source}` : book.tradition;
 $('#activeSummary').textContent = book.summary || '';
 if (focusedCover && focusedCover !== covers[index]) covers[index].focus({preventScroll:true});
}

function settleShelf() {
 clearTimeout(settleTimer);
 if (state.scene !== 'archive') return;
 const left = shelfTrack.scrollLeft;
 const stop = stops.findIndex((_, i) => Math.abs(shelfPosition(i) - left) <= 2);
 if (stop === -1) return;
 const index = bookAtStop(stop);
 const middle = middleStop(index);
 // Buffer stops show the same artwork, so returning to the middle is invisible.
 if (stop !== middle) shelfTrack.scrollTo({left:shelfPosition(middle), behavior:'instant'});
 requestedStop = null;
 renderShelfDepth();
 if (state.focus !== index) updateShelfSelection(index);
 scheduleAutoBrowse();
}

function scrollToShelfStop(stop, smooth) {
 if (state.scene !== 'archive' || !shelfTrack.clientWidth) return;
 requestedStop = Math.max(0, Math.min(stops.length - 1, stop));
 const left = shelfPosition(requestedStop);
 const alreadyCentered = Math.abs(shelfTrack.scrollLeft - left) <= 2;
 const animate = smooth && !motionPreference.matches && !alreadyCentered;
 clearTimeout(autoTimer);
 shelfTrack.scrollTo({left, behavior: animate ? 'smooth' : 'auto'});
 if (!animate) settleShelf();
}

function selectShelfBook(index, smooth = true) {
 const middle = middleStop(index);
 if (!smooth || bookCount === 1) {
  scrollToShelfStop(middle, false);
  return;
 }
 const current = shelfProgress();
 const nearest = [middle - bookCount, middle, middle + bookCount]
  .reduce((best, candidate) => Math.abs(current - candidate) < Math.abs(current - best) ? candidate : best);
 scrollToShelfStop(nearest, true);
}

function stepShelf(direction) {
 if (bookCount > 1) scrollToShelfStop((requestedStop ?? Math.round(shelfProgress())) + direction, true);
}

function scheduleAutoBrowse() {
 clearTimeout(autoTimer);
 const focus = document.activeElement;
 const keyboardOnShelf = shelf.contains(focus) && focus.matches(':focus-visible');
 const paused = shelfHovered || keyboardOnShelf || !shelfVisible || document.hidden || state.scene !== 'archive';
 if (!autoBrowse || paused || requestedStop !== null) return;
 autoTimer = setTimeout(() => stepShelf(1), AUTO_BROWSE_DELAY_MS);
}

function stopAutoBrowse() {
 if (!autoBrowse) return;
 autoBrowse = false;
 clearTimeout(autoTimer);
 $('#activeTitle').setAttribute('aria-live', 'polite');
}

function browseShelfTo(index) {
 if (index < 0 || index >= covers.length) return;
 stopAutoBrowse();
 selectShelfBook(index);
}

function initialiseArchive() {
 const stopCount = bookCount > 1 ? bookCount * 3 : 1;
 shelfTrack.style.setProperty('--shelf-intervals', stopCount - 1);
 shelfStops.innerHTML = '<div class="shelf-stop"></div>'.repeat(stopCount);
 shelfArtwork.innerHTML = LIBRARY.map(book => `<div class="archive-volume" style="--aura:${book.glow}" role="button" tabindex="-1">${crystalBook(book)}</div>`).join('');
 $('#archiveSequence').innerHTML = LIBRARY.map(book => `<button type="button" style="--aura:${book.glow}" title="${esc(book.title)}" aria-label="Center ${esc(book.title)}">${emblem(book.glyph)}</button>`).join('');
 covers = [...shelfArtwork.children];
 stops = [...shelfStops.children];
 glyphButtons = [...$('#archiveSequence').children];
 covers.forEach((cover, index) => {
  const activate = () => {
   if (state.focus === index && Math.abs(shelfTrack.scrollLeft - shelfPosition(middleStop(index))) <= 2) {
    showDetail(index);
   } else {
    browseShelfTo(index);
   }
  };
  cover.addEventListener('click', activate);
  cover.addEventListener('keydown', event => {
   if (event.key !== 'Enter' && event.key !== ' ') return;
   event.preventDefault();
   if (!event.repeat) activate();
  });
  glyphButtons[index].addEventListener('click', () => browseShelfTo(index));
 });

 shelfTrack.addEventListener('scroll', () => {
  if (state.scene !== 'archive') return;
  if (autoBrowse && requestedStop === null && Math.abs(shelfPosition(middleStop(state.focus)) - shelfTrack.scrollLeft) > 2) {
   stopAutoBrowse();
  }
  if (!scrollFrame) scrollFrame = requestAnimationFrame(() => {
   scrollFrame = 0;
   renderShelfDepth();
  });
  clearTimeout(settleTimer);
  settleTimer = setTimeout(settleShelf, 160);
 }, {passive:true});
 shelfTrack.addEventListener('scrollend', settleShelf);
 shelfTrack.addEventListener('wheel', event => {
  if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) stopAutoBrowse();
 }, {passive:true});
 shelfTrack.addEventListener('touchstart', () => {
  // Native input can interrupt a programmatic scroll.
  requestedStop = null;
 }, {passive:true});

 shelf.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  stopAutoBrowse();
  stepShelf(event.key === 'ArrowRight' ? 1 : -1);
 });
 $('#enterVolume').addEventListener('click', () => showDetail(state.focus));
 function updateShelfHover(event) {
  if (event.pointerType === 'touch') return;
  const target = event.type === 'pointerover' ? event.target : event.relatedTarget;
  const hovered = shelf.contains(target) && Boolean(target.closest('.floating-archive, .archive-active, .archive-sequence'));
  if (hovered !== shelfHovered) {
   shelfHovered = hovered;
   scheduleAutoBrowse();
  }
 }
 shelf.addEventListener('pointerover', updateShelfHover);
 shelf.addEventListener('pointerout', updateShelfHover);
 shelf.addEventListener('focusin', scheduleAutoBrowse);
 shelf.addEventListener('focusout', () => queueMicrotask(scheduleAutoBrowse));
 document.addEventListener('visibilitychange', scheduleAutoBrowse);
 motionPreference.addEventListener('change', event => {
  if (event.matches) stopAutoBrowse();
 });
 new IntersectionObserver(([entry]) => {
  shelfVisible = entry.intersectionRatio >= .5;
  scheduleAutoBrowse();
 }, {threshold:.5}).observe(shelfTrack);
 function alignShelf() {
  if (!shelfTrack.clientWidth) return;
  shelfTrack.style.setProperty('--shelf-width', `${shelfTrack.clientWidth}px`);
  selectShelfBook(requestedStop === null ? state.focus : bookAtStop(requestedStop), false);
 }
 new ResizeObserver(alignShelf).observe(shelfTrack);

 shelf.hidden = false;
 if (autoBrowse) $('#activeTitle').setAttribute('aria-live', 'off');
 updateShelfSelection(startingIndex);
 alignShelf();
}

function showScene(id) {
 state.scene = id;
 document.body.dataset.scene = id;
 $$('.scene').forEach(el => {
  const isCurrent = el.id === id;
  el.hidden = !isCurrent;
  el.classList.toggle('current', isCurrent);
 });
 scheduleAutoBrowse();
}
function exportLinks(b){return `<section class="edition-downloads" aria-label="Download editions"><h2>Downloads</h2>${b.editions.map(ed=>{const label=(LANGUAGE_NAMES[ed.language]||ed.language)+(ed.variant?` · ${ed.label}`:'');return `<div class="edition-download-row"><span>${esc(label)}</span><div>${Object.entries(ed.downloads).map(([ext,url])=>`<a href="${esc(url)}" download aria-label="Download ${esc(label)} ${ext.toUpperCase()}">${ext.toUpperCase()}</a>`).join('')}</div></div>`}).join('')}</section>`}
function showDetail(i){stopAutoBrowse();state.book=i;const b=LIBRARY[i];$('#details').style.setProperty('--aura',b.glow);$('#detailCrown').innerHTML=emblem(b.glyph);$('#detailVolume').innerHTML=crystalBook(b,true);$('#detailCaption').textContent=b.tagline||'A world of wisdom';
 const languages=b.editions.filter(ed=>!ed.variant).map(ed=>`<a href="${esc(ed.url)}" lang="en">${esc(LANGUAGE_NAMES[ed.language]||ed.language)}</a>`).join('');
 const special=b.editions.filter(ed=>ed.variant).map(ed=>`<a href="${esc(ed.url)}">${esc(ed.label)} · ${esc(ed.language.toUpperCase())}</a>`).join('');
 $('#detailText').innerHTML=`<div class="detail-eyebrow">PRESERVED FORM / VOLUME ${n2(i)}</div><h1>${esc(b.title)}</h1>${originalTitle(b,'detail-native')}<p class="detail-description">${esc(b.summary)}</p><div class="detail-facts"><span>${esc(b.author)}</span><span>${esc(b.tradition)}</span></div><a href="${esc(b.url)}" class="detail-open">READ BOOK</a>${exportLinks(b)}<div class="edition-links"><h2>Translations</h2>${languages}</div>${special?`<div class="edition-links"><h2>Special editions</h2>${special}</div>`:''}<div class="detail-toc-label">CONTENTS</div><div class="detail-toc">${b.chapters.map(ch=>`<a class="chapter-cell" href="${esc(b.url)}#${esc(ch.id)}"><span class="chapter-title">${esc(ch.title)}</span></a>`).join('')}</div>`;
 showScene('details');const hash='#book/'+b.id;if(location.hash!==hash)location.hash=hash;}
function backArchive() {
 const fromDetails = state.scene === 'details';
 showScene('archive');
 $('#archive').scrollTo({top:0, behavior:'instant'});
 if (fromDetails) {
  selectShelfBook(state.book, false);
  covers[state.book].focus({preventScroll:true});
 }
 if (location.hash) location.hash = '';
}
function restoreRoute() {
 const id = decodeURIComponent(location.hash.slice(1)).replace(/^book\//, '');
 const index = LIBRARY.findIndex(book => book.id === id);
 if (index >= 0) {
  showDetail(index);
 } else if (state.scene === 'details') {
  showScene('archive');
  selectShelfBook(state.book, false);
 }
}
$('#brandRoot').addEventListener('click',backArchive);$('#brandRoot').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();backArchive()}});
$('#detailsReturn').addEventListener('click',backArchive);
window.addEventListener('hashchange',restoreRoute);
let resizeTimeout;window.addEventListener('resize',()=>{clearTimeout(resizeTimeout);resizeTimeout=setTimeout(resizeParticles,130)},{passive:true});
document.addEventListener('keydown', event => {
 if (event.key === 'Escape' && state.scene === 'details') backArchive();
});
/* Search opens the same volume routes as browsing the archive. */
const searchForm=$('#bookSearchForm'),searchInput=$('#bookSearch'),searchResults=$('#bookSearchResults');
const searchable=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function matchingBooks(){const query=searchable(searchInput.value.trim());return query?LIBRARY.filter(b=>searchable([b.title,b.original,b.author].join(' ')).includes(query)):[];}
function updateSearch(){
 const query=searchInput.value.trim(),matches=matchingBooks();
 searchResults.hidden=!query;
 searchResults.innerHTML=matches.length?matches.map(b=>`<li><a href="#book/${esc(b.id)}" style="--aura:${b.glow}"><strong><span class="search-glyph" aria-hidden="true">${emblem(b.glyph)}</span>${esc(b.title)}</strong><span class="search-author">${esc(b.author||'Book of Wisdom')}</span></a></li>`).join(''):'<li class="search-empty">No books found.</li>';
 $('#searchStatus').textContent=query?`${matches.length} ${matches.length===1?'book':'books'} found`:'';
}
searchInput.addEventListener('input',updateSearch);
searchInput.addEventListener('focus',()=>{if(searchInput.value.trim())updateSearch();});
searchInput.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();searchInput.value='';updateSearch();}else if(e.key==='ArrowDown'){e.preventDefault();searchResults.querySelector('a')?.focus();}});
searchForm.addEventListener('submit',e=>{e.preventDefault();const first=matchingBooks()[0];if(first){searchResults.hidden=true;showDetail(LIBRARY.indexOf(first));}});
searchResults.addEventListener('click',e=>{if(e.target.closest('a'))searchResults.hidden=true;});
searchResults.addEventListener('keydown',e=>{if(e.key==='Escape'){searchResults.hidden=true;searchInput.focus();}});
document.addEventListener('click',e=>{if(!searchForm.contains(e.target))searchResults.hidden=true;});
/* A restrained dimensional particle field with no library dependency. */
const canvas=$('#particles'),ctx=canvas.getContext('2d');let W=0,H=0,DPR=1,stars=[];const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function rnd(i){const v=Math.sin(i*127.1+19.31)*43758.5453;return v-Math.floor(v)}
function resizeParticles(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);stars=Array.from({length:Math.min(155,Math.floor(W*H/4700))},(_,i)=>({x:rnd(i+23)*W,y:rnd(i+510)*H,r:.35+rnd(i+260)*1.1,o:.07+rnd(i+390)*.32,p:rnd(i+710)*6.28}));}
function animate(t){ctx.clearRect(0,0,W,H);stars.forEach(st=>{const x=st.x+Math.sin(t*.00015+st.p)*4,y=st.y+Math.cos(t*.00011+st.p)*3;ctx.beginPath();ctx.arc(x,y,st.r,0,Math.PI*2);ctx.fillStyle=`rgba(181,255,231,${st.o})`;ctx.fill()});if(!reduced)requestAnimationFrame(animate)}
canopy();initialiseArchive();restoreRoute();resizeParticles();requestAnimationFrame(animate);
