(() => {
  'use strict';
  const KEY='griden-pedido-v1', CATALOG=window.GRIDEN_ORDER_PRODUCTS||{};
  const get=id=>document.getElementById(id), money=n=>new Intl.NumberFormat('es-BO',{style:'currency',currency:'BOB',maximumFractionDigits:0,minimumFractionDigits:0}).format(n).replace('BOB','Bs');
  const productUrl=id=>'/producto-'+id+'.html', whatsapp=text=>'https://wa.me/59169969051?text='+encodeURIComponent(text);
  function valid(row){return row&&typeof row.id==='string'&&Number.isInteger(row.qty)&&row.qty>0&&row.qty<=99&&typeof row.color==='string'}
  let rows=[];
  try{const saved=JSON.parse(localStorage.getItem(KEY)||'[]');rows=Array.isArray(saved)?saved.filter(valid):[]}catch{}
  function persist(){try{localStorage.setItem(KEY,JSON.stringify(rows))}catch{}refreshCount()}
  function refreshCount(){document.querySelectorAll('[data-order-count]').forEach(el=>el.textContent=rows.reduce((n,r)=>n+r.qty,0))}
  refreshCount();window.addEventListener('storage',e=>{if(e.key===KEY){try{let saved=JSON.parse(e.newValue||'[]');rows=Array.isArray(saved)?saved.filter(valid):[]}catch{rows=[]}refreshCount();if(get('order-lines'))renderCart()}});
  function el(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n}
  function button(text,cb,cls){const b=el('button',text,cls);b.type='button';b.addEventListener('click',cb);return b}
  function picture(src,alt,cls){const img=el('img',null,cls);img.src=src;img.alt=alt;img.referrerPolicy='no-referrer';return img}
  function stepper(value,change){const wrap=el('div',null,'order-stepper');const out=el('output',String(value));const minus=button('−',()=>change(-1));minus.setAttribute('aria-label','Reducir cantidad');const plus=button('+',()=>change(1));plus.setAttribute('aria-label','Aumentar cantidad');minus.disabled=value<=1;plus.disabled=value>=99;wrap.append(minus,out,plus);return wrap}
  function add(id,color,qty){const same=rows.find(r=>r.id===id&&r.color===color);if(same)same.qty=Math.min(99,same.qty+qty);else rows.push({id,color,qty});persist()}
  function renderProduct(id){
    const p=CATALOG[id];if(!p)return;
    let color=p.colors?.[0]?.name||'Por confirmar', qty=1;
    const photo=get('order-photo');const thumbs=get('order-thumbs');function show(i){photo.src=p.images[i];photo.alt=p.name+' · imagen '+(i+1);[...thumbs.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}
    p.images.forEach((src,i)=>{const b=button('',()=>show(i));b.setAttribute('aria-label','Ver imagen '+(i+1));b.append(picture(src,''));thumbs.append(b)});show(0);
    if(!p.colors?.length)get('order-colors-wrap').hidden=true;
    else p.colors.forEach(c=>{const b=button(c.name,()=>{color=c.name;[...get('order-colors').children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});b.setAttribute('aria-pressed',String(color===c.name));const sw=el('span',null,'order-swatch');sw.style.backgroundColor=c.hex;b.prepend(sw);get('order-colors').append(b)});
    function drawQty(){get('order-qty').replaceChildren(stepper(qty,d=>{qty=Math.min(99,Math.max(1,qty+d));drawQty()}))}drawQty();
    get('order-add').addEventListener('click',()=>{add(id,color,qty);location.href='/pedido.html'});
    get('order-help').href=whatsapp('Hola GRIDEN, me interesa '+p.name+'. Quisiera confirmar disponibilidad y condiciones.');
    const candidates=Object.entries(CATALOG).filter(([other])=>other!==id).sort((a,b)=>Number(b[1].category===p.category)-Number(a[1].category===p.category)).slice(0,3);
    candidates.forEach(([other,m])=>{const a=el('a');a.href=productUrl(other);a.append(picture(m.images[0],m.name),el('small',m.status),el('strong',m.name),el('b',m.price==null?'Consultar precio':money(m.price)));get('order-related-list').append(a)})
  }
  const departments=['Chuquisaca','La Paz','Cochabamba','Oruro','Potosí','Tarija','Santa Cruz','Beni','Pando'];
  function cartRow(row,i){
    const p=CATALOG[row.id],wrap=el('article',null,'order-line');
    const link=el('a');link.href=productUrl(row.id);link.append(picture(p.images[0],p.name));
    const info=el('div');const title=el('h3',p.name);const status=el('p',[p.status,row.color!=='Por confirmar'?'Color: '+row.color:null].filter(Boolean).join(' · '));
    const st=stepper(row.qty,d=>{rows[i].qty=Math.min(99,Math.max(1,rows[i].qty+d));persist();renderCart()});
    info.append(title,status,st);
    const end=el('div'); const remove=button('×',()=>{rows.splice(i,1);persist();renderCart()},'order-remove');remove.setAttribute('aria-label','Quitar '+p.name);
    end.append(remove,el('strong',p.price==null?'Por cotizar':money(p.price*row.qty)));
    wrap.append(link,info,end);return wrap;
  }
  function renderCart(){
    const list=get('order-lines'), form=get('order-form');if(!list||!form)return;
    const cleaned=rows.filter(r=>CATALOG[r.id]);if(cleaned.length!==rows.length){rows=cleaned;persist()}
    list.replaceChildren();let subtotal=0,unknown=0;
    rows.forEach((r,i)=>{const p=CATALOG[r.id];if(p.price==null)unknown+=r.qty;else subtotal+=p.price*r.qty;list.append(cartRow(r,i))})
    if(!rows.length){list.append(el('p','Aún no tienes productos en tu pedido. Explora la tienda para comenzar.','order-empty'))}
    get('order-subtotal').textContent=subtotal?money(subtotal):'Por cotizar';
    get('order-unknown').textContent=unknown?unknown+' unidad(es) con precio por confirmar.':'';
    get('order-submit').disabled=!rows.length;get('order-share').disabled=!rows.length;
  }
  function details(){const mode=document.querySelector('input[name="delivery"]:checked')?.value||'pickup';return {mode,department:get('order-department').value,city:get('order-city').value.trim(),name:get('order-name').value.trim(),note:get('order-note').value.trim()}}
  function message(d,share=false){const lines=rows.map(r=>{const p=CATALOG[r.id];return '• '+p.name+(r.color!=='Por confirmar'?' · '+r.color:'')+' × '+r.qty+' — '+(p.price==null?'precio a confirmar':money(p.price*r.qty))+' ('+p.status+')'});const total=rows.reduce((sum,r)=>sum+(CATALOG[r.id].price||0)*r.qty,0),unknown=rows.some(r=>CATALOG[r.id].price==null);
    return [share?'¡Mira lo que elegí en GRIDEN!':'Hola GRIDEN, quiero confirmar este pedido:',...lines,'Subtotal '+(unknown?'de artículos con precio publicado: ': 'referencial: ')+(total?money(total):'por cotizar'),unknown?'Hay artículos con precio pendiente de confirmación.':null,'Entrega: '+(d.mode==='pickup'?'Retiro en La Paz–El Alto (a coordinar)':d.department+' · '+d.city+' (envío a cotizar)'),d.name?'Nombre: '+d.name:null,d.note?'Nota: '+d.note:null,share?'Tienda: https://www.gridenbolivia.com/':'Por favor confirmar stock, total final, envío y forma de pago.'].filter(Boolean).join('\n')
  }
  function renderOrder(){
    departments.forEach(d=>{const opt=el('option',d);opt.value=d;get('order-department').append(opt)});
    function setDelivery(){const shipping=details().mode==='shipping';get('order-shipping').hidden=!shipping;get('order-department').required=shipping;get('order-city').required=shipping;get('order-cost').textContent=shipping?'Envío: costo y plazo por confirmar según destino.':'Retiro: coordinaremos el punto y horario por WhatsApp.'}
    document.querySelectorAll('input[name="delivery"]').forEach(r=>r.addEventListener('change',setDelivery));setDelivery();
    get('order-form').addEventListener('submit',e=>{e.preventDefault();if(!rows.length)return;const d=details();location.href=whatsapp(message(d));});
    get('order-share').addEventListener('click',()=>{if(!rows.length)return;const form=get('order-form');if(!form.reportValidity())return;location.href='https://wa.me/?text='+encodeURIComponent(message(details(),true))});
    renderCart()
  }
  if(document.body.dataset.orderProduct)renderProduct(document.body.dataset.orderProduct);
  if(get('order-lines'))renderOrder();
})();
