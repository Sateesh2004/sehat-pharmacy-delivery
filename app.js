'use strict';
const $ = id => document.getElementById(id);
const all = pattern => [...document.querySelectorAll(pattern)];
const icon = id => '<svg class="i" aria-hidden="true"><use href="#'+id+'"/></svg>';
const choose = (en, hi) => hindi ? hi : en;
const firstTitle = document.title;
let hindi = false;
try {hindi = localStorage.getItem('sehat-demo-lang') === 'hi'} catch {}
const requestedLanguage = new URLSearchParams(location.search).get('lang');
if (['hi','en'].includes(requestedLanguage)) hindi=requestedLanguage==='hi';
const perPage = 6;
let currentPage = 1, filtered = [], suggestionIndex = -1, matches = [];
const money = value => '₹' + value;
const label = p => [choose(p.en,p.hi),p.strength].filter(Boolean).join(' ');
const pack = p => choose(p.pack,p.packHi);
const formName = index => categories[index][hindi ? 2 : 1];
const status = p => p.qty ? choose('In stock','उपलब्ध') : choose('Out of stock','उपलब्ध नहीं');
const formFilter = $('filter'), availability = $('available'), query = $('query'), stockQuery = $('stock-query');
const navLinks = all('#navigation a');
const sections = navLinks.map(link => $(link.hash.slice(1)));
const dialog = $('qr-dialog');
function words(value) {
  return value.normalize('NFKC').toLowerCase().replace(/़/gu,'').replace(/,/g,'')
   .replace(/[०-९]/g,digit=>String(digit.charCodeAt(0)-2406))
   .replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
}
const terms = new Map(inventory.map(p => [p, words([p.en,p.hi,p.brand,p.strength,p.aliases,p.maker,...categories[p.form].slice(1)].join(' '))]));
function findStock(value,form='all',avail='all') {
  const request = words(value);
  if (value.trim() && !request) return [];
  const parts = request.split(' ');
  return inventory.filter(p=>{
    if (form !== 'all' && p.form !== Number(form)) return false;
    if (avail !== 'all' && (avail === 'yes') !== Boolean(p.qty)) return false;
    const searchText=terms.get(p);
    const tokens=searchText.split(' ');
    return parts.every(part=>{
      if(parts.length>1 && /^[a-z]$/.test(part)){
        return tokens.some(token=>token === part ||
          (token.startsWith(part) && /[0-9]/.test(token[1]||'')));
      }
      if (/^[0-9]+$/.test(part)) return tokens.includes(part);
      return searchText.includes(part) || (part.length>=3 && searchText.replaceAll(' ','').includes(part));
    });
  });
}
function makeCategories(){
  const last = formFilter.value;
  formFilter.length = 1;
  $('category-list').replaceChildren();
  categories.forEach(([art], i) => {
    formFilter.add(new Option(formName(i),String(i)));
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'cat';
    button.innerHTML = '<span aria-hidden="true" class="cat-art '+art+'"></span><span>'+formName(i)+'</span>';
    button.addEventListener('click',()=>runSearch('',String(i)));
    $('category-list').appendChild(button);
  });
  formFilter.value=last;
}
function stockLine(p) {
  const thumb='<span aria-hidden="true" class="thumb '+categories[p.form][0]+'"></span>';
  const facts = [
    [choose('Brand','ब्रांड'),p.brand],
    [choose('Generic name','जेनेरिक नाम'),p.en],
    [choose('Manufacturer','निर्माता'),p.maker],
    [choose('Pack size','पैक का आकार'),pack(p)],
    [choose('Purchase per pack (PTR)','प्रति पैक खरीद (PTR)'),money(p.ptr)],
    [choose('Sale per pack (PTC)','प्रति पैक बिक्री (PTC)'),money(p.ptc)]
  ];
  return '<li><details class="medicine"><summary class="columns">'+
    '<span class="product">'+thumb+'<span class="product-text"><b>'+label(p)+'</b><span>'+p.brand+' · '+formName(p.form)+'</span></span></span>'+
    '<span class="pack">'+pack(p)+'</span>'+
    '<span class="availability '+(p.qty?'in':'out')+'"><span>'+status(p)+'</span><small>'+ p.qty +choose(' packs',' पैक')+'</small></span>'+
    '<span class="ptr"><span class="sr">'+choose('Purchase price ','खरीद मूल्य ')+'</span>'+money(p.ptr)+'</span>'+
    '<span class="ptc"><span class="mobile-price">'+choose('Selling price','बिक्री मूल्य')+' </span>'+money(p.ptc)+'</span>'+icon('down')+
    '</summary><div class="detail-content"><dl>'+facts.map(([term,value]) => '<div><dt>'+term+'</dt><dd>'+value+'</dd></div>').join('')+
    '</dl><p>'+choose('Demo entry · Stock counted 26 Dec 2026','नमूना विवरण · स्टॉक की गिनती 26 दिसम्बर 2026')+'</p></div></details></li>';
}
function render(){
  filtered=findStock(stockQuery.value,formFilter.value,availability.value);
  const n=filtered.length, pages=Math.ceil(n/perPage);
  const changed=!!stockQuery.value.trim() || formFilter.value!=='all' || availability.value!=='all';
  const start=(currentPage-1)*perPage, end=Math.min(start+perPage,n);
  $('products').innerHTML=filtered.slice(start,end).map(stockLine).join('');
  $('filter-state').hidden=!changed;
  $('filter-caption').textContent=n+choose(n===1?' result':' results',' नतीजे');
  $('no-match').hidden=!!n;
  document.querySelector('.column-head').hidden=!n;
  $('csv').disabled=!n;
  $('range').textContent=n ? choose('Showing '+(start+1)+'–'+end+' of '+n+' items',n+' में से '+(start+1)+'–'+end+' आइटम') : choose('No results','कोई नतीजा नहीं');
  $('pages').replaceChildren();
  if(pages>1){
    for (let i=1;i<=pages;i++){
      const button=document.createElement('button');
      button.type='button';
      button.textContent=i;
      button.setAttribute('aria-label',choose('Page ','पेज ')+i);
      if(i===currentPage)button.setAttribute('aria-current','page');
      button.addEventListener('click',()=>{
        currentPage=i;
        render();
        goToStock();
      });
      $('pages').appendChild(button);
    }
  }
  all('.cat').forEach((button,i)=>button.setAttribute('aria-pressed',String(formFilter.value===String(i))));
}
function goToStock(){
  if(location.hash!=='#stock')history.replaceState(null,'','#stock');
  $('stock-title').tabIndex=-1;
  $('stock-title').focus({preventScroll:true});
  $('stock').scrollIntoView({block:'start'});
}
function runSearch(value='',form='all'){
  hideSuggestions();
  query.value=stockQuery.value=value.trim();
  formFilter.value=form;
  availability.value='all';
  currentPage=1;
  render();
  goToStock();
}
function hideSuggestions(){
  suggestionIndex=-1;
  $('suggestions').hidden=true;
  query.setAttribute('aria-expanded','false');
  query.removeAttribute('aria-activedescendant');
}
function showSuggestions(){
  hideSuggestions();
  if(!words(query.value))return;
  matches=findStock(query.value).slice(0,4);
  if(!matches.length)return;
  const list=$('suggestions');
  list.replaceChildren();
  matches.forEach((p,i)=>{
    const row=document.createElement('div');
    row.id='option-'+i;
    row.setAttribute('role','option');
    row.setAttribute('aria-selected','false');
    row.className='suggestion';
    row.innerHTML='<span>'+label(p)+'</span><small>'+p.brand+'</small>';
    row.addEventListener('mousedown',e=>e.preventDefault());
    row.addEventListener('click',()=>runSearch(label(p)));
    list.appendChild(row);
  });
  list.hidden=false;
  query.setAttribute('aria-expanded','true');
}
query.addEventListener('input',showSuggestions);
query.addEventListener('focus',showSuggestions);
query.addEventListener('keydown',event=>{
  if(event.key==='Escape' && !$('suggestions').hidden){
    event.preventDefault();
    hideSuggestions();
    return;
  }
  if(!['ArrowDown','ArrowUp'].includes(event.key))return;
  if($('suggestions').hidden)showSuggestions();
  if($('suggestions').hidden)return;
  event.preventDefault();
  const len=matches.length;
  suggestionIndex=suggestionIndex<0 ? (event.key==='ArrowDown'?0:len-1)
    :(suggestionIndex+(event.key==='ArrowDown'?1:-1)+len)%len;
  all('.suggestion').forEach((row,i)=>row.setAttribute('aria-selected',String(i===suggestionIndex)));
  query.setAttribute('aria-activedescendant','option-'+suggestionIndex);
});
$('find').addEventListener('submit',e=>{
  e.preventDefault();
  const value=suggestionIndex<0?query.value:label(matches[suggestionIndex]);
  runSearch(value);
});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.finder'))hideSuggestions()});
$('find').addEventListener('focusout',e=>{
  if(e.relatedTarget && !e.relatedTarget.closest('.finder'))hideSuggestions();
});
all('[data-term]').forEach(el=>el.addEventListener('click',()=>runSearch(hindi?el.dataset.hi:el.dataset.term)));
all('[data-all]').forEach(el=>el.addEventListener('click',e=>{e.preventDefault();runSearch()}));
[formFilter,availability,stockQuery].forEach(el=>{
  el.addEventListener(el===stockQuery?'input':'change',()=>{
    currentPage=1;
    if(el===stockQuery)query.value=stockQuery.value;
    render();
  });
});
$('csv').addEventListener('click',()=>{
  if(!filtered.length)return;
  const cols=hindi ? ['नमूना स्टॉक','ब्रांड','जेनेरिक नाम','दवा','मात्रा','श्रेणी','निर्माता','पैक','पैक की संख्या','खरीद प्रति पैक (रु)','बिक्री प्रति पैक (रु)','तारीख']
    : ['Sample stock','Brand','Generic name','Display name','Strength','Category','Manufacturer','Pack size','Stock (packs)','PTR (INR per pack)','PTC (INR per pack)','Stock date'];
  const rows=filtered.map(p=>['Sehat Pharmacy - DEMO',p.brand,p.en,choose(p.en,p.hi),p.strength,formName(p.form),p.maker,pack(p),p.qty,p.ptr,p.ptc,'2026-12-26']);
  const body=[cols,...rows].map(r=>r.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(',')).join('\r\n');
  const file=new Blob(['\uFEFF'+body],{type:'text/csv;charset=utf-8;'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(file);
  link.download='Sehat-Demo-Stock-2026-12-26'+(hindi?'-hi':'')+'.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),10000);
});
function setMenu(open){
  $('menu').setAttribute('aria-expanded',String(open));
  $('menu').querySelector('use').setAttribute('href',open?'#close':'#menu-icon');
  $('navigation').classList.toggle('expanded',open);
}
$('menu').addEventListener('click',()=>setMenu($('menu').getAttribute('aria-expanded')!=='true'));
document.addEventListener('click',e=>{
  if(!e.target.closest('#menu'))setMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('navigation').classList.contains('expanded')){
    setMenu(false);
    $('menu').focus();
  }
});
document.addEventListener('focusin',e=>{if(!e.target.closest('.header'))setMenu(false)});
let activeSection=-1;
function updateNav(){
  const atEnd=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-3;
  const current=atEnd?sections.length-1:Math.max(0,sections.findLastIndex(s=>s.getBoundingClientRect().top<Math.min(230,window.innerHeight*.38)));
  if(activeSection===current)return;
  activeSection=current;
  navLinks.forEach((a,i)=>{
    if(i===current)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll',updateNav,{passive:true});
addEventListener('resize',updateNav);
all('[data-qr]').forEach(btn=>btn.addEventListener('click',()=>{
  $('copy-state').textContent='';
  dialog.showModal();
}));
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
document.querySelector('.dismiss').addEventListener('click',()=>dialog.close());
$('print').addEventListener('click',()=>window.print());
$('copy').addEventListener('click',async()=>{
  try{
    await navigator.clipboard.writeText($('public-url').href);
    $('copy-state').textContent=choose('Link copied','लिंक कॉपी हो गया');
  }catch{
    const selection=window.getSelection(),range=document.createRange();
    range.selectNodeContents($('public-url'));
    selection.removeAllRanges();
    selection.addRange(range);
    let ok=false;
    try {ok=document.execCommand('copy')} catch {}
    $('copy-state').textContent=ok?choose('Link copied','लिंक कॉपी हो गया'):choose('Copy the selected link','चुना हुआ लिंक कॉपी करें');
  }
});
// Calculate in paise so that a bill just below the threshold is charged correctly.
const rupees = paise => '₹' + (paise / 100).toLocaleString('en-IN',{
  minimumFractionDigits: paise % 100 ? 2 : 0, maximumFractionDigits:2
});
function estimateDelivery(raw) {
  const amount=raw.trim().replace(/[०-९]/g,d=>String(d.charCodeAt(0)-2406))
    .replace(/^₹\s*/,'');
  if(!/^(?:\d+|\d{1,2}(?:,\d{2})*,\d{3}|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?$/.test(amount)) return null;
  const [whole,fraction=''] = amount.replaceAll(',','').split('.');
  const subtotal = Number(whole)*100 + Number(fraction.padEnd(2,'0'));
  if (!Number.isSafeInteger(subtotal) || subtotal<=0 || subtotal>99999999999) return null;
  const fee = subtotal >= Math.round(deliveryPolicy.freeFrom*100) ? 0 : Math.round(deliveryPolicy.fee*100);
  return {subtotal, fee, total:subtotal+fee};
}
const amountInput = $('subtotal');
const feePanel = $('fee-panel');
const feeButton = $('fee-toggle');
function calculateDelivery() {
  const entered=amountInput.value.trim();
  const result=estimateDelivery(entered);
  const incorrect=!!entered && !result;
  $('erase-amount').hidden=!amountInput.value;
  amountInput.setAttribute('aria-invalid',String(incorrect));
  $('amount-error').hidden=!incorrect;
  $('amount-error').textContent=incorrect?choose('Enter a positive amount in rupees, such as 250.50.','रुपये में शून्य से अधिक राशि लिखें, जैसे 250.50।'):'';
  $('calculated-fee').textContent=result ? (result.fee?rupees(result.fee):choose('Free','मुफ़्त')) : '—';
  $('calculated-fee').classList.toggle('no-fee',!!result && !result.fee);
  $('calculated-total').textContent=result?rupees(result.total):'—';
}
function refreshDelivery() {
  const fee=rupees(Math.round(deliveryPolicy.fee*100)), threshold=rupees(Math.round(deliveryPolicy.freeFrom*100));
  $('base-charge').textContent=choose(fee+' delivery fee','डिलीवरी शुल्क '+fee);
  $('free-from').textContent=choose('Free on orders of '+threshold+' or more',threshold+' या उससे अधिक पर मुफ़्त डिलीवरी');
  $('delivery-policy').textContent=choose(
    'Delivery costs '+fee+' for orders below '+threshold+'. Orders of '+threshold+' or more qualify for free delivery. These rates are for the demo only.',
    threshold+' से कम के ऑर्डर पर '+fee+' डिलीवरी शुल्क है। '+threshold+' या उससे अधिक के ऑर्डर पर डिलीवरी मुफ़्त है। ये दरें सिर्फ़ डेमो के लिए हैं।'
  );
  $('fee-toggle-label').textContent=feePanel.hidden ? choose('Calculate total','कुल राशि देखें') : choose('Close calculator','कैलकुलेटर बंद करें');
  calculateDelivery();
}
function showCalculator(open) {
  feePanel.hidden=!open;
  feeButton.setAttribute('aria-expanded',String(open));
  refreshDelivery();
  if(open){
    amountInput.focus({preventScroll:true});
    const bounds=feePanel.getBoundingClientRect();
    if(bounds.bottom>window.innerHeight || bounds.top<0) $('delivery').scrollIntoView({block:'start'});
  }else feeButton.focus({preventScroll:true});
}
feeButton.addEventListener('click',()=>showCalculator(feePanel.hidden));
amountInput.addEventListener('input',calculateDelivery);
$('erase-amount').addEventListener('click',()=>{
  amountInput.value='';
  calculateDelivery();
  amountInput.focus();
});
feePanel.addEventListener('keydown',e=>{
  if (e.key==='Escape') showCalculator(false);
  if (e.key==='Enter' && e.target===amountInput) amountInput.blur();
});

const compact = window.matchMedia('(max-width: 940px)');
const small = window.matchMedia('(max-width: 380px)');
const longHint = query.placeholder;
function refreshHint(){
  query.placeholder = choose(small.matches ? 'Find medicine' : compact.matches ? 'Medicine or brand' : longHint,
    small.matches ? 'दवा खोजें' : query.dataset.phHi);
}
for(const size of [compact,small]) size.addEventListener('change',refreshHint);
function setLanguage(){
  document.documentElement.lang=hindi?'hi-IN':'en-IN';
  document.title=choose(firstTitle,'सेहत फ़ार्मेसी · बाँदा | दवा सूची डेमो');
  const langTitle=choose('हिन्दी','English');
  $('language').title=langTitle;
  $('language').lastElementChild.textContent=langTitle;
  $('language').lastElementChild.lang=hindi?'en':'hi';
  for(const [key,attribute] of [['hi',''],['ph-hi','placeholder'],['label-hi','aria-label'],['alt-hi','alt']]){
    all('[data-'+key+']').forEach(el=>{
      const enKey='data-en-'+(attribute||'text');
      if(!el.hasAttribute(enKey))el.setAttribute(enKey,attribute?el.getAttribute(attribute):el.textContent);
      const value=hindi?el.getAttribute('data-'+key):el.getAttribute(enKey);
      if(attribute)el.setAttribute(attribute,value);
      else el.textContent=value;
    });
  }
  refreshHint();
  refreshDelivery();
  makeCategories();
  render();
  hideSuggestions();
  updateNav();
}
$('language').addEventListener('click',()=>{
  hindi=!hindi;
  try {localStorage.setItem('sehat-demo-lang',hindi?'hi':'en')}catch{}
  if (requestedLanguage){
    const url = new URL(location.href);
    url.searchParams.set('lang',hindi?'hi':'en');
    history.replaceState(null, '', url);
  }
  setLanguage();
});
setLanguage();
