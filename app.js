const $=id=>document.getElementById(id);
const STORE='pokevault_v1';
let db=load(), pendingImage='';
function load(){try{return JSON.parse(localStorage.getItem(STORE))||{cards:[],watch:[],history:[]}}catch{return{cards:[],watch:[],history:[]}}}
function save(){localStorage.setItem(STORE,JSON.stringify(db));render()}
function money(n){return '£'+(Number(n)||0).toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2})}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2200)}
function total(){return db.cards.reduce((a,c)=>a+(Number(c.value)||0)*(Number(c.quantity)||1),0)}
function render(){
 const cards=db.cards, sum=total();
 $('totalValue').textContent=money(sum);$('analyticsValue').textContent=money(sum);
 $('cardCount').textContent=`${cards.length} card records · ${cards.reduce((a,c)=>a+(+c.quantity||1),0)} total copies`;
 $('rawCount').textContent=cards.filter(c=>c.type!=='Graded').length;
 $('gradedCount').textContent=cards.filter(c=>c.type==='Graded').length;
 $('watchCount').textContent=db.watch.length;
 $('costValue').textContent=money(cards.reduce((a,c)=>a+(+c.paid||0)*(+c.quantity||1),0));
 const gain=sum-cards.reduce((a,c)=>a+(+c.paid||0)*(+c.quantity||1),0);
 $('gainValue').textContent=(gain>=0?'+':'−')+money(Math.abs(gain));
 const q=$('search').value.toLowerCase(), f=$('typeFilter').value;
 const shown=cards.filter(c=>(f==='all'||(c.type||'Raw')===f)&&[c.name,c.set,c.number,c.notes].join(' ').toLowerCase().includes(q));
 $('cards').innerHTML=shown.length?shown.map(c=>`<article class="card">${c.image?`<img class="thumb" src="${c.image}" alt="">`:`<div class="placeholder">🃏</div>`}<div class="card-main"><strong>${esc(c.name)}</strong><div class="sub">${esc(c.set||'Set not entered')} ${c.number?'· '+esc(c.number):''}</div><div class="sub">${esc(c.type||'Raw')} ${c.grade?'· '+esc(c.condition||'')+' '+esc(c.grade):c.condition?'· '+esc(c.condition):''} · Qty ${c.quantity||1}</div><div class="price">${money(c.value)} each</div></div><div class="card-actions"><button class="small" onclick="editCard('${c.id}')">Edit</button><button class="small" onclick="addToWatch('${esc(c.name).replace(/'/g,"&#39;")}')">Watch</button></div></article>`).join(''):'<div class="empty">No matching cards found.</div>';
 $('watchItems').innerHTML=db.watch.length?db.watch.map(w=>`<article class="card"><div class="placeholder">☆</div><div class="card-main"><strong>${esc(w.name)}</strong><div class="sub">${esc(w.note||'')}</div><div class="price">Target: ${w.target?money(w.target):'Not set'}</div></div><button class="small" onclick="removeWatch('${w.id}')">Remove</button></article>`).join(''):'<div class="empty">No cards on your watchlist yet.</div>';
 const vals=db.history.slice(-12);$('history').innerHTML=vals.length?vals.map(v=>`<div class="bar" title="${esc(v.date)}: ${money(v.value)}" style="height:${Math.max(5,Math.min(100,(v.value/(Math.max(...vals.map(x=>x.value),1)))*100))}%"></div>`).join(''):'<span class="hint">History starts as you save changes.</span>';
}
function openCard(c){$('cardForm').reset();$('cardId').value=c?.id||'';$('dialogTitle').textContent=c?'Edit card':'Add card';$('deleteBtn').hidden=!c;
 for(const [field,id] of [['name','name'],['set','set'],['number','number'],['type','conditionType'],['condition','condition'],['grade','grade'],['quantity','quantity'],['paid','paid'],['value','value'],['notes','notes']])$(id).value=c?.[field]??(id==='quantity'?1:id==='type'?'Raw':id==='paid'||id==='value'?0:'');
 pendingImage=c?.image||'';$('cardDialog').showModal()}
