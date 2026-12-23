/* 🖼️ GG#066: پیمنٹ کا پوسٹر — ایک ہی جگہ، دو استعمال: پوری ایپ (index.html) اور ویجٹ کی کھڑکی (quick.html)۔
   ویجٹ میں پوری ایپ کبھی نہیں کھلتی (مالک کا حکم، 23 دسمبر 2026)۔ صفحہ خود دیتا ہے: records, posterRecord, fmt, getShop, getOwner, getPhone, #modal-poster۔
   quick.html اصل localStorage پڑھتا ہے (DGKB:: سابقہ نہیں لگاتا) — وہاں PST_LS بتاتا ہے */
var _pstLS=window.PST_LS||{get:function(k){return localStorage.getItem(k);},set:function(k,v){localStorage.setItem(k,v);}};
const APP_FONT_STACKS = {
  arialblack: "'UrduNoori','Arial Black',Arial,sans-serif",
  arialnarrow: "'UrduNoori','Arial Narrow',Arial,sans-serif",
  calibri: "'UrduNoori',Calibri,Arial,sans-serif"
};
function getAppFontStack(){
  const key = _pstLS.get('app_font') || 'arialblack';
  return APP_FONT_STACKS[key] || APP_FONT_STACKS.arialblack;
}
function _dgIntlPhone(raw){
  var d = String(raw||'').replace(/[^0-9]/g,'');
  if(!d) return '';
  if(d.indexOf('0092')===0) d = d.slice(2);
  if(d.indexOf('92')===0 && d.length>=12) return d;
  if(d.charAt(0)==='0') return '92'+d.slice(1);
  if(d.length===10 && d.charAt(0)==='3') return '92'+d;
  return d;
}
function _dgCustPhone(name){
  name=String(name||'').trim();
  var r=records.find(function(x){ return x.name.trim()===name && x.phone; });
  return _dgIntlPhone(r ? r.phone : '');
}
function _dgToast(msg){
  var t=document.getElementById('dg-wa-toast');
  if(!t){
    t=document.createElement('div'); t.id='dg-wa-toast';
    t.style.cssText='position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#0f172a;color:#fff;padding:12px 18px;border-radius:14px;font-weight:800;font-size:14px;z-index:99999;box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:90vw;text-align:center;direction:rtl;transition:opacity .3s';
    document.body.appendChild(t);
  }
  t.textContent=msg; t.style.opacity='1';
  clearTimeout(t._h); t._h=setTimeout(function(){ t.style.opacity='0'; },4500);
}
// blobPromise: تصویر کا Promise<Blob> — کلک کے فوراً بعد ہی بنایا جائے تاکہ کلپ بورڈ کی اجازت ملے
async function _dgOpenCustChat(num, blobPromise, saveIfNoCopy){
  var copied=false;
  try{
    if(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write){
      await Promise.race([
        navigator.clipboard.write([new ClipboardItem({'image/png':blobPromise})]).then(function(){ copied=true; }),
        new Promise(function(res){ setTimeout(res,1500); })
      ]);
    }
  }catch(e){}
  if(!copied && saveIfNoCopy){ try{ if(typeof downloadPoster==='function') downloadPoster(); }catch(e){} }
  _dgToast(copied ? '📋 پوسٹر کاپی ہو گیا — چیٹ میں دبا کر رکھیں اور Paste کریں' : '📎 پوسٹر فون میں محفوظ ہو گیا — چیٹ میں 📎 دبا کر گیلری سے لگائیں');
  var webUrl='https://wa.me/'+num;
  if(/Android/i.test(navigator.userAgent)){
    // اینڈرائیڈ: intent سے سیدھا WhatsApp / WhatsApp Business کی اسی نمبر والی چیٹ؛ ایپ نہ ہو تو wa.me
    location.href='intent://send/?phone='+num+'#Intent;scheme=whatsapp;S.browser_fallback_url='+encodeURIComponent(webUrl)+';end';
    return;
  }
  var left=false, onHide=function(){ if(document.hidden) left=true; };
  document.addEventListener('visibilitychange',onHide);
  try{ location.href='whatsapp://send?phone='+num; }catch(e){}
  setTimeout(function(){
    document.removeEventListener('visibilitychange',onHide);
    if(!left && !document.hidden){ var a=document.createElement('a'); a.href=webUrl; a.target='_blank'; a.rel='noopener'; document.body.appendChild(a); a.click(); a.remove(); }
  },1500);
}
// ── پوسٹر کا انداز: رنگ / لکھائی کا رنگ / فونٹ — فون میں یاد رہتا ہے۔ لین دین والے تین ڈبوں کے رنگ پکے ہیں، نہیں بدلتے
// t1/t2 = اوپر نیچے کی پٹیاں، l1/l2 = پیغام کا ڈبہ، ln = کنارہ
const POSTER_THEMES={
  auto:  null, // لین دین کے حساب سے: وصول = سبز، دیا = سرخ
  green: {t1:'#14532d',t2:'#166534',l1:'#f0fdf4',l2:'#dcfce7',ln:'#86efac',ink:'#14532d'},
  red:   {t1:'#7f1d1d',t2:'#991b1b',l1:'#fef2f2',l2:'#fee2e2',ln:'#fca5a5',ink:'#7f1d1d'},
  blue:  {t1:'#1e3a8a',t2:'#1d4ed8',l1:'#eff6ff',l2:'#dbeafe',ln:'#93c5fd',ink:'#1e3a8a'},
  purple:{t1:'#4c1d95',t2:'#6d28d9',l1:'#f5f3ff',l2:'#ede9fe',ln:'#c4b5fd',ink:'#4c1d95'},
  orange:{t1:'#7c2d12',t2:'#c2410c',l1:'#fff7ed',l2:'#ffedd5',ln:'#fdba74',ink:'#7c2d12'},
  teal:  {t1:'#134e4a',t2:'#0f766e',l1:'#f0fdfa',l2:'#ccfbf1',ln:'#5eead4',ink:'#134e4a'},
  black: {t1:'#0f172a',t2:'#334155',l1:'#f8fafc',l2:'#e2e8f0',ln:'#94a3b8',ink:'#0f172a'}
};
const POSTER_INKS=['auto','#000000','#14532d','#7f1d1d','#1e3a8a','#4c1d95','#7c2d12'];
// نیا فونٹ جوڑنا ہو تو بس یہاں ایک لائن (اور اس کا @font-face)
const POSTER_FONTS=[
  {k:'kasheeda', label:'نوری نستعلیق کشیدہ', css:"'JNKasheeda'"},
  {k:'noori',    label:'نوری نستعلیق',        css:"'JNNoori'"},
  {k:'arial',    label:'Arial (سادہ)',         css:'Arial'}
];
function posterOpt(){
  let o={}; try{ o=JSON.parse(_pstLS.get('dg_poster_opt')||'{}'); }catch(e){}
  if(!(o.theme in POSTER_THEMES)) o.theme='auto';
  if(POSTER_INKS.indexOf(o.ink)<0) o.ink='auto';
  if(!POSTER_FONTS.some(f=>f.k===o.font)) o.font='kasheeda';
  return o;
}
function posterFontCss(o){ return (POSTER_FONTS.find(f=>f.k===o.font)||POSTER_FONTS[0]).css; }
function posterSetOpt(k,v){
  const o=posterOpt(); o[k]=v;
  try{ _pstLS.set('dg_poster_opt',JSON.stringify(o)); }catch(e){}
  posterPaintTools(); drawPoster();
}
function posterPaintTools(){
  const o=posterOpt(), isGot=posterRecord&&posterRecord.type==='got';
  const th=document.getElementById('pst-themes'), ik=document.getElementById('pst-inks'), fs=document.getElementById('pst-font');
  if(!th) return;
  // بٹن دبانے سے کی بورڈ نہیں کھلتا (یہ لکھنے کا خانہ نہیں)
  th.innerHTML=Object.keys(POSTER_THEMES).map(k=>{
    const t=POSTER_THEMES[k]||POSTER_THEMES[isGot?'green':'red'];
    const bg=k==='auto'?'conic-gradient(#16a34a 0 50%,#dc2626 0)':'linear-gradient(135deg,'+t.t2+','+t.t1+')';
    return '<button type="button" title="'+k+'" class="'+(o.theme===k?'on':'')+'" style="background:'+bg+'" onclick="posterSetOpt(\'theme\',\''+k+'\')"></button>';
  }).join('');
  ik.innerHTML=POSTER_INKS.map(c=>{
    const bg=c==='auto'?'linear-gradient(135deg,#fff 0 45%,#14532d 55%)':c;
    return '<button type="button" class="'+(o.ink===c?'on':'')+'" style="background:'+bg+'" onclick="posterSetOpt(\'ink\',\''+c+'\')"></button>';
  }).join('');
  if(!fs.options.length) fs.innerHTML=POSTER_FONTS.map(f=>'<option value="'+f.k+'">'+f.label+'</option>').join('');
  fs.value=o.font;
  const ta=document.getElementById('poster-msg'); if(ta) ta.style.fontFamily=posterFontCss(o)+',Arial,sans-serif';
}

