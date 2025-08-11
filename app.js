const $$ = s => document.querySelector(s);
const $$$ = s => Array.from(document.querySelectorAll(s));

/* Build module cards programmatically so it's easy to tweak later */
(function(){
  const mods=[
    {img:'assets/icons/base60.svg', t:'قاعدة 60', type:'base', w:60, d:60},
    {img:'assets/icons/base80.svg', t:'قاعدة 80', type:'base', w:80, d:60},
    {img:'assets/icons/wall80.svg', t:'علوي 80', type:'wall', w:80, d:35},
    {img:'assets/icons/tall60.svg', t:'عمودي 60', type:'tall', w:60, d:60},
    {img:'assets/icons/sink80.svg', t:'حوض 80', type:'sink', w:80, d:60},
    {img:'assets/icons/hob80.svg', t:'موقد 80', type:'hob', w:80, d:60},
    {img:'assets/icons/fridge90.svg', t:'ثلاجة 90', type:'fridge', w:90, d:70}
  ];
  const wrap=$$('#moduleCards'); mods.forEach(m=>{
    const b=document.createElement('button'); b.className='card'; b.dataset.type=m.type; b.dataset.width=m.w; b.dataset.depth=m.d;
    b.innerHTML=`<img src="${m.img}" alt="${m.t}"><div class="c-meta"><b>${m.t}</b><span>${m.d} سم عمق</span></div>`;
    b.addEventListener('click',()=>{ window.__addModule?.(m.type,m.w,m.d); });
    wrap.appendChild(b);
  });
})();

/* Slider kinetic scroll hint */
(function(){ $$$('.slider').forEach(sl=>{ sl.addEventListener('wheel', e=>{ if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){ sl.scrollLeft += e.deltaY; e.preventDefault(); } }, {passive:false}); }); })();

/* Gallery uploader enhances grid (keeps what we shipped as defaults) */
(function(){
  const input=$$('#galleryInput'), grid=$$('#galleryGrid'); const KEY='rb_gallery_v4';
  const saved=JSON.parse(localStorage.getItem(KEY)||'[]'); saved.forEach(src=>add(src));
  input?.addEventListener('change', async e=>{
    const files=[...e.target.files||[]]; for(const f of files){ const b64=await toDataURL(f); add(b64); saved.push(b64); }
    localStorage.setItem(KEY, JSON.stringify(saved)); input.value='';
  });
  function add(src){ const img=document.createElement('img'); img.loading='lazy'; img.src=src; grid.appendChild(img); }
  function toDataURL(file){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=rej; r.readAsDataURL(file); }); }
})();

/* WhatsApp form */
(function(){
  const form=$$('#quoteForm'), gen=$$('#genMsg'), prev=$$('#waPreview'), link=$$('#waLink');
  gen?.addEventListener('click', ()=>{
    if(!form.reportValidity()) return;
    const d=Object.fromEntries(new FormData(form).entries());
    const lines=[
      'طلب تسعير مطبخ — رونق البيوت','------------------------------',
      `الاسم: ${d.name||'-'}`,`الجوال: ${d.phone||'-'}`
    ];
    if (d.city) lines.push(`المدينة: ${d.city}`);
    lines.push(`الشكل: ${d.shape||'-'}`);
    if (d.len1) lines.push(`الطول الرئيسي: ${d.len1} سم`);
    if (d.len2) lines.push(`الطول الفرعي: ${d.len2} سم`);
    if (d.height) lines.push(`ارتفاع السقف: ${d.height} سم`);
    lines.push(`مادة الأبواب: ${d.door||'-'}`);
    lines.push(`الداخلية: ${d.interior||'-'}`);
    lines.push(`السطح/الرخام: ${d.top||'-'}`);
    if (d.appliances) lines.push(`الأجهزة: ${d.appliances}`);
    if (d.extras) lines.push(`إضافات: ${d.extras}`);
    if (d.notes) { lines.push('ملاحظات:'); lines.push(d.notes); }
    const msg=lines.join('\n'); prev.textContent=msg; prev.hidden=false;
    const url='https://wa.me/966507843508?text='+encodeURIComponent(msg);
    link.href=url; link.hidden=false;
  });
})();

