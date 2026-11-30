export function chooseLanguage({ storedLanguage, languages = [], language = '' } = {}) {
  const supported = ['ru', 'en'];
  if (supported.includes(storedLanguage)) return storedLanguage;
  for (const preference of [...languages, language]) {
    const code = String(preference).toLowerCase().split(/[-_]/)[0];
    if (supported.includes(code)) return code;
  }
  return 'en';
}

const storageKey = 'slow-shine:eu-language';

export function buildRequest(config, values) {
  return config.gc.msg.replace(/\{(to|from|contact|email)\}/g, (_, name) =>
    values[name]?.trim() || (name === 'contact' ? '-' : ''));
}

function renderContent(t, formValues = {}, selectedGroup = '0', draftVisible = false) {
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=id=>document.getElementById(id);
document.documentElement.lang=t.lang;
document.title=t.title;
document.querySelector('meta[name="description"]').content=t.lede;
$('eyebrow').textContent=t.eyebrow;$('h1').innerHTML=t.h1;$('lede').textContent=t.lede;
$('chips').innerHTML=t.items.map(i=>'<span>'+esc(i.chip||i.name)+'</span>').join('');
$('list').innerHTML=t.items.map(it=>
 '<article class="prod'+(it.img?'':' noimg')+'">'+(it.img?'<div class="pic"><img src="/img/'+it.img+'" alt="'+esc(it.alt||it.name)+'" loading="lazy"></div>':'')+
 '<div class="head"><h2>'+esc(it.name)+'</h2><span class="when">'+esc(it.when)+'</span></div>'+
 '<p class="why">'+esc(it.why)+'</p>'+
 '<dl class="rows"><dt>'+esc(t.lbl.how)+'</dt><dd>'+esc(it.how)+'</dd></dl>'+
 '<p class="science">'+esc(it.sci)+'</p>'+
 (it.options?'<div class="opts"><span class="optl">'+esc(t.lbl.choose)+'</span>'+it.options.map(o=>'<'+(o.url?'a href="'+esc(o.url)+'" target="_blank" rel="noopener"':'div')+' class="opt">'+(o.img?'<img src="/img/'+o.img+'" alt="" loading="lazy">':'<i class="noimg"></i>')+'<span><b>'+esc(o.name)+'</b><small>'+esc(o.note)+'</small></span></'+(o.url?'a':'div')+'>').join('')+'</div>':'')+
 (it.options?'':'<div class="btns">'+(it.url?'<a class="btn" href="'+esc(it.url)+'" target="_blank" rel="noopener">'+esc(it.btn||t.lbl.shop)+' →</a>':'<span class="btn soon">'+esc(it.btn||t.lbl.soon)+'</span>')+(it.set_url?'<a class="btn ghost" href="'+esc(it.set_url)+'" target="_blank" rel="noopener">'+esc(it.set_btn)+' →</a>':'')+'</div>')+'</article>').join('');
const g=t.gifts;
$('gifts').innerHTML='<h2>'+g.h2+'</h2><p>'+g.intro+'</p>'+
 (g.cards.length?'<div class="ggrid">'+g.cards.map(c=>'<div class="gcard">'+(c.img?'<img src="/img/'+c.img+'" alt="" loading="lazy">':'')+'<b>'+esc(c.name)+'</b>'+(c.price?'<span class="price">'+esc(c.price)+(c.old?'<s>'+esc(c.old)+'</s>':'')+'</span>':'')+'<p>'+esc(c.text)+'</p>'+(c.url?'<a class="btn" href="'+esc(c.url)+'" target="_blank" rel="noopener">'+esc(c.btn)+' →</a>':(c.btn?'<span class="btn soon">'+esc(c.btn)+'</span>':''))+'</div>').join('')+'</div>':'')+
 '<ul class="ideas">'+g.ideas.map(i=>'<li>'+i+'</li>').join('')+'</ul><p class="note">'+g.note+'</p>';
if(t.pairs){const q=t.pairs;$('pairs').innerHTML='<h2>'+q.h2+'</h2><p>'+q.intro+'</p><div class="ptabs">'+q.groups.map((g,k)=>'<button type="button" class="chip" data-g="'+k+'" aria-pressed="'+(k===0)+'">'+esc(g.label)+'</button>').join('')+'</div>'+q.groups.map((g,k)=>'<div class="pairs" data-gp="'+k+'"'+(k?' hidden':'')+'>'+g.cards.map(c=>'<div class="pcard2"><div class="ptop"><img src="/img/'+c.img+'" alt="" loading="lazy"><div><span class="eyebrow2">'+esc(c.name)+'</span><b>'+esc(c.sw)+'</b><p>'+c.text+'</p><a class="btn" href="'+esc(c.url)+'" target="_blank" rel="noopener">'+esc(c.btn)+' →</a></div></div><span class="plus">'+esc(q.plus)+'</span><div class="xrow">'+c.extras.map(x=>'<a class="xitem" href="'+esc(x.url)+'" target="_blank" rel="noopener"><img src="/img/'+x.img+'" alt="" loading="lazy"><span><small>'+esc(x.brand)+'</small>'+esc(x.name)+'</span></a>').join('')+'</div></div>').join('')+'</div>').join('')+'<p class="note">'+q.note+'</p>';document.querySelectorAll('.ptabs .chip').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.ptabs .chip').forEach(x=>x.setAttribute('aria-pressed',x===btn));document.querySelectorAll('[data-gp]').forEach(p=>p.hidden=p.dataset.gp!==btn.dataset.g);}));}else{$('pairs').remove();}
if(t.gc){const c=t.gc;$('giftcard').innerHTML='<h3>'+c.h3+'</h3><div class="card"><div class="brand">Slow Shine by Nataly</div><div class="mid"><span class="kicker">'+c.kicker+'</span><h1>'+c.h1+'</h1><p class="desc">'+c.desc+'</p></div><div class="foot"><span>'+c.forL+' <b id="gcTo">____</b> · '+c.fromL+' <b id="gcFrom">____</b></span><span>'+c.foot+'</span></div></div>'+
'<form class="gcform" id="gcForm" autocomplete="off"><label>'+c.f1+'<input name="to" maxlength="40" required></label><label>'+c.f2+'<input name="from" maxlength="40" required></label>'+(c.f4?'<label class="wide">'+c.f4+'<input name="email" type="email" maxlength="80" required placeholder="name@email.com"></label>':'')+'<label class="wide">'+c.f3+'<input name="contact" maxlength="80" placeholder="'+c.f3ph+'"></label><button class="btn" type="submit">'+c.btn+' →</button></form><p class="gcnote" id="gcNote">'+c.note+'</p><textarea id="gcMsg" class="gcmsg" aria-label="'+(t.lang==='ru'?'Текст заявки на сертификат':'Your gift card request')+'" readonly hidden></textarea>';
const f=$('gcForm');f.addEventListener('input',()=>{$('gcTo').textContent=f.to.value.trim()||'____';$('gcFrom').textContent=f.from.value.trim()||'____';});
f.addEventListener('submit',ev=>{
  ev.preventDefault();
  const values=Object.fromEntries(['to','from','contact','email'].map(name=>[name,(f.elements.namedItem(name)?.value||'').trim()]));
  values.contact=values.contact||'-';
  const msg=c.msg.replace(/\{(to|from|contact|email)\}/g,(_,name)=>values[name]);
  const ta=$('gcMsg');ta.value=msg;ta.hidden=false;
  $('gcNote').textContent=c.manual;
  let copy;
  try{copy=navigator.clipboard.writeText(msg);}catch(e){}
  window.open(c.dm,'_blank','noopener');
  if(copy)copy.then(()=>{if(f.isConnected)$('gcNote').textContent=c.done;},()=>{});
});
}else{$('giftcard').remove();}
const s=t.shelf;
$('shelf').innerHTML='<h2>'+s.h2+'</h2><p>'+s.intro+'</p><div class="srow">'+s.items.map(i=>'<'+(i.url?'a href="'+esc(i.url)+'" target="_blank" rel="noopener"':'div')+' class="sitem"><img src="/img/'+i.img+'" alt="" loading="lazy"><span>'+esc(i.name)+'<small>'+esc(i.note)+'</small></span></'+(i.url?'a':'div')+'>').join('')+'</div>';
['honest','care','beauty','deep','people','cta'].forEach(k=>$(k).innerHTML=t[k]);
$('bookcap').textContent=t.bookcap;$('fine').textContent=t.fine;

const form = document.getElementById('gcForm');
for (const [name, value] of Object.entries(formValues)) {
  const field = form?.elements.namedItem(name);
  if (field) field.value = value;
}
if (form) {
  document.getElementById('gcTo').textContent = form.elements.namedItem('to').value.trim() || '____';
  document.getElementById('gcFrom').textContent = form.elements.namedItem('from').value.trim() || '____';
}
if (draftVisible) {
  const draft = document.getElementById('gcMsg');
  draft.value = buildRequest(t, formValues);
  draft.hidden = false;
  document.getElementById('gcNote').textContent = t.gc.manual;
}
document.querySelectorAll('.ptabs .chip').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.g === selectedGroup)));
document.querySelectorAll('[data-gp]').forEach(group => { group.hidden = group.dataset.gp !== selectedGroup; });
document.querySelector('.language-switch').setAttribute('aria-label',t.lang === 'ru' ? 'Язык страницы' : 'Page language');
document.querySelectorAll('[data-language]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.language === t.lang)));
document.getElementById('russiaStore').textContent = t.lang === 'ru' ? 'Набор для России' : 'Russian store';
}