function openPoster(recordId){
  posterRecord=records.find(r=>r.id===recordId);
  if(!posterRecord) return;
  document.getElementById('poster-msg').value='';
  posterPaintTools();
  drawPoster(); // فوراً بنائیں، انتظار نہیں
  document.getElementById('modal-poster').style.display='flex';
}
// پوسٹر کا نستعلیق فونٹ (7 ایم بی) ایپ کھلتے ہی پس منظر میں تیار — تاکہ پوسٹر کھولتے وقت دیر نہ ہو
(function(){
  function pre(){ try{ if(document.fonts){ document.fonts.load("40px 'JNKasheeda'",'ا'); document.fonts.load("40px 'UrduNoori'",'ا'); try{ const pf=posterFontCss(posterOpt()); if(pf.charAt(0)==="'") document.fonts.load("40px "+pf,'ا'); }catch(e){} } }catch(e){} }
  if(document.readyState==='complete') setTimeout(pre,300); else window.addEventListener('load',function(){ setTimeout(pre,300); });
})();

function drawPoster(){
  const r=posterRecord; if(!r) return;
  const canvas=document.getElementById('poster-canvas');
  const ctx=canvas.getContext('2d');
  const W=620, H=720;
  canvas.width=W; canvas.height=H;
  // Fonts
  const NF='Arial,sans-serif';           // Latin / numbers
  const PO=posterOpt(), PF=posterFontCss(PO);
  const UF=PF+","+getAppFontStack(); // پیغام: چنا ہوا فونٹ
  if(PF.charAt(0)==="'" && document.fonts && !document.fonts.check("40px "+PF,'ا') && window._dgPosterFontWait!==PF){
    window._dgPosterFontWait=PF;
    document.fonts.load("40px "+PF,'ا').then(function(){ window._dgPosterFontWait=0; drawPoster(); }).catch(function(){ window._dgPosterFontWait=0; });
  }
  const HF=getAppFontStack();            // UI labels
  const customMsg=document.getElementById('poster-msg').value;
  const shopName=getShop(), shopOwner=getOwner(), shopPhone=getPhone();
  const isGot=r.type==='got';
  const TH=POSTER_THEMES[PO.theme]||POSTER_THEMES[isGot?'green':'red'];
  const INK=PO.ink==='auto'?TH.ink:PO.ink;

  // ── Calculations ──
  const custRecs=records.filter(rec=>rec.name.trim()===r.name.trim()).sort((a,b)=>a.id-b.id);
  let prevNet=0;
  for(const rec of custRecs){ if(rec.id===r.id) break; prevNet+=rec.type==='got'?rec.amount:-rec.amount; }
  const txnAmt=r.amount;
  const newNet=prevNet+(isGot?txnAmt:-txnAmt);

  // ── Deep navy background with subtle radial glow ──
  const bgGrad=ctx.createRadialGradient(W/2,H/2,100,W/2,H/2,W);
  bgGrad.addColorStop(0,'#0d2040'); bgGrad.addColorStop(1,'#060e1f');
  ctx.fillStyle=bgGrad; ctx.fillRect(0,0,W,H);

  const pad=22;

  // ── Card shadow (3D lift effect) ──
  ctx.shadowColor='rgba(0,0,0,.65)'; ctx.shadowBlur=50; ctx.shadowOffsetY=18; ctx.shadowOffsetX=0;
  ctx.fillStyle='#f8fafc';
  ctx.beginPath(); ctx.roundRect(pad,pad,W-pad*2,H-pad*2,30); ctx.fill();
  ctx.shadowColor='transparent'; ctx.shadowBlur=0; ctx.shadowOffsetY=0;

  // ── Glowing border (green = got / red = gave) ──
  const bclr1=TH.ln;
  const bclr2=TH.t2;
  const bGrad=ctx.createLinearGradient(pad,pad,W-pad,H-pad);
  bGrad.addColorStop(0,bclr1); bGrad.addColorStop(0.5,bclr2); bGrad.addColorStop(1,bclr1);
  ctx.lineWidth=7; ctx.strokeStyle=bGrad;
  ctx.beginPath(); ctx.roundRect(pad+3,pad+3,W-pad*2-6,H-pad*2-6,27); ctx.stroke();

  // ── Header pill ──
  const hpY=pad+16, hpH=56;
  const hpG=ctx.createLinearGradient(60,hpY,W-60,hpY+hpH);
  hpG.addColorStop(0,TH.t1);
  hpG.addColorStop(1,TH.t2);
  ctx.fillStyle=hpG;
  ctx.beginPath(); ctx.roundRect(58,hpY,W-116,hpH,28); ctx.fill();
  // inner highlight line
  ctx.strokeStyle='rgba(255,255,255,.15)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.roundRect(62,hpY+4,W-124,hpH-8,22); ctx.stroke();
  ctx.fillStyle='#ffffff'; ctx.font=`bold 18px ${HF}`; ctx.textAlign='center'; ctx.direction='ltr';
  for(let z=17;z>11&&ctx.measureText('Dear Brother! As-salamu alaykum wa rahmatullahi wa barakatuh').width>W-150;z--) ctx.font=`bold ${z}px ${HF}`;   // پٹی سے باہر نہ نکلے
  ctx.fillText('Dear Brother! As-salamu alaykum wa rahmatullahi wa barakatuh',W/2,hpY+36);

  // ── Customer label ──
  ctx.fillStyle='#94a3b8'; ctx.font=`600 13px ${HF}`; ctx.textAlign='center'; ctx.direction='ltr';
  ctx.fillText('Customer',W/2,hpY+hpH+24);

  // ── Customer name box (3D dark navy) ──
  const nbY=hpY+hpH+32, nbH=66;
  // box shadow
  ctx.shadowColor='rgba(0,0,0,.3)'; ctx.shadowBlur=12; ctx.shadowOffsetY=6;
  const nbG=ctx.createLinearGradient(pad+14,nbY,pad+14,nbY+nbH);
  nbG.addColorStop(0,'#1e3a5f'); nbG.addColorStop(1,'#162d4a');
  ctx.fillStyle=nbG;
  ctx.beginPath(); ctx.roundRect(pad+14,nbY,W-pad*2-28,nbH,16); ctx.fill();
  ctx.shadowColor='transparent'; ctx.shadowBlur=0; ctx.shadowOffsetY=0;
  // top highlight
  ctx.strokeStyle='rgba(255,255,255,.12)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.roundRect(pad+17,nbY+3,W-pad*2-34,nbH-6,13); ctx.stroke();
  let fs=46; ctx.font=`900 ${fs}px ${NF}`;
  while(ctx.measureText(r.name).width>W-120&&fs>18){fs-=2;ctx.font=`900 ${fs}px ${NF}`;}
  ctx.fillStyle='#ffffff'; ctx.textAlign='center'; ctx.direction='ltr';
  ctx.fillText(r.name,W/2,nbY+45);

  // ── Two-column layout ──
  const colY=nbY+nbH+16;
  const colH=H-pad*2-colY+pad-76;
  const divX=W/2-4;
  const lcx=(pad+14+divX-8)/2;
  const rcX=divX+8;
  const rcTotalW=(W-pad-14)-rcX;
  const rcx=rcX+rcTotalW/2;
  const colW=divX-8-(pad+14);

  // ── LEFT: Message box (light green, 3D) ──
  const mbX=pad+14, mbY2=colY, mbW=colW, mbH2=colH;
  ctx.shadowColor='rgba(0,0,0,.15)'; ctx.shadowBlur=10; ctx.shadowOffsetY=4;
  const mbG=ctx.createLinearGradient(mbX,mbY2,mbX,mbY2+mbH2);
  mbG.addColorStop(0,TH.l1); mbG.addColorStop(1,TH.l2);
  ctx.fillStyle=mbG;
  ctx.beginPath(); ctx.roundRect(mbX,mbY2,mbW,mbH2,16); ctx.fill();
  ctx.shadowColor='transparent'; ctx.shadowBlur=0; ctx.shadowOffsetY=0;
  ctx.strokeStyle=TH.ln; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.roundRect(mbX,mbY2,mbW,mbH2,16); ctx.stroke();
  // top inner highlight
  ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.roundRect(mbX+4,mbY2+4,mbW-8,mbH2-8,12); ctx.stroke();

  // ── Message text (Nastaleeq, auto-size, no icon) ──
  if(customMsg){
    const maxW=mbW-20;
    const words=customMsg.split(/\s+/).filter(Boolean);
    const _rtl=/[\u0600-\u06FF]/.test(customMsg);
    // Start large, shrink until fits
    let mfs=52;
    const buildLines=(fsize)=>{
      ctx.font=`400 ${fsize}px ${UF}`;
      ctx.direction=_rtl?'rtl':'ltr'; ctx.textAlign='center';
      const lns=[]; let cur='';
      words.forEach(w=>{
        const t=cur+(cur?' ':'')+w;
        if(ctx.measureText(t).width>maxW&&cur){lns.push(cur);cur=w;}
        else cur=t;
      });
      if(cur) lns.push(cur); return lns;
    };
    let lns=buildLines(mfs);
    // shrink until all lines fit inside box with padding
    while(lns.length*(mfs*1.75)>mbH2-24&&mfs>12){mfs--;lns=buildLines(mfs);}
    const lh=mfs*1.75;
    const totalTextH=lns.length*lh;
    const startY=mbY2+(mbH2-totalTextH)/2+mfs+4;
    ctx.font=`400 ${mfs}px ${UF}`; ctx.direction=_rtl?'rtl':'ltr'; ctx.textAlign='center';
    lns.forEach((ln,i)=>{ ctx.fillStyle=INK; ctx.fillText(ln,lcx,startY+i*lh); });
  } else {
    ctx.fillStyle=TH.ln; ctx.font=`28px ${HF}`; ctx.textAlign='center'; ctx.direction='ltr';
    for(let z=27;z>14&&ctx.measureText('Type your message...').width>mbW-24;z--) ctx.font=`${z}px ${HF}`;
    ctx.fillText('Type your message...',lcx,mbY2+mbH2/2+6);
  }

  // ── RIGHT: Three stacked 3D sections ──
  const secGap=10;
  const secH=(colH-secGap*2)/3;

  // helper: draw 3D box
  function draw3DBox(x,y,w,h,c1,c2,r=14){
    // shadow
    ctx.shadowColor='rgba(0,0,0,.35)'; ctx.shadowBlur=14; ctx.shadowOffsetY=6;
    const g=ctx.createLinearGradient(x,y,x,y+h);
    g.addColorStop(0,c1); g.addColorStop(1,c2);
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fill();
    ctx.shadowColor='transparent'; ctx.shadowBlur=0; ctx.shadowOffsetY=0;
    // top shine
    ctx.fillStyle='rgba(255,255,255,.13)';
    ctx.beginPath(); ctx.roundRect(x+6,y+5,w-12,h*0.38,r-4); ctx.fill();
    // inner stroke
    ctx.strokeStyle='rgba(255,255,255,.1)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.roundRect(x+3,y+3,w-6,h-6,r-2); ctx.stroke();
  }

   // Box 1: Previous Balance
  const s1Y=colY;
  /* 🎨 GG#069 (مالک کا پکا حکم، 23 دسمبر 2026) — ہر کھاتے میں ایک ہی رنگ: دینے ہیں (n>0) = سبز، لینے ہیں (n<0) = سرخ، زیرو = ہلکا سلیٹی؛ درمیان والا ڈبہ ہمیشہ نیلا */
  const _balClr=n=> n>0 ? {c1:'#22c55e',c2:'#15803d',lb:'#dcfce7',tx:'#ffffff'}
                  : n<0 ? {c1:'#ef4444',c2:'#b91c1c',lb:'#fecaca',tx:'#ffffff'}
                  :       {c1:'#e2e8f0',c2:'#b6c2d1',lb:'#334155',tx:'#1e293b'};
  const _c1=_balClr(prevNet);
  draw3DBox(rcX,s1Y,rcTotalW,secH,_c1.c1,_c1.c2);
  ctx.fillStyle=_c1.lb; ctx.font=`bold 13px ${HF}`; ctx.textAlign='center'; ctx.direction='ltr';
  ctx.fillText('Previous Balance',rcx,s1Y+22);
  ctx.fillStyle=_c1.tx; ctx.font=`900 40px ${NF}`; ctx.direction='ltr'; ctx.textAlign='center';
  ctx.fillText('Rs '+fmt(Math.abs(prevNet)),rcx,s1Y+secH/2+16);

  // ── Box 2: Received / Paid — BLUE ──
  const s2Y=s1Y+secH+secGap;
  draw3DBox(rcX,s2Y,rcTotalW,secH,'#3b82f6','#1d4ed8');
  const txnLabel=isGot?'Received':'Paid';
  ctx.fillStyle='#bfdbfe'; ctx.font=`bold 13px ${HF}`; ctx.textAlign='center'; ctx.direction='ltr';
  ctx.fillText(txnLabel,rcx,s2Y+22);
  ctx.fillStyle='#ffffff'; ctx.font=`900 40px ${NF}`; ctx.direction='ltr'; ctx.textAlign='center';
  ctx.fillText('Rs '+fmt(txnAmt),rcx,s2Y+secH/2+16);

   // Box 3: New Balance
  const s3Y=s2Y+secH+secGap;
  const _c3=_balClr(newNet);
  draw3DBox(rcX,s3Y,rcTotalW,secH,_c3.c1,_c3.c2);
  ctx.fillStyle=_c3.lb; ctx.font=`bold 13px ${HF}`; ctx.textAlign='center'; ctx.direction='ltr';
  ctx.fillText('New Balance',rcx,s3Y+22);
  ctx.fillStyle=_c3.tx; ctx.font=`900 40px ${NF}`; ctx.direction='ltr'; ctx.textAlign='center';
  ctx.fillText('Rs '+fmt(Math.abs(newNet)),rcx,s3Y+secH/2+16);

  // ── Footer bar ──
  const ftY=H-pad-72, ftH=62;
  ctx.shadowColor='rgba(0,0,0,.2)'; ctx.shadowBlur=8; ctx.shadowOffsetY=3;
  const ftG=ctx.createLinearGradient(pad+14,ftY,W-pad-14,ftY+ftH);
  ftG.addColorStop(0,TH.t1);
  ftG.addColorStop(1,TH.t2);
  ctx.fillStyle=ftG;
  ctx.beginPath(); ctx.roundRect(pad+14,ftY,W-pad*2-28,ftH,26); ctx.fill();
  ctx.shadowColor='transparent'; ctx.shadowBlur=0; ctx.shadowOffsetY=0;
  ctx.strokeStyle='rgba(255,255,255,.18)'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.roundRect(pad+18,ftY+4,W-pad*2-36,ftH-8,22); ctx.stroke();
  // Shop name — right side, top
  ctx.fillStyle='#ffffff'; ctx.font=`900 17px ${HF}`; ctx.textAlign='right'; ctx.direction='ltr';
  ctx.fillText(shopName,W-pad-26,ftY+24);
  // Owner name — right side, bottom
  ctx.fillStyle='rgba(255,255,255,0.75)'; ctx.font=`700 13px ${HF}`; ctx.textAlign='right'; ctx.direction='ltr';
  ctx.fillText(shopOwner,W-pad-26,ftY+46);
  // Phone — left side, centered, with slight glow
  ctx.shadowColor='rgba(255,255,255,.3)'; ctx.shadowBlur=6;
  ctx.fillStyle='#ffffff'; ctx.font=`900 17px ${NF}`; ctx.textAlign='left'; ctx.direction='ltr';
  ctx.fillText(shopPhone,pad+24,ftY+38);
  ctx.shadowColor='transparent'; ctx.shadowBlur=0;
  _dgPosterReady();
}

