/* Archive controller. Content lives in content/*.json; the rendering and commands are separate. */
"use strict";
const $ = (selector) => document.querySelector(selector);
const mediaKinds = ["books","films","shows","music"];
const collections = [...mediaKinds,"quotes","thoughts","memories"];
const pages = ["home","media",...collections,"about"];
const data = {books:[],films:[],shows:[],music:[],quotes:[],thoughts:[],memories:[],about:{}};
const display = {media:"Media",books:"Books",films:"Films",shows:"Shows",music:"Music",quotes:"Quotes",thoughts:"Thoughts",memories:"Memories"};
const label = {books:"BOOK",films:"FILM",shows:"SHOW",music:"MUSIC",quotes:"QUOTE",thoughts:"THOUGHT",memories:"MEMORY"};
const page = $("#page"), input = $("#command"), output = $("#output");
let history = [], historyIndex = 0, bootTimer, loaded = false, feedQuery = "";
const index = $("#archive-index");
const make = (tag, className, value) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (value != null) el.textContent = value;
  return el;
};
const add = (parent, tag, className, value) => {const el = make(tag,className,value);parent.append(el);return el;};
const safeURL = (url) => {if(typeof url !== "string" || !url.trim())return null;try {const parsed = new URL(url, location.href);return ["https:","http:"].includes(parsed.protocol) ? parsed.href : null;}catch{return null;}};
const route = () => {
  const [name,id] = location.hash.slice(1).split("/");
  return {name:pages.includes(name) ? name : "home",id};
};
function navigate(name,id) {
  const hash = "#" + name + (id ? "/" + encodeURIComponent(id) : "");
  if(location.hash === hash) render(); else location.hash = hash;
}
/* Each category reads like its own physical or digital artifact. */
function addImage(parent,url,alt,className){
  const safe=safeURL(url);
  if(!safe)return null;
  const img=add(parent,"img",className);
  img.src=safe;img.alt=alt||"";img.loading="lazy";
  img.addEventListener("error",()=>img.remove(),{once:true});
  return img;
}
function mediaCover(parent,item){
  if(item.cover)return addImage(parent,item.cover,item.title+" cover","media-cover");
  return null;
}
function bookArtifact(card,item){
  const slip=add(card,"div","book-slip");
  const body=add(slip,"div","book-body");
  mediaCover(body,item);
  const copy=add(body,"div","book-identification");
  add(copy,"h3",null,item.title);
  if(item.creator||item.author)add(copy,"p","book-author",item.creator||item.author);
  const details=add(slip,"div","book-checkout");
  if(item.status){
    const stamp=add(details,"div","book-field");
    add(stamp,"span","book-field-label","Reading status");
    add(stamp,"strong","book-stamp",item.status);
  }
  if(Object.prototype.hasOwnProperty.call(item,"rating")){
    const score=add(details,"div","book-field");
    add(score,"span","book-field-label","Rating");
    add(score,"strong","book-rating",item.rating==null?"—":item.rating+"/10");
  }
  if(!details.children.length)details.remove();
}
function filmArtifact(card,item){
  const ticket=add(card,"div","film-ticket");
  const screen=add(ticket,"div","film-body");
  mediaCover(screen,item);
  const copy=add(screen,"div","film-copy");
  add(copy,"h3",null,item.title);
  if(item.thoughts)add(copy,"p","film-review",item.thoughts);
  // The torn edge is purely visual; there is no invented ticket data.
  add(ticket,"div","ticket-edge").setAttribute("aria-hidden","true");
}
function showArtifact(card,item){
  const strip=add(card,"div","show-strip");
  const frame=add(strip,"div","show-frame");
  mediaCover(frame,item);
  const copy=add(frame,"div","show-copy");
  add(copy,"h3",null,item.title);
  if(item.status)add(copy,"span","show-status",item.status);
  if(item.thoughts)add(copy,"p","show-thoughts",item.thoughts);
}
function musicArtifact(card,item){
  const sleeve=add(card,"div","music-sleeve");
  const jacket=add(sleeve,"div","music-jacket");
  if(!mediaCover(jacket,item)){
    const record=add(jacket,"div","record-grooves");
    record.setAttribute("aria-hidden","true");
  }
  const copy=add(sleeve,"div","music-copy");
  add(copy,"h3",null,item.album||item.title);
  if(item.artist||item.creator)add(copy,"p","music-artist",item.artist||item.creator);
  if(item.title&&item.album&&item.title!==item.album)add(copy,"p","music-track-title",item.title);
  if(item.status||item.rating!=null){
    const meta=add(copy,"div","music-meta");
    if(item.status)add(meta,"span",null,item.status);
    if(item.rating!=null)add(meta,"span",null,item.rating+"/10");
  }
  if(Array.isArray(item.favoriteTracks)&&item.favoriteTracks.length){
    add(copy,"h4",null,"Favorite tracks");
    const list=add(copy,"ul","track-list");
    for(const track of item.favoriteTracks)add(list,"li",null,track);
  }
  if(item.thoughts||item.note)add(copy,"p","music-note",item.thoughts||item.note);
}
const mediaRenderers={books:bookArtifact,films:filmArtifact,shows:showArtifact,music:musicArtifact};
function memoryArtifact(card,item){
  const print=add(card,"figure","memory-print");
  const photos=Array.isArray(item.photos)?item.photos.slice():[];
  if(!photos.length&&item.image)photos.push({src:item.image,alt:item.imageAlt});
  if(photos.length){
    const strips=add(print,"div","memory-photos");
    for(const photo of photos){
      if(typeof photo==="string")addImage(strips,photo,"Memory photograph");
      else if(photo?.src)addImage(strips,photo.src,photo.alt||"Memory photograph");
    }
    if(!strips.children.length)strips.remove();
  }else if(item.tags?.includes("sample")){
    const blank=add(print,"div","memory-placeholder");
    add(blank,"span",null,"[ photo placeholder ]");
  }
  const caption=add(print,"figcaption","memory-caption");
  add(caption,"h3",null,item.title||"Memory");
  if(item.location)add(caption,"span","memory-location",item.location);
  if(item.note)add(caption,"p",null,item.note);
}
function entry(kind,item) {
  const card = make("article","entry entry-"+kind);
  card.id = "entry-" + item.id;
  const meta = add(card,"div","entry-meta");
  add(meta,"span","type",label[kind]);
  const date=add(meta,"time",null,item.date);date.dateTime=item.date;
  if(mediaRenderers[kind])mediaRenderers[kind](card,item);
  else if(kind==="memories")memoryArtifact(card,item);
  else if(kind==="quotes"){
    const fragment=add(card,"div","quote-fragment");
    const quote=add(fragment,"blockquote","quote",item.quote);
    if (item.translation) {
      add(fragment, "p", "quote-translation", item.translation);
}
    if(item.author||item.source){
      const attribution=add(fragment,"div","quote-attribution");
      if(item.author)add(attribution,"span",null,"— "+item.author);
      if(item.source)add(attribution,"cite",null,item.source);
    }
  }else{
    const transmission=add(card,"div","thought-transmission");

    if (item.title) {
      add(transmission, "h3", null, item.title);
    }
    
    if(item.body||item.summary)add(transmission,"p",null,item.body||item.summary);
  }
  // Optional supporting photos for media, quotes or notes.
  if(kind!=="memories"&&item.image){
    const figure=add(card,"figure","entry-figure");
    const image=addImage(figure,item.image,item.imageAlt||"");
    if(!image)figure.remove();
    else if(item.imageCaption)add(figure,"figcaption",null,item.imageCaption);
  }
  const tags=(item.tags||[]).filter(t=>t!=="sample");
  if(tags.length) add(card,"div","tags",tags.map(t=>"#"+t).join("  "));
  return card;
}
const allEntries=()=>collections
  .flatMap(kind=>data[kind].map(item=>({kind,item})))
  .sort((a,b)=>String(b.item.date).localeCompare(String(a.item.date)));

/* The profile is editable in content/about.json. Real photos are optional. */
function renderProfile(container,showDetails=false) {
  const name=data.about.name || "Shan";
  const picture=add(container,"div","profile-picture");
  const initials=name.trim().split(/\s+/).map(part=>part[0]).slice(0,2).join("").toUpperCase();
  const fallback=add(picture,"span","profile-initials",initials);
  if(data.about.avatar){
    const url=safeURL(data.about.avatar);
    if(url){
      const photo=add(picture,"img","profile-photo");
      photo.alt=name;photo.src=url;
      photo.addEventListener("load",()=>{fallback.hidden=true;},{once:true});
      photo.addEventListener("error",()=>photo.remove(),{once:true});
    }
  }
  // Home shows only the portrait; the about page retains the name and bio.
  if(showDetails){
    const copy=add(container,"div","profile-copy");
    add(copy,"h1",null,name);
    if(data.about.bio)add(copy,"p","profile-bio",data.about.bio);
  }
}
/* The home feed combines every published entry and sorts newest first. */
function renderHome() {
  page.append($("#home-template").content.cloneNode(true));
  if(!feedQuery)renderProfile($("#profile"));else $("#profile").hidden=true;
  const items = allEntries().filter(({item})=>!feedQuery||JSON.stringify(item).toLowerCase().includes(feedQuery.toLowerCase()));
  if(feedQuery){
    const bar=make("div","search-state");
    add(bar,"span",null,'Results for "'+feedQuery+'"');
    const clear=add(bar,"button","action","Clear");clear.onclick=()=>{feedQuery="";$("#archive-query").value="";render();};
    $("#feed").before(bar);
  }
  const feed=$("#feed");
  for (const {kind,item} of items) {
    const card=entry(kind,item);
    card.id="feed-"+kind+"-"+item.id;
    feed.append(card);
  }
  if(!items.length) add(feed,"p","empty",feedQuery?"No matching entries.":"Nothing archived yet.");
}
function renderCollection(kind,id) {
  const header=add(page,"header","collection-header "+kind+"-heading");
  add(header,"h1","page-title",display[kind]);
  if(kind==="media"){
    const links=add(header,"nav","media-index");
    links.setAttribute("aria-label","Media collections");
    for(const category of mediaKinds){
      const a=add(links,"a",null,category);
      a.href="#"+category;
    }
  }
  const toolbar=add(page,"div","toolbar");
  const statuses=kind==="books"||kind==="shows"?[...new Set(data[kind].map(i=>i.status).filter(Boolean))]:[];
  let filter;
  if(statuses.length>1){
    filter=add(toolbar,"select","filter");
    filter.setAttribute("aria-label",kind==="books"?"Filter reading status":"Filter watched status");
    for(const status of ["All statuses",...statuses]){const option=add(filter,"option",null,status);option.value=status;}
  }
  if(kind==="quotes"){const button=add(toolbar,"button","action","Random quote");button.onclick=()=>randomQuote(true);}
  const results=add(page,"div","collection-results");
  function update(){
    results.replaceChildren();
    const items=allEntries().filter(({kind:category,item})=>(kind==="media"?mediaKinds.includes(category):category===kind)&&(!filter||filter.value==="All statuses"||item.status===filter.value));
    if(!items.length)add(results,"p","empty","Nothing archived yet.");
    for(const {kind:category,item} of items)results.append(entry(category,item));
  }
  filter?.addEventListener("change",update);update();
  if(!toolbar.children.length)toolbar.hidden=true;
  if(id){
    let entryId;try{entryId=decodeURIComponent(id);}catch{return;}
    const target=document.getElementById("entry-"+entryId);
    if(target)requestAnimationFrame(()=>target.scrollIntoView({block:"nearest"}));
  }
}
function renderAbout() {
  const profile=add(page,"section","profile about-profile");renderProfile(profile,true);
  const extra=[data.about.intro,data.about.description,data.about.note].filter(Boolean);
  if(extra.length){
    const article=add(page,"article","entry about-copy");
    for(const paragraph of extra)add(article,"p",null,paragraph);
  }
}
function render() {
  const {name,id}=route();page.replaceChildren();
  page.className="view-"+name;
  $("#media-nav").classList.toggle("current",name==="media"||mediaKinds.includes(name));
  if(name==="media"||mediaKinds.includes(name))$("#media-nav").open=true;
  document.querySelectorAll("nav a").forEach(a=>{const active=a.dataset.page===name;a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
  if(!loaded){add(page,"p","muted","Loading archive…");return;}
  if(name==="home")renderHome();else if(name==="about")renderAbout();else renderCollection(name,id);
}
function line(value,cls=""){add(output,"p",cls,value);output.scrollTop=output.scrollHeight;}
function randomQuote(open=false){
  if(!data.quotes.length){line("No quotes saved yet.");return;}
  const random=data.quotes[Math.floor(Math.random()*data.quotes.length)];
  if(open){
    const section=page.querySelector(".entry");
    const existing=page.querySelector(".random-result");existing?.remove();
    const card=entry("quotes",random);card.classList.add("random-result");card.removeAttribute("id");
    const toolbar=page.querySelector(".toolbar");toolbar.after(card);card.scrollIntoView({block:"nearest"});
  } else line('“'+random.quote+'” — '+random.author,"accent");
}
/* Commands are intentionally an allowlist; this is not a real shell and never executes code. */
function execute(raw) {
  const value=raw.trim();if(!value)return;
  history.push(value);historyIndex=history.length;line("guest@archive:~$ "+value,"accent");
  const command=value.toLowerCase().replace(/\s+/g," ");
  const target=command.replace(/^(cd|open|ls|cat)\s+/,"").replace(/^~?\//,"").replace(/\/$/,"").replace(/^media\//,"");
  if(command==="help")line("help          show commands\nls            list folders\ncd <folder>   open media, books, films, shows, music, quotes, thoughts, memories, about\ncd ~          return home\nrandom quote  view a random quotation\nsearch <term> find archive entries\nclear         clear terminal\nwhoami        show visitor identity\nreboot        replay introduction");
  else if(command==="ls")line("media/   books/   films/   shows/   music/   quotes/   thoughts/   memories/   about/","accent");
  else if(command==="clear")output.replaceChildren();
  else if(command==="whoami")line("guest (read-only visitor)");
  else if(command==="random quote"||command==="quote")randomQuote();
  else if(command==="reboot"){closeIndex();boot(true);}
  else if(command==="cd ~"||command==="cd .."||command==="cd /"){feedQuery="";closeIndex();navigate("home");}
  else if(command==="cat readme.md"){closeIndex();navigate("about");}
  else if(command.startsWith("search ")){
    const term=command.slice(7);let count=0;
    for(const kind of collections) for(const item of data[kind]) if(JSON.stringify(item).toLowerCase().includes(term)){
      count++;const p=add(output,"p");const a=add(p,"a","accent",kind+"/"+(item.title||item.quote));a.href="#"+kind+"/"+encodeURIComponent(item.id);
    }
    if(!count)line("No matches.");output.scrollTop=output.scrollHeight;
  }
  else if(pages.includes(target)){feedQuery="";navigate(target);line("Opened /"+target);closeIndex();}
  else line("Unknown command. Type help to see available commands.");
}
$("#command-form").addEventListener("submit",e=>{e.preventDefault();execute(input.value);input.value="";});
input.addEventListener("keydown",e=>{
  if(e.key==="ArrowUp"){e.preventDefault();historyIndex=Math.max(0,historyIndex-1);input.value=history[historyIndex]||"";}
  if(e.key==="ArrowDown"){e.preventDefault();historyIndex=Math.min(history.length,historyIndex+1);input.value=history[historyIndex]||"";}
});
output.addEventListener("click",e=>{const command=e.target.dataset.command;if(command)execute(command);});
$("#clear").onclick=()=>output.replaceChildren();
$("#reboot").onclick=()=>{closeIndex();boot(true);};
function closeIndex(){if(index.open)index.close();}
/* A compact separate panel for the owner's external accounts. */
const socials=$("#social-panel");
function renderSocials(){
  const links=$("#social-links");links.replaceChildren();
  for(const link of data.about.links||[]){
    const url=safeURL(link.url);
    if(url){const a=add(links,"a",null,link.label);a.href=url;a.target="_blank";a.rel="noopener noreferrer";}
    // A clickable placeholder intentionally does not navigate until a URL is added.
    else if(link.placeholder){
      const button=add(links,"button","social-placeholder",link.label);
      button.type="button";
      button.setAttribute("aria-label",link.label+" (link coming later)");
    }
  }
  if(!links.children.length)add(links,"p","muted","Links coming soon.");
}
$("#open-socials").onclick=()=>{
  renderSocials();socials.showModal();document.body.classList.add("index-open");$("#open-socials").setAttribute("aria-expanded","true");
};
$("#close-socials").onclick=()=>socials.close();
socials.addEventListener("close",()=>{document.body.classList.remove("index-open");$("#open-socials").setAttribute("aria-expanded","false");});
socials.addEventListener("click",e=>{if(e.target===socials)socials.close();});
$("#open-index").onclick=()=>{if(!index.open){index.showModal();document.body.classList.add("index-open");$("#open-index").setAttribute("aria-expanded","true");}};
$("#close-index").onclick=closeIndex;
index.addEventListener("close",()=>{document.body.classList.remove("index-open");$("#open-index").setAttribute("aria-expanded","false");});
index.addEventListener("click",e=>{if(e.target===index)closeIndex();});
document.querySelectorAll(".index-nav a").forEach(a=>a.addEventListener("click",e=>{
  e.preventDefault();feedQuery="";$("#archive-query").value="";closeIndex();navigate(a.dataset.page);window.scrollTo({top:0});
}));
$(".brand-link").addEventListener("click",e=>{e.preventDefault();feedQuery="";$("#archive-query").value="";navigate("home");window.scrollTo({top:0});});
$("#archive-search").addEventListener("submit",e=>{
  e.preventDefault();feedQuery=$("#archive-query").value.trim();closeIndex();navigate("home");window.scrollTo({top:0});
});
$("#surprise").onclick=()=>{
  const entries=allEntries();
  if(!entries.length){$("#surprise").textContent="No entries yet";return;}
  const {kind,item}=entries[Math.floor(Math.random()*entries.length)];
  feedQuery="";closeIndex();navigate(kind,item.id);
};
output.addEventListener("click",e=>{if(e.target.closest("a"))closeIndex();});
window.addEventListener("hashchange",()=>{render();if(!route().id)window.scrollTo({top:0});});
function finishBoot(){clearInterval(bootTimer);$("#boot").hidden=true;try{sessionStorage.setItem("booted","1");}catch{}}
function boot(force=false){
  if(!force){try{if(sessionStorage.getItem("booted"))return;}catch{}}
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  clearInterval(bootTimer);$("#boot").hidden=false;$("#boot-lines").replaceChildren();$("#load-bar").style.width="0%";
  const messages=["[ OK ] initializing archive","[ OK ] mounting content directories","[ OK ] loading terminal interface","[ OK ] guest session ready"];
  let i=0;
  const tick=()=>{if(i>=messages.length){finishBoot();return;}add($("#boot-lines"),"p",null,messages[i]);i++;$("#load-bar").style.width=(i/messages.length*100)+"%";};
  tick();bootTimer=setInterval(tick,270);
}
$("#skip-boot").onclick=finishBoot;
boot();render();
(async()=>{
  try {
    await Promise.all(Object.keys(data).map(async key=>{
      const response=await fetch("content/"+key+".json");
      if(!response.ok)throw new Error("Could not load "+key);
      data[key]=await response.json();
    }));
    loaded=true;
    render();
  }catch(error){page.replaceChildren();add(page,"p","empty","Unable to load archive content. Reload to try again.");line(error.message);}
})();
