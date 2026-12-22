/* ⚡ GG#064: ویجٹ کی فوری انٹری (quick.html) اور پوری ایپ (index.html) — دونوں کا ایک ہی حساب
   ggQuickAdd(budget, {id,date,phase,amount,note}, undo) → نیا budget؛ گھر کی آمدن «جمع پونجی» میں، hxAddFunds والا ہی طریقہ۔ وہی id دوبارہ آئے تو کچھ نہیں بدلتا */
(function(){
  function pd(s){ var a=String(s).split('-'); return new Date(+a[0],+a[1]-1,+a[2]); }
  function cnt(f,t){ if(!f||!t||t<f) return 1; var n=Math.round((pd(t)-pd(f))/864e5)+1; return n>20?3:(n>10?2:1); }
  function split(total,n){ var b=Math.floor(total/n),a=[]; for(var i=0;i<3;i++) a.push(i<n?b:0); a[n-1]+=total-b*n; return a; }
  window.ggQuickAdd=function(b,ad,undo){
    var adds=Array.isArray(b.adds)?b.adds.slice():[], has=adds.some(function(x){return x.id===ad.id;});
    if(undo?!has:has) return b;
    var n=cnt(b.from,b.to), pa=Array.isArray(b.parts)&&b.parts.length===3?b.parts.map(function(x){return Math.max(0,Math.round(+x||0));}):split(b.amount,n);
    for(var i=n;i<3;i++) pa[i]=0;
    pa[Math.min(n-1,ad.phase||0)]+=undo?-ad.amount:ad.amount;
    if(undo) adds=adds.filter(function(x){return x.id!==ad.id;}); else adds.push(ad);
    return Object.assign({},b,{amount:pa[0]+pa[1]+pa[2],parts:pa,adds:adds});
  };
  /* آج کا بجٹ / خرچ / باقی — index.html کے calc() والا ہی حساب (تین دس دن کے خانے)؛ بجٹ نہ ہو یا مدت باہر ہو تو budget: null */
  window.ggQuickDay=function(S,t){
    var b=S&&S.budget, sp=0, bf=0; ((S&&S.entries)||[]).forEach(function(e){ if(e.date===t) sp+=e.amount; });
    if(!b||t<b.from||t>b.to) return {budget:null,spent:sp,left:null};
    var n=cnt(b.from,b.to), pa=Array.isArray(b.parts)&&b.parts.length===3?b.parts:split(b.amount,n), day=function(x,y){return Math.round((pd(y)-pd(x))/864e5);};
    var add=function(s,k){ var d=pd(s); d.setDate(d.getDate()+k); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); };
    var i=Math.min(n-1,Math.floor(day(b.from,t)/10)), f=add(b.from,10*i), e=i===n-1?b.to:add(b.from,10*i+9);
    S.entries.forEach(function(x){ if(x.date>=f&&x.date<t) bf+=x.amount; });
    var bud=(Math.max(0,Math.round(+pa[i]||0))-bf)/(day(t,e)+1);
    return {budget:bud,spent:sp,left:bud-sp};
  };
  /* 🔎 نام کی آسان تلاش: انگریزی میں لکھیں تو اردو نام بھی — if ← افتخار، kh ← خاور، im ← عمران (حروفِ علت چھوڑ کر آواز ملانا) */
  var U={'ا':'a','آ':'a','أ':'a','إ':'a','ع':'a','ء':'','ئ':'','ؤ':'','ب':'b','پ':'p','ت':'t','ٹ':'t','ط':'t','ث':'s','س':'s','ص':'s','ج':'j','چ':'C','ح':'h','ہ':'h','ه':'h','ھ':'H','ة':'','ۃ':'','خ':'X','د':'d','ڈ':'d','ذ':'z','ز':'z','ژ':'z','ض':'z','ظ':'z','ر':'r','ڑ':'r','ش':'S','غ':'G','ف':'f','ق':'k','ک':'k','ك':'k','گ':'g','ل':'l','م':'m','ن':'n','ں':'n','و':'w','ی':'y','ي':'y','ى':'y','ے':'y'};
  function snd(w){
    w=w.toLowerCase().replace(/[\u064B-\u0652\u0670]/g,'').replace(/[^a-z0-9\u0600-\u06FF]/g,'');
    w=w.replace(/ہ$/,'').replace(/[\u0600-\u06FF]/g,function(x){return U[x]===undefined?'':U[x];});
    w=w.replace(/kh|kH/g,'X').replace(/ch/g,'C').replace(/sh/g,'S').replace(/gh|gH/g,'G').replace(/ph/g,'f').replace(/H/g,'h').replace(/[qc]/g,'k').replace(/v/g,'w').replace(/x/g,'ks');
    var a=/^[aeiou]/.test(w)?'a':'', r=(a?w.slice(1):w);
    r=r.charAt(0)&&!a?r.charAt(0)+r.slice(1).replace(/[aeiouwy]/g,''):r.replace(/[aeiouwy]/g,'');
    return a+r.replace(/(.)\1+/g,'$1');
  }
  function words(s){ return String(s).toLowerCase().split(/[\s.,\-_()\/]+/).filter(Boolean); }
  /* 0 = نہیں ملا؛ بڑا = بہتر */
  window.ggQuickMatch=function(name,phone,q){
    q=String(q).trim().toLowerCase(); if(!q) return 1;
    var n=String(name).toLowerCase(), W=words(name), Q=words(q);
    if(n.indexOf(q)===0) return 6; if(W.some(function(w){return w.indexOf(q)===0;})) return 5;
    var sW=W.map(snd), sQ=Q.map(snd).filter(Boolean);
    if(sQ.length&&sQ.every(function(k){ return sW.some(function(w){return w.indexOf(k)===0;}); })) return sW[0]&&sW[0].indexOf(sQ[0])===0?4:3;
    if(n.indexOf(q)>=0) return 2;
    return /^\d{3,}$/.test(q)&&String(phone).replace(/\D/g,'').indexOf(q)>=0?1:0;
  };
})();