function editCard(id){openCard(db.cards.find(c=>c.id===id))}
function addToWatch(name){$('watchName').value=name;$('watchTarget').value='';$('watchNote').value='';$('watchDialog').showModal()}
function removeWatch(id){db.watch=db.watch.filter(w=>w.id!==id);save()}
$('addBtn').onclick=()=>openCard();$('closeDialog').onclick=()=>$('cardDialog').close();
$('cardForm').onsubmit=e=>{e.preventDefault();const id=$('cardId').value||crypto.randomUUID();const c={id,name:$('name').value.trim(),set:$('set').value,number:$('number').value,type:$('conditionType').value,condition:$('condition').value,grade:$('grade').value,quantity:+$('quantity').value||1,paid:+$('paid').value||0,value:+$('value').value||0,notes:$('notes').value,image:pendingImage};const i=db.cards.findIndex(x=>x.id===id);if(i<0)db.cards.push(c);else db.cards[i]=c;db.history.push({date:new Date().toISOString().slice(0,10),value:total()});save();$('cardDialog').close();toast('Card saved')};
$('deleteBtn').onclick=()=>{const id=$('cardId').value;db.cards=db.cards.filter(c=>c.id!==id);save();$('cardDialog').close();toast('Card deleted')};
$('image').onchange=async e=>{const f=e.target.files[0];if(f)pendingImage=await compressImage(f)};
function compressImage(file){return new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{const scale=Math.min(1,900/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=img.width*scale;canvas.height=img.height*scale;canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(url);resolve(canvas.toDataURL('image/jpeg',.75))};img.onerror=reject;img.src=url})}
$('watchAddBtn').onclick=()=>{$('watchForm').reset();$('watchDialog').showModal()};$('closeWatch').onclick=()=>$('watchDialog').close();
$('watchForm').onsubmit=e=>{e.preventDefault();db.watch.push({id:crypto.randomUUID(),name:$('watchName').value,target:+$('watchTarget').value||0,note:$('watchNote').value});save();$('watchDialog').close();toast('Added to watchlist')};
$('search').oninput=render;$('typeFilter').onchange=render;
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab,.panel').forEach(x=>x.classList.remove('active'));b.classList.add('active');$(b.dataset.tab).classList.add('active')});
$('cameraFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('cameraPreview').src=await compressImage(f);$('cameraPreview').hidden=false;toast('Photo ready — add it to a card using Add card')};
function download(name,data,type){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
$('exportBtn').onclick=()=>download('pokevault-backup.json',JSON.stringify(db,null,2),'application/json');
$('csvBtn').onclick=()=>{const cols=['name','set','number','type','condition','grade','quantity','paid','value','notes'];const rows=[cols.join(','),...db.cards.map(c=>cols.map(k=>'"'+String(c[k]??'').replace(/"/g,'""')+'"').join(','))];download('pokevault-cards.csv',rows.join('\n'),'text/csv')};
$('importFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const t=await f.text();let cards;if(f.name.toLowerCase().endsWith('.json')){const obj=JSON.parse(t);cards=Array.isArray(obj)?obj:obj.cards;if(!Array.isArray(cards))throw Error('JSON must contain a cards array')}else cards=parseCSV(t);const clean=cards.map(c=>({id:c.id||crypto.randomUUID(),name:c.name||c.card||c.title||'Unknown card',set:c.set||c.set_name||'',number:c.number||c.card_number||'',type:/graded/i.test(c.type||c.condition_type||'')?'Graded':'Raw',condition:c.condition||'',grade:c.grade||'',quantity:+c.quantity||1,paid:+(c.paid??c.cost)||0,value:+(c.value??c.price??c.market_value)||0,notes:c.notes||'',image:c.image||''}));db.cards.push(...clean);save();toast(`Imported ${clean.length} cards`)}catch(err){toast('Import failed: '+err.message)}e.target.value=''};
function parseCSV(s){const lines=s.replace(/\r/g,'').split('\n').filter(Boolean),parse=line=>{let out=[],v='',q=false;for(let i=0;i<line.length;i++){let ch=line[i];if(ch==='"'&&line[i+1]==='"'&&q){v+='"';i++}else if(ch==='"')q=!q;else if(ch===','&&!q){out.push(v);v=''}else v+=ch}out.push(v);return out};const h=parse(lines.shift()).map(x=>x.trim().toLowerCase());return lines.map(line=>Object.fromEntries(parse(line).map((v,i)=>[h[i],v])))}
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
let installPrompt;$('installBtn').hidden=true;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('installBtn').hidden=false});$('installBtn').onclick=async()=>{if(installPrompt){installPrompt.prompt();installPrompt=null}};
render();