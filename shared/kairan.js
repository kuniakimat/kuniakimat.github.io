/* kairan.js: 紹介・回覧のモーダル（試作）。読んだ人が、紹介文とリンクを10秒で持ち出せるようにする。
   使い方: <script src="/shared/kairan.js" data-set="3charts|library|profile" defer></script>
   開く: [data-kairan="one|group|agenda|intro"]（任意で data-kairan-v="0|1"、data-kairan-anchor="chart2"）を押す。
        共通の共有ボタン（qr-share.js の .qrs-btn / .qrs-foot）も、このモーダルを開く。QRとURLコピーは中に残る。
   送信はしない。文面は端末の中で編集し、コピーか端末の共有シートへ渡すだけ。
   計測: ボタンに data-pulse を付けてあり pulse.js が押下を数える。リンクには ?from=k1|k2|k3|k4 を付ける（誰が誰に送ったかは記録しない）。
   文面は window.KAIRAN_TEXT で上書きできる。ここにある文面はすべて案（松村さんの了承前）。 */
(function(){
  if(window.__kairanLoaded)return;window.__kairanLoaded=true;
  var sc=document.currentScript,SET=(sc&&sc.getAttribute('data-set'))||'3charts';
  var U={c:'https://kuniakimat.com/3charts/',r:'https://kuniakimat.com/report/',l:'https://kuniakimat.com/societalstrategy/',p:'https://kuniakimat.com/'};
  function tag(u,k,a){return u.indexOf('https://kuniakimat.com/')===0?u+'?from='+k+(a?'#'+a:''):u}
  var T=window.KAIRAN_TEXT||{
    head:'紹介する',
    ask:'ご関心を持たれそうな方へ紹介頂ければ幸いです。',
    permit:'公開ページは、自由にご紹介いただけます。',
    modes:[
      {id:'one',k:'k1',label:'一人に送る',hint:'読んでほしい人へ。LINEやメールに貼れる一言とリンク',link:'c',v:[
        {n:'ひとこと添えて',t:'日本の成長と幸福について、興味深いデータがまとまっています。3分で読めるので、ぜひ見てみてください。\n{c}'},
        {n:'問題意識を添えて',t:'日本はなぜ、成長でも幸福でも伸び悩んでいるのか。世界のデータから考えた面白い資料です。特に2枚目のチャートが印象的でした。\n{c}'}]},
      {id:'group',k:'k2',label:'回覧する',hint:'社内やグループに流す案内文とリンク',link:'c',v:[
        {n:'回覧',t:'日本の成長と幸福を両立させる条件を、国際比較データで考察した資料です。私たちの仕事や社会のあり方を考える材料として、共有させてください。まず3分の概要から。\n{c}'}]},
      {id:'agenda',k:'k4',label:'議題にする',hint:'勉強会や会合に出す誘い文と、話し合う三つの問い',link:'c',v:[
        {n:'議題',t:'次の集まりで、この3枚のチャートについて話してみませんか。約3分で読めます。\n{c}\n\n話し合う問い\n・成長と幸福は、両立できるのか\n・日本の熱意はなぜ下がり続けたのか\n・仕事観は、どうすれば変えられるのか'}]},
      {id:'intro',k:'k3',label:'レポート・著者を紹介',hint:'深く読みたい人へ。レポートやプロフィールの案内文',link:'r',v:[
        {n:'レポート',link:'r',t:'日本の成長と幸福の現状から、再興に向けた道筋を考察した社会戦略レポートです。国際比較データで多角的に分析されています。\nレポート（163頁）：{r}\n3分の概要：{c}'},
        {n:'著者',link:'p',t:'社会戦略フォーラム発起人の松村有晃氏は、民間で培ったデータ分析を社会課題に適用し、日本の成長と幸福の道筋を考察しています。プロフィールと資料・動画はこちらです。\n{p}'}]}
    ]};
  var START={ '3charts':['one',0], library:['intro',0], profile:['intro',1] }[SET]||['one',0];
  var forceLight=(function(){var m=document.querySelector('meta[name="color-scheme"]');return m&&/^\s*light\s*$/.test(m.getAttribute('content')||'')})();

  var css=''
  +'.kr-ov{--kb:#fff;--kp:#f3f5f4;--ki:#111;--ks:#4a5357;--kl:#cfd5d2;--ka:#134e3a;--ko:#fff;position:fixed;inset:0;z-index:2147483002;background:rgba(0,0,0,.6);display:none;align-items:center;justify-content:center;padding:16px;font:15px/1.7 "Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif;-webkit-tap-highlight-color:transparent}'
  +'@media (prefers-color-scheme:dark){.kr-ov:not(.kr-light){--kb:#161c1a;--kp:#222b28;--ki:#eef2f0;--ks:#b4c0bb;--kl:#3b4843;--ka:#8fd3b6;--ko:#0c1a14}}'
  +'.kr-ov.on{display:flex}.kr-ov *{box-sizing:border-box}'
  +'.kr-card{background:var(--kb);color:var(--ki);width:min(100%,520px);max-height:calc(100dvh - 32px);overflow:auto;border-radius:16px;padding:22px 20px 18px;box-shadow:0 12px 44px rgba(0,0,0,.4);text-align:left}'
  +'.kr-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}'
  +'.kr-h{margin:0;font:800 21px/1.5 "Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif}'
  +'.kr-x{flex:none;width:40px;height:40px;margin:-8px -8px 0 0;border:0;background:none;color:var(--ks);font-size:24px;line-height:1;cursor:pointer;border-radius:10px}'
  +'.kr-modes{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0}'
  +'.kr-modes button{font:inherit;font-size:14px;font-weight:700;padding:8px 14px;border-radius:99px;border:1.5px solid var(--kl);background:var(--kb);color:var(--ki);cursor:pointer}'
  +'.kr-modes button[aria-pressed=true]{border-color:var(--ka);background:var(--ka);color:var(--ko)}'
  +'.kr-hint{margin:10px 0 0;font-size:13.5px;color:var(--ks)}'
  +'.kr-vs:empty{margin:6px 0 0}'
  +'.kr-vs{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 8px}'
  +'.kr-vs button{font:inherit;font-size:13px;padding:5px 12px;border-radius:99px;border:1px solid var(--kl);background:var(--kb);color:var(--ks);cursor:pointer}'
  +'.kr-vs button[aria-pressed=true]{background:var(--ka);border-color:var(--ka);color:var(--ko);font-weight:700}'
  +'.kr-lab{display:block;font-size:12.5px;color:var(--ks);margin:0 0 4px}'
  +'.kr-ta{display:block;width:100%;min-height:148px;resize:vertical;font:inherit;font-size:16px;line-height:1.75;padding:12px;border-radius:10px;border:1.5px solid var(--kl);background:var(--kp);color:var(--ki)}'
  +'.kr-ta:focus-visible,.kr-card button:focus-visible{outline:3px solid var(--ka);outline-offset:2px}'
  +'.kr-main{display:block;width:100%;margin:12px 0 0;font:inherit;font-weight:700;font-size:16px;padding:13px 16px;border-radius:99px;border:0;background:var(--ka);color:var(--ko);cursor:pointer}'
  +'.kr-sub{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0}'
  +'.kr-sub button{flex:1 1 auto;font:inherit;font-size:14px;padding:9px 12px;border-radius:99px;border:1.5px solid var(--kl);background:var(--kb);color:var(--ki);cursor:pointer}'
  +'.kr-msg{min-height:1.7em;margin:8px 0 0;font-size:13.5px;color:var(--ka);font-weight:700}'
  +'.kr-qr{display:none;margin:6px auto 0;max-width:240px;text-align:center}.kr-qr.on{display:block}'
  +'.kr-qr .kr-code{background:#fff;padding:10px;border-radius:10px;border:1px solid #ddd}.kr-qr svg{display:block;width:100%;height:auto;shape-rendering:crispEdges}'
  +'.kr-qr p{margin:6px 0 0;font-size:11.5px;color:var(--ks);word-break:break-all;line-height:1.4}'
  +'.kr-permit{margin:10px 0 0;font-size:12.5px;color:var(--ks)}'
  +'@media (max-width:560px){.kr-ov{align-items:flex-end;padding:0}.kr-card{width:100%;border-radius:18px 18px 0 0;max-height:92dvh;padding-bottom:calc(18px + env(safe-area-inset-bottom))}}'
  +'.kr-inline{display:inline-flex;align-items:center;gap:8px;font:inherit;font-size:14px;font-weight:700;line-height:1.4;padding:9px 16px;border-radius:99px;border:1.5px solid var(--accent,#134e3a);background:transparent;color:var(--accent,#134e3a);cursor:pointer}'
  +'.kr-inline:focus-visible{outline:3px solid var(--accent,#134e3a);outline-offset:3px}'
  +'.kr-fig{margin:12px 0 0!important;text-align:right}'
  +'.kr-block{margin:48px 0 0;padding:24px 0 0;border-top:1px solid var(--line,#d2d6d9)}.kr-block h2{margin:0 0 14px;padding:0;border:0;font:800 22px/1.5 "Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif}'
  +'.kr-acts{display:grid;gap:10px}.kr-act{display:block;width:100%;text-align:left;font:inherit;line-height:1.5;padding:12px 16px;border-radius:12px;border:1.5px solid var(--accent,#134e3a);background:transparent;color:var(--accent,#134e3a);cursor:pointer}.kr-act b{display:block;font-size:15.5px}.kr-act span{display:block;font-size:13px;color:var(--sub,#3d454a)}.kr-act:focus-visible{outline:3px solid var(--accent,#134e3a);outline-offset:3px}'
  +'@media (min-width:640px){.kr-acts{grid-template-columns:1fr 1fr}}'
  +'.kr-pdf{margin:12px 0 0!important;font-size:13.5px;line-height:1.8;color:var(--sub,#3d454a)}'
  +'.kr-ask{margin:0 0 14px;font-size:15px;line-height:1.8;color:var(--sub,#3d454a)}'
  +'.qrs-foot.kr-foot{flex-direction:column;align-items:center;gap:12px}.qrs-foot .kr-fask{margin:0;font:400 13px/1.7 -apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans JP",sans-serif;color:var(--qrs-fg);text-align:center}'
  +'@media print{.kr-inline,.kr-fig,.kr-block{display:none!important}}'
  +'@media print{.kr-ov{display:none!important}}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  var ov=document.createElement('div');ov.className='kr-ov'+(forceLight?' kr-light':'');
  ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','kr-h');
  ov.innerHTML='<div class="kr-card"><div class="kr-top"><h2 class="kr-h" id="kr-h"></h2><button type="button" class="kr-x" aria-label="閉じる">×</button></div>'
    +'<div class="kr-modes" role="group" aria-label="紹介のしかた"></div><p class="kr-hint"></p><div class="kr-vs" role="group" aria-label="文面の種類"></div>'
    +'<label class="kr-lab" for="kr-ta">紹介文（自由に書き換えられます）</label><textarea class="kr-ta" id="kr-ta"></textarea>'
    +'<button type="button" class="kr-main" data-pulse="kairan-copy">紹介文とリンクをコピー</button>'
    +'<div class="kr-sub"><button type="button" class="kr-share" data-pulse="kairan-share">共有する</button><button type="button" class="kr-link" data-pulse="kairan-link">リンクだけコピー</button><button type="button" class="kr-qrb" data-pulse="kairan-qr" aria-expanded="false">QRコード</button></div>'
    +'<p class="kr-msg" role="status" aria-live="polite"></p><div class="kr-qr"><div class="kr-code"></div><p></p></div><p class="kr-permit"></p></div>';
  var $=function(s){return ov.querySelector(s)},ta=$('.kr-ta'),msg=$('.kr-msg'),qr=$('.kr-qr');
  $('.kr-h').textContent=T.head;$('.kr-permit').textContent=T.permit||'';
  var cur={m:0,v:0,a:''},opener=null,touched=false;
  function mode(){return T.modes[cur.m]}
  function vari(){return mode().v[cur.v]||mode().v[0]}
  function link(){var m=mode(),key=vari().link||m.link;return tag(U[key],m.k,key==='c'?cur.a:'')}
  function text(){var m=mode();return vari().t.replace(/\{([crlp])\}/g,function(_,x){return tag(U[x],m.k,x==='c'?cur.a:'')})}
  function say(s){msg.textContent=s;clearTimeout(say.t);say.t=setTimeout(function(){msg.textContent=''},2600)}
  function paint(keep){
    var ms=$('.kr-modes'),vs=$('.kr-vs');ms.innerHTML='';vs.innerHTML='';
    T.modes.forEach(function(m,i){var b=document.createElement('button');b.type='button';b.textContent=m.label;b.setAttribute('aria-pressed',i===cur.m);b.setAttribute('data-pulse','kairan-mode-'+m.id);
      b.onclick=function(){cur.m=i;cur.v=0;cur.a='';touched=false;paint()};ms.appendChild(b)});
    $('.kr-hint').textContent=mode().hint||'';
    if(mode().v.length>1)mode().v.forEach(function(v,i){var b=document.createElement('button');b.type='button';b.textContent=v.n;b.setAttribute('aria-pressed',i===cur.v);
      b.onclick=function(){cur.v=i;cur.a='';touched=false;paint()};vs.appendChild(b)});
    if(!keep||!touched)ta.value=text();
    if(qr.classList.contains('on'))drawQr();
  }
  ta.addEventListener('input',function(){touched=true});
  function copy(s,ok){
    function fallback(){
      var prev=ta.value,isTa=(s===ta.value);if(!isTa)ta.value=s;ta.focus();ta.select();try{ta.setSelectionRange(0,s.length)}catch(e){}
      var done=false;try{done=document.execCommand('copy')}catch(e){}
      if(!isTa)ta.value=prev;
      if(done)say(ok);else{ta.focus();ta.select();say('文面を選択しました。長押し（または Ctrl+C）でコピーしてください。')}
    }
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(function(){say(ok)},fallback);else fallback();
  }
  $('.kr-main').onclick=function(){copy(ta.value,'コピーしました。メッセージに貼り付けて送れます。')};
  $('.kr-link').onclick=function(){copy(link(),'リンクをコピーしました。')};
  var sb=$('.kr-share');if(!navigator.share)sb.style.display='none';
  sb.onclick=function(){navigator.share({text:ta.value}).catch(function(e){if(e&&e.name==='AbortError')return;copy(ta.value,'共有を開けなかったので、コピーしました。')})};
  function drawQr(){var u=link();try{var q=window.__qrsLib(0,'M');q.addData(u);q.make();qr.querySelector('.kr-code').innerHTML=q.createSvgTag({cellSize:8,margin:0,scalable:true})}catch(e){qr.querySelector('.kr-code').textContent=''}
    qr.querySelector('p').textContent=u.replace(/^https?:\/\//,'')}
  var qb=$('.kr-qrb');if(!window.__qrsLib)qb.style.display='none';
  qb.onclick=function(){var on=!qr.classList.contains('on');qr.classList.toggle('on',on);qb.setAttribute('aria-expanded',on);if(on){drawQr();qr.scrollIntoView({block:'nearest'})}};
  function open(id,v,a){
    var i=-1;T.modes.forEach(function(m,j){if(m.id===id)i=j});
    cur.m=i<0?0:i;cur.v=+v||0;cur.a=a||'';touched=false;qr.classList.remove('on');qb.setAttribute('aria-expanded','false');
    if(window.__qrsLib)qb.style.display='';
    opener=document.activeElement;paint();ov.classList.add('on');document.documentElement.style.overflow='hidden';$('.kr-main').focus({preventScroll:true});
    try{history.pushState({kairan:1},'')}catch(e){}
  }
  function close(fromPop){
    if(!ov.classList.contains('on'))return;ov.classList.remove('on');document.documentElement.style.overflow='';
    if(!fromPop){try{if(history.state&&history.state.kairan)history.back()}catch(e){}}
    if(opener&&opener.focus)opener.focus({preventScroll:true});
  }
  window.addEventListener('popstate',function(){close(true)});
  $('.kr-x').onclick=function(){close()};
  ov.addEventListener('click',function(e){if(e.target===ov)close()});
  ov.addEventListener('keydown',function(e){
    if(e.key==='Escape'){e.stopPropagation();close();return}
    if(e.key!=='Tab')return;
    var f=[].filter.call(ov.querySelectorAll('button,textarea'),function(x){return x.offsetParent!==null});if(!f.length)return;
    var a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
  });
  /* 開くきっかけ: data-kairan の要素と、既存の共有ボタン */
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest&&e.target.closest('[data-kairan]');
    if(t){e.preventDefault();open(t.getAttribute('data-kairan'),t.getAttribute('data-kairan-v'),t.getAttribute('data-kairan-anchor'));return}
    var q=e.target&&e.target.closest&&e.target.closest('.qrs-btn,.qrs-foot button,.qrs-book');
    if(q){e.preventDefault();e.stopImmediatePropagation();open(START[0],START[1],'');if(window.__qrsLib){qr.classList.add('on');qb.setAttribute('aria-expanded','true');drawQr();setTimeout(function(){qr.scrollIntoView({block:'nearest'})},60)}}
  },true);
  /* 最下部の共有ボタン: 一言を添え、名前を「紹介する」に。data-foot="plain" のページは一言を足さない（同じ文を本文の終わりに置いてあるため） */
  var FOOT=(sc&&sc.getAttribute('data-foot'))||'ask';
  function foot(){var f=document.querySelector('.qrs-foot');if(!f||f.classList.contains('kr-foot'))return;var b=f.querySelector('button');if(!b)return;
    f.classList.add('kr-foot');var svg=b.querySelector('svg');b.textContent='ページを紹介する';if(svg)b.insertBefore(svg,b.firstChild);b.setAttribute('data-pulse','kairan-open-foot');
    if(FOOT!=='plain'&&T.ask){var q=document.createElement('p');q.className='kr-fask';q.textContent=T.ask;f.insertBefore(q,b)}}
  window.addEventListener('load',function(){foot();setTimeout(foot,400)});
  function mount(){document.body.appendChild(ov)}
  if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);
  window.kairanOpen=open;
})();