let posterBlobP=null; // آخری بنے پوسٹر کی تصویر — WhatsApp دبانے پر فوراً تیار
function _dgPosterReady(){
  const c=document.getElementById('poster-canvas');
  posterBlobP=new Promise(res=>c.toBlob(res,'image/png'));
}
function downloadPoster(){
  const c=document.getElementById('poster-canvas');
  const a=document.createElement('a'); a.download=`Poster_${posterRecord?.name||'khata'}.png`; a.href=c.toDataURL('image/png'); a.click();
}
// 🔗 Share — فون کی عام شیئر فہرست (کوئی بھی ایپ / کوئی بھی بندہ)
async function sharePosterAny(){
  if(!posterBlobP) _dgPosterReady();
  try{
    const file=new File([await posterBlobP],'poster.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){ await navigator.share({files:[file]}); return; }
  }catch(e){ if(e&&e.name==='AbortError') return; }
  downloadPoster();
}
// 📱 WhatsApp — جس کسٹمر کا کھاتہ ہے اسی کی WhatsApp چیٹ سیدھی کھلے (پوسٹر کلپ بورڈ میں، Paste کریں)۔
// کاپی نہ ہو سکے تو پوسٹر فون میں محفوظ ہو جاتا ہے — چیٹ میں 📎 سے لگائیں۔ نمبر محفوظ نہ ہو تو شیئر فہرست۔
async function sharePosterWhatsApp(){
  if(!posterBlobP) _dgPosterReady();
  const r=posterRecord;
  const num=r?_dgCustPhone(r.name):'';
  if(num){ _dgOpenCustChat(num, posterBlobP, true); return; }
  let blob=null; try{ blob=await posterBlobP; }catch(e){}
  if(blob){
    const file=new File([blob],'poster.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      _dgToast('📱 اس کسٹمر کا نمبر محفوظ نہیں — فہرست میں WhatsApp چنیں');
      try{ await navigator.share({files:[file]}); return; }
      catch(e){ if(e&&e.name==='AbortError') return; }
    }
    downloadPoster();
  }
  if(!r) return;
  const net=getCustomerNet(r.name.trim());
  const text=`*${r.name}*\nNew balance: Rs ${fmt(Math.abs(net))} ${net>=0?'Received':'Paid'}\nDate: ${new Date().toLocaleDateString('en-GB')}`;
  window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank');
}