/* Designer (same engine) */
(function(){
  const canvas=$$('#grid'), layer=$$('#itemsLayer');
  const roomW=$$('#roomW'), roomD=$$('#roomD'), applyRoom=$$('#applyRoom');
  const lmEl=$$('#lm'), exportJSON=$$('#exportJSON'), exportPNG=$$('#exportPNG'), clearAll=$$('#clearAll');
  const KEY='rb_design_items_v4'; const UNIT_CM=10, CELL_PX=20;
  const state={ room:{ w:parseInt(roomW.value||360,10), d:parseInt(roomD.value||250,10)}, items:[] };
  try{ const saved=JSON.parse(localStorage.getItem(KEY)||'[]'); if(Array.isArray(saved)) state.items=saved; }catch(e){}

  function drawGrid(){ const ctx=canvas.getContext('2d');
    const w=state.room.w/UNIT_CM*CELL_PX, d=state.room.d/UNIT_CM*CELL_PX;
    canvas.width=Math.max(600,w); canvas.height=Math.max(400,d);
    ctx.fillStyle='#0f1318'; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle='#1f2630'; ctx.lineWidth=1;
    for(let x=0;x<=canvas.width;x+=CELL_PX){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,canvas.height); ctx.stroke(); }
    for(let y=0;y<=canvas.height;y+=CELL_PX){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(canvas.width,y); ctx.stroke(); }
    ctx.fillStyle='#aeb7c4'; ctx.font='12px system-ui';
    for(let x=0;x<=canvas.width;x+=CELL_PX*5){ const cm=Math.round(x/CELL_PX*UNIT_CM); ctx.fillText(cm+' سم', x+4, 12); }
    for(let y=0;y<=canvas.height;y+=CELL_PX*5){ const cm=Math.round(y/CELL_PX*UNIT_CM); ctx.fillText(cm+' سم', 4, y-4); }
  }

  function render(){ layer.innerHTML=''; state.items.forEach((it,idx)=>{
    const el=document.createElement('div'); el.className='item';
    el.style.width=(it.w/UNIT_CM*CELL_PX)+'px'; el.style.height=(it.d/UNIT_CM*CELL_PX)+'px';
    el.style.transform=`translate(${it.x/UNIT_CM*CELL_PX}px, ${it.y/UNIT_CM*CELL_PX}px)`; el.dataset.index=idx;
    const label=document.createElement('div'); label.className='label'; label.textContent=`${it.type} ${it.w}×${it.d} سم`; el.appendChild(label);
    const rz=document.createElement('button'); rz.type='button'; rz.className='resizer'; rz.textContent='تعديل العرض';
    rz.addEventListener('pointerdown',e=>{ e.stopPropagation(); startResize(idx,e);}); el.appendChild(rz);
    el.addEventListener('pointerdown',e=>{ startDrag(idx,e);}); layer.appendChild(el);
  }); updateEst(); }

  const snap=v=>{ const u=UNIT_CM; return Math.round(v/u)*u; };

  function startDrag(i,e){ const s={x:e.clientX,y:e.clientY}; const it=state.items[i]; const o={x:it.x,y:it.y};
    const move=(ev)=>{ const dx=(ev.clientX-s.x)/CELL_PX*UNIT_CM, dy=(ev.clientY-s.y)/CELL_PX*UNIT_CM;
      it.x=Math.max(0, Math.min(snap(o.x+dx), state.room.w-it.w));
      it.y=Math.max(0, Math.min(snap(o.y+dy), state.room.d-it.d));
      render(); };
    const up=()=>{ window.removeEventListener('pointermove',move); window.removeEventListener('pointerup',up); persist(); };
    window.addEventListener('pointermove',move); window.addEventListener('pointerup',up);
  }

  function startResize(i,e){ const s={x:e.clientX}; const it=state.items[i]; const ow=it.w;
    const move=(ev)=>{ const dx=(ev.clientX-s.x)/CELL_PX*UNIT_CM; it.w=Math.max(30, snap(ow+dx)); it.w=Math.min(it.w, state.room.w-it.x); render(); };
    const up=()=>{ window.removeEventListener('pointermove',move); window.removeEventListener('pointerup',up); persist(); };
    window.addEventListener('pointermove',move); window.addEventListener('pointerup',up);
  }

  function addModule(type,w,d){ const it={id:Date.now()+Math.random().toString(16).slice(2), type, w, d, x:snap(0), y:snap(0)}; state.items.push(it); render(); persist(); }
  window.__addModule = addModule;

  function persist(){ localStorage.setItem(KEY, JSON.stringify(state.items)); }
  function updateEst(){ const lm=state.items.filter(i=>i.d>=55 && ['base','tall','sink','hob','fridge'].includes(i.type)).reduce((a,i)=>a+i.w/100,0); lmEl.textContent=(Math.round(lm*10)/10).toFixed(1)+' م'; }

  applyRoom?.addEventListener('click', ()=>{ state.room.w=Math.max(200,parseInt(roomW.value||360,10)); state.room.d=Math.max(100,parseInt(roomD.value||250,10)); drawGrid(); render(); });
  exportJSON?.addEventListener('click', ()=>{ const payload={room:state.room, items:state.items}; const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='ronoq-design.json'; a.click(); URL.revokeObjectURL(a.href); });
  exportPNG?.addEventListener('click', ()=>{ const snap=document.createElement('canvas'); snap.width=canvas.width; snap.height=canvas.height; const ctx=snap.getContext('2d'); ctx.drawImage(canvas,0,0);
    state.items.forEach(it=>{ const x=it.x/UNIT_CM*CELL_PX,y=it.y/UNIT_CM*CELL_PX,w=it.w/UNIT_CM*CELL_PX,h=it.d/UNIT_CM*CELL_PX; ctx.fillStyle='rgba(205,176,110,.22)'; ctx.strokeStyle='#cdb06e'; ctx.lineWidth=2; ctx.fillRect(x,y,w,h); ctx.strokeRect(x,y,w,h); ctx.fillStyle='#e9eef5'; ctx.font='12px system-ui'; ctx.fillText(`${it.type} ${it.w}×${it.d} سم`, x+4, y+14); });
    const a=document.createElement('a'); a.href=snap.toDataURL('image/png'); a.download='ronoq-design.png'; a.click(); });
  clearAll?.addEventListener('click', ()=>{ if(confirm('مسح جميع العناصر؟')){ state.items=[]; persist(); render(); } });

  drawGrid(); render();
})();