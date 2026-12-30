(() => {
  'use strict';
  document.querySelectorAll('[data-xiaomi-gallery]').forEach(trigger=>{
  const dialog=document.getElementById(trigger.dataset.xiaomiGallery);
  if(!dialog||typeof dialog.showModal!=='function')return;
  const main=dialog.querySelector('.xiaomi6-stage>img'),caption=dialog.querySelector('.xiaomi6-caption'),counter=dialog.querySelector('.xiaomi6-index'),thumbs=Array.from(dialog.querySelectorAll('[data-xiaomi6-src]'));
  const stage=dialog.querySelector('.xiaomi6-stage'),close=dialog.querySelector('.xiaomi6-close');
  if(!thumbs.length||!main||!caption||!counter||!close)return;
  let current=0,oldOverflow='',start=null;
  function show(index,scroll=true){
    current=(index+thumbs.length)%thumbs.length;
    const b=thumbs[current],d=b.dataset;
    main.src=d.xiaomi6Src;main.alt=d.xiaomi6Alt;main.width=Number(d.xiaomi6Width);main.height=Number(d.xiaomi6Height);
    caption.textContent=d.xiaomi6Alt;counter.textContent=(current+1)+' / '+thumbs.length;
    thumbs.forEach((item,i)=>item.setAttribute('aria-pressed',String(i===current)));
    if(scroll&&dialog.open)b.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});
  }
  trigger.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();oldOverflow=document.body.style.overflow;dialog.showModal();document.body.style.overflow='hidden';show(0,false);close.focus();
  });
  close.addEventListener('click',()=>dialog.close());
  dialog.querySelector('.xiaomi6-prev').addEventListener('click',()=>show(current-1));
  dialog.querySelector('.xiaomi6-next').addEventListener('click',()=>show(current+1));
  thumbs.forEach((b,i)=>b.addEventListener('click',()=>show(i)));
  dialog.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();show(current+(event.key==='ArrowLeft'?-1:1));}
  });
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
  });
  dialog.addEventListener('close',()=>{document.body.style.overflow=oldOverflow;trigger.focus();});
  stage.addEventListener('touchstart',event=>{start=event.touches.length===1?event.touches[0].clientX:null;},{passive:true});
  stage.addEventListener('touchend',event=>{
    if(start!==null&&event.changedTouches.length===1){const delta=event.changedTouches[0].clientX-start;if(Math.abs(delta)>50)show(current+(delta<0?1:-1));}
    start=null;
  },{passive:true});
  dialog.querySelectorAll('img').forEach(img=>{img.draggable=false;img.addEventListener('dragstart',e=>e.preventDefault());});
  });
})();
