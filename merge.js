/* 🔗 GG#070 (مالک کا حکم، 23 دسمبر 2026 «دونوں کھاتے ایک کر دیں»): پرانے پتے (github.io/DG) اور نئے پتے (pbt-ggkhata.pages.dev) کے کھاتے ملانا۔
   home.js نئے پتے پر، ایپ چلنے سے پہلے، بلاتا ہے۔ یہاں کچھ لکھا نہیں جاتا — صرف فیصلہ۔ old / cur = {کلید: متن}؛ base = پچھلی بار پرانے پتے کے id (یا null)
   اصول: دونوں میں سب سے آخری مشترک id = وہ وقت جب کھاتے الگ ہوئے۔ اس کے بعد
   • پرانے میں نئی انٹری ہو → پرانا (اصل ایپ والا) پورا رہتا ہے؛ صرف نئے پتے کی بعد والی انٹریاں مالک کو دکھائی جاتی ہیں (وہ خود ٹک کریں)
   • پرانے میں کچھ نیا نہ ہو → نیا پتہ جیسا ہے ویسا ہی رہتا ہے */
(function(){
  var P='DGKB::', REC=P+'easyKhataData', HOME=P+'dgHomeExp', Q=P+'dgQuickQ';
  function arr(s){ var a=null; try{ a=JSON.parse(s||'null'); }catch(e){ throw new Error('خراب ڈیٹا'); } if(a===null) return []; if(!Array.isArray(a)) throw new Error('خراب ڈیٹا'); return a; }
  function obj(s){ var o=null; try{ o=JSON.parse(s||'null'); }catch(e){ throw new Error('خراب ڈیٹا'); } return o&&typeof o==='object'?o:{}; }
  function set(a){ var m=new Map(); a.forEach(function(x){ m.set(String(x.id),x); }); return m; }
  /* ہر چیز ایک ہی شکل میں: ویجٹ کی پرچی {k,id,…} — index.html کا _ggQuickTake یہی پڑھتا ہے */
  function items(ls){
    var h=obj(ls[HOME]), b=h.budget||{};
    return { rec:arr(ls[REC]).map(function(r){ return {k:'rec',id:r.id,rec:r}; }),
      exp:(h.entries||[]).map(function(e){ return {k:'exp',id:e.id,e:e}; }), inc:(b.adds||[]).map(function(a){ return {k:'inc',id:a.id,add:a}; }), bud:(b.from||'')+'|'+(b.to||'') };
  }
  function same(it){ var x=it.rec||it.e||it.add; return [it.k,String(x.name||'').trim(),x.type||'',x.amount,x.date||''].join('|'); }
  window.ggMergePlan=function(old,cur,base){
    var O=items(old), N=items(cur), ids=O.rec.concat(O.exp,O.inc).map(function(x){ return String(x.id); });
    if(base){ /* پہلے ملا چکے: صرف وہ انٹریاں جو اس کے بعد پرانے پتے پر لکھی گئیں */
      var seen=new Set(base), q=[];
      ['rec','exp','inc'].forEach(function(k){ var have=set(N[k]); O[k].forEach(function(x){ if(!seen.has(String(x.id))&&!have.has(String(x.id))) q.push(x); }); });
      return {win:'new',queue:q,note:null,base:base.concat(q.map(function(x){ return String(x.id); }))};
    }
    var late={o:0}, pick=[], dup=[], diff=[], cnt=new Map();
    ['rec','exp','inc'].forEach(function(k){
      var o=set(O[k]), n=set(N[k]), split=0;
      o.forEach(function(v,id){ if(!n.has(id)) return; if(+id>split) split=+id; if(same(v)!==same(n.get(id))) diff.push({old:v,cur:n.get(id)}); });
      var oNew=O[k].filter(function(x){ return !n.has(String(x.id))&&+x.id>split; }), nNew=N[k].filter(function(x){ return !o.has(String(x.id))&&+x.id>split; });
      late.o+=oNew.length; oNew.forEach(function(x){ var s=same(x); cnt.set(s,(cnt.get(s)||0)+1); });
      nNew.forEach(function(x){ if(k==='inc'&&O.bud!==N.bud){ dup.push(Object.assign({why:'bud'},x)); return; } var s=same(x), c=cnt.get(s)||0; if(c){ cnt.set(s,c-1); dup.push(x); } else pick.push(x); });
    });
    if(!late.o&&(N.rec.length||!O.rec.length)) return {win:'new',queue:[],note:diff.length?{pick:[],dup:[],diff:diff,kept:'cur'}:null,base:ids};
    return {win:'old',queue:[],note:pick.length||dup.length||diff.length?{pick:pick,dup:dup,diff:diff,kept:'old'}:null,base:ids};
  };
  window.GG_MERGE_KEYS={Q:Q,NOTE:P+'ggMergeNote',SNAP:P+'ggPreMerge',REC:REC,HOME:HOME};
})();