async function start() {
  let storedLanguage;
  try { storedLanguage = localStorage.getItem(storageKey); } catch {}
  let language = chooseLanguage({ storedLanguage, languages: navigator.languages || [], language: navigator.language });
  document.documentElement.lang = language;
  const content = {};
  async function getContent(code) {
    if (!content[code]) {
      const response = await fetch(`/eu/content.${code}.json`);
      if (!response.ok) throw new Error('Unable to load page language');
      content[code] = await response.json();
    }
    return content[code];
  }
  renderContent(await getContent(language));
  let pendingChoice = language;
  for (const button of document.querySelectorAll('[data-language]')) {
    button.addEventListener('click', async () => {
      const next = button.dataset.language;
      pendingChoice = next;
      if (next === language) {
        try { localStorage.setItem(storageKey, language); } catch {}
        return;
      }
      const config = await getContent(next);
      if (pendingChoice !== next) return;
      const form = document.getElementById('gcForm');
      const values = form ? Object.fromEntries(new FormData(form)) : {};
      const selectedGroup = document.querySelector('.ptabs .chip[aria-pressed="true"]')?.dataset.g || '0';
      const draftVisible = document.getElementById('gcMsg')?.hidden === false;
      language = next;
      renderContent(config, values, selectedGroup, draftVisible);
      try { localStorage.setItem(storageKey, language); } catch {}
    });
  }
}

if (typeof document !== 'undefined') {
  start().catch(error => {
    console.error(error);
    const heading = document.getElementById('h1');
    heading.textContent = document.documentElement.lang === 'ru' ? 'Не удалось загрузить страницу. Обновите её.' : 'Unable to load this page. Please refresh.';
  });
}
