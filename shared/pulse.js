/* pulse.js: 閲覧の基本数値（閲覧数・滞在時間・読了）と、試作版ページの感想欄。
   build.mjs が site/<name>/ の各ページへ自動で差し込む。Cookie は使わない。端末内（localStorage / sessionStorage）に匿名の乱数ID（vid=端末、ss=訪問）だけを保存する。個人を特定する情報は取らない。
   data-fb="1" で感想欄を出す（ページ末尾）。data-fb="lab" はアトリエのページ用で、不具合の報告も受け付ける文面になる。ページに [data-fb-item] があれば、どれについてかを選べる。data-end="sel:CSS" / "text:文言" で、その条件が成り立つ最終画面にだけ出す。data-book="1" は絵本（#ending が見えた時だけ感想ボタンを出す）。
   自分の端末では、URL に ?me=1 を付けて一度開く。以後その端末の記録は sid が "me-" で始まる（集計から外せる。記録は残る）。?me=0 で解除。
   経路（ref 列）: ?from= / ?src= / ?utm_source=（+ utm_campaign）があればその値、なければ参照元ホスト、サイト内の移動は internal:<直前のページ>、参照元が無くアプリ内ブラウザ（LINE / Facebook / Instagram / X など）と判る場合は app:<名前>、どれも無ければ direct。
   追加項目: vid（端末ID）/ ss（訪問ID）/ vs（new=初来訪, ret=再訪）/ z（タイムゾーン）/ w（画面幅）/ x（pv=アプリ名, click=押した先, sc=スクロール到達 25・50・75・100）。
   data-lib="1" で最終画面の下部にライブラリへのリンクを出す（表示の条件は感想欄と同じ。絵本は #ending の中）。
   data-like="1" でページ末尾にいいねボタンを出す（data-fb のページも、絵本をのぞき同じ形）。押した人にだけ、ひとこと欄が開く。いいねは click の x=like で届く。
   click は <a> と <button> の押下。data-pulse="名前" を付けると、その名前で記録する。 */
!function(){
  if(window.__pulseLoaded)return;window.__pulseLoaded=!0;
  var EP='https://script.google.com/macros/s/AKfycbwHLV-JUWhJBRUuOBBFRwWafRCzEpHFSLCZGSaJVKbDdpmOG6cVsIotH1AMWc3AzDc1/exec';
  var sc=document.currentScript,FB=!!(sc&&sc.getAttribute('data-fb')),LAB=!!(sc&&sc.getAttribute('data-fb')==='lab'),BOOK=sc&&sc.getAttribute('data-book')==='1',END=(sc&&sc.getAttribute('data-end'))||'',LIKE=!!(sc&&sc.getAttribute('data-like')),LIB=sc&&sc.getAttribute('data-lib')==='1';
  var off=!1,me=!1,q=new URLSearchParams(location.search);
  try{
    if(q.get('me')==='1'||q.get('nopulse')==='1'){localStorage.setItem('pulse_me','1');localStorage.removeItem('pulse_off')}
    if(q.get('me')==='0')localStorage.removeItem('pulse_me');
    me=localStorage.getItem('pulse_me')==='1'||localStorage.getItem('pulse_off')==='1';
  }catch(e){}
  if(/bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent))off=!0;
  function rnd(){return Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4)}
  var sid=(me?'me-':'')+rnd();
  var page=location.pathname,dev=innerWidth<600?'mobile':innerWidth<1000?'tablet':'desktop';
  /* 端末ID（vid）と訪問ID（ss）。初来訪か再訪かは、訪問の最初のページで決めて同じ訪問の間は引き継ぐ */
  var vid='',ssid='',vs='';
  try{
    vid=localStorage.getItem('pulse_vid')||'';var had=!!vid;
    if(!vid){vid='v'+rnd();localStorage.setItem('pulse_vid',vid)}
    ssid=sessionStorage.getItem('pulse_ss')||'';vs=sessionStorage.getItem('pulse_vs')||'';
    if(!ssid){ssid='s'+rnd();vs=had?'ret':'new';sessionStorage.setItem('pulse_ss',ssid);sessionStorage.setItem('pulse_vs',vs)}
  }catch(e){}
  /* アプリ内ブラウザの判定（参照元が取れない LINE などを direct から切り分ける） */
  var ua=navigator.userAgent,app='';
  if(/Messenger/i.test(ua))app='messenger';
  else if(/\bLine\//i.test(ua))app='line';
  else if(/FBAN|FBAV|FB_IAB/.test(ua))app='facebook';
  else if(/Instagram/i.test(ua))app='instagram';
  else if(/Twitter/i.test(ua))app='x';
  else if(/MicroMessenger/i.test(ua))app='wechat';
  else if(/KAKAOTALK/i.test(ua))app='kakao';
  var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  function send(o,beacon){
    if(off||EP.indexOf('http')!==0)return;
    o.p=page;o.s=sid;o.d=dev;o.v=vid;o.ss=ssid;
    var body=JSON.stringify(o);
    try{
      if(beacon&&navigator.sendBeacon&&navigator.sendBeacon(EP,new Blob([body],{type:'text/plain;charset=UTF-8'})))return;
      fetch(EP,{method:'POST',mode:'no-cors',keepalive:!0,headers:{'Content-Type':'text/plain;charset=UTF-8'},body:body}).catch(function(){});
    }catch(e){}
  }
  /* 閲覧 */
  var host='',prev='';try{if(document.referrer){var ru=new URL(document.referrer);host=ru.hostname;prev=ru.pathname}}catch(e){}
  function clean(v){return String(v||'').toLowerCase().replace(/[^a-z0-9_.\-\u3040-\u30ff\u4e00-\u9fff]/g,'').slice(0,40)}
  var tag=clean(q.get('from')||q.get('src')||q.get('utm_source')),camp=clean(q.get('utm_campaign')||q.get('c'));
  var ref;
  if(tag)ref=camp?tag+'/'+camp:tag;
  else if(host&&host===location.hostname)ref='internal:'+prev;
  else ref=host||(app?'app:'+app:'direct');
  send({t:'pv',ref:ref,l:(navigator.language||'').slice(0,5),x:app,z:tz,vs:vs,w:innerWidth});
  /* 滞在（画面に出ている時間だけ数える）とスクロール到達 */
  var vis=0,t0=document.visibilityState==='visible'?Date.now():0,maxSc=0,done=!1,lastSent=-1;
  function tick(){if(t0){vis+=Date.now()-t0;t0=Date.now()}}
  function scPct(){var h=document.documentElement,H=Math.max(h.scrollHeight,document.body?document.body.scrollHeight:0)-innerHeight;return H<=40?0:Math.min(100,Math.round((window.scrollY||h.scrollTop)/H*100))}
  function markDone(){if(done)return;done=!0;tick();send({t:'done',dur:Math.round(vis/1000),sc:maxSc})}
  window.pulseDone=markDone;
  /* ページ独自のアンケートから送る口。t:'fb'（r=評価 0〜5、c=本文）だけを受けつける */
  window.pulseFeedback=function(r,c){send({t:'fb',r:r,c:String(c).slice(0,2000)})};
  var marks={25:0,50:0,75:0,100:0};
  function onScroll(){
    var v=scPct();if(v>maxSc)maxSc=v;
    for(var m in marks)if(!marks[m]&&maxSc>=+m){marks[m]=1;send({t:'sc',x:m})}
    if(!BOOK&&maxSc>=90&&vis+(t0?Date.now()-t0:0)>15000)markDone()
  }
  addEventListener('scroll',onScroll,{passive:!0});
  setInterval(onScroll,5000);
  function leave(){tick();var s=Math.round(vis/1000);if(s<2||s===lastSent)return;lastSent=s;send({t:'leave',dur:s,sc:maxSc},!0)}
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){leave();t0=0}else{t0=Date.now()}});
  addEventListener('pagehide',leave);
  /* クリック: <a> と <button> の押下を、押した先の名前で記録する（感想欄の中は除く） */
  document.addEventListener('click',function(e){
    try{
      var el=e.target&&e.target.closest&&e.target.closest('a,button,[data-pulse]');
      if(!el||el.closest('.pl-wrap,.pl-ov,.pl-open'))return;
      var x=el.getAttribute('data-pulse')||'';
      if(!x&&el.tagName==='A'&&el.href){
        var u=new URL(el.href,location.href);
        x=u.hostname===location.hostname?(u.pathname+u.hash):('ext:'+u.hostname);
      }
      if(!x)x=(el.getAttribute('aria-label')||el.textContent||'').replace(/\s+/g,' ').trim().slice(0,30);
      if(x)send({t:'click',x:x},!0);
    }catch(err){}
  },!0);

  if(!FB&&!LIB&&!LIKE)return;
  /* 感想欄（FB）とライブラリへのリンク（LIB） */
  var css=document.createElement('style');
  css.textContent=':root{--pl-bg:rgba(255,255,255,.96);--pl-fg:#1a1a1a;--pl-sub:#5b5b5b;--pl-bd:rgba(0,0,0,.16);--pl-in:#fff;--pl-ac:#1a1a1a;--pl-acfg:#fff;--pl-star:#c9c9c9;--pl-on:#d99a1c;--pl-hot:#d6336c}'+
  '@media (prefers-color-scheme:dark){:root{--pl-bg:rgba(34,34,38,.96);--pl-fg:#f2f2f2;--pl-sub:#b5b5b5;--pl-bd:rgba(255,255,255,.24);--pl-in:#1c1c1f;--pl-ac:#f2f2f2;--pl-acfg:#111;--pl-star:#5a5a5a;--pl-on:#f0b53c;--pl-hot:#ff7aa5}}'+
  '.pl-wrap{position:relative;z-index:2147482500;display:flex;justify-content:center;padding:36px 16px 4px}'+
  '.pl-card{box-sizing:border-box;width:min(100%,460px);background:var(--pl-bg);color:var(--pl-fg);border:1px solid var(--pl-bd);border-radius:14px;padding:18px 18px 16px;text-align:left;font:400 13.5px/1.75 -apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans JP",sans-serif}'+
  '.pl-card p{margin:0 0 10px;color:var(--pl-fg)}'+
  '.pl-stars{display:flex;gap:2px;margin:0 0 10px}'+
  '.pl-stars button{all:unset;cursor:pointer;font-size:26px;line-height:1;padding:4px 5px;color:var(--pl-star);-webkit-tap-highlight-color:transparent}'+
  '.pl-stars button.on{color:var(--pl-on)}'+
  '.pl-stars button:focus-visible,.pl-send:focus-visible{outline:2px solid var(--pl-on);outline-offset:2px}'+
  '.pl-card textarea{box-sizing:border-box;display:block;width:100%;min-height:76px;resize:vertical;border:1px solid var(--pl-bd);border-radius:10px;background:var(--pl-in);color:var(--pl-fg);padding:9px 11px;font:inherit;font-size:16px;line-height:1.6}'+
  '.pl-sel{box-sizing:border-box;display:block;width:100%;height:46px;margin:0 0 10px;border:1px solid var(--pl-bd);border-radius:10px;background:var(--pl-in);color:var(--pl-fg);padding:0 10px;font:inherit;font-size:16px}'+
  '.pl-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px}'+
  '.pl-note{font-size:11px;color:var(--pl-sub);line-height:1.5}'+
  '.pl-send{all:unset;box-sizing:border-box;cursor:pointer;flex:none;background:var(--pl-ac);color:var(--pl-acfg);font-weight:600;font-size:13px;line-height:1;padding:11px 18px;border-radius:10px}'+
  '.pl-send[disabled]{opacity:.4;cursor:default}'+
  '.pl-open{display:none;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(116px + env(safe-area-inset-bottom));z-index:2147482000;border:1px solid rgba(128,128,128,.32);background:transparent;color:#80808a;cursor:pointer;font:400 12px/1 -apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans JP",sans-serif;padding:11px 16px;border-radius:12px;white-space:nowrap}'+
  '@media (prefers-color-scheme:dark){.pl-open{color:#9a9aa4}}'+
  '.pl-ov{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.6);display:none;align-items:center;justify-content:center;padding:16px}.pl-ov.on{display:flex}'+
  '.pl-lib{position:relative;z-index:2147482500;text-align:center;padding:26px 16px 0;font:400 12px/1.6 -apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans JP",sans-serif}'+
  '.pl-lib a{color:inherit;opacity:.78;text-decoration:underline;text-underline-offset:3px;padding:8px 6px}'+
  '#ending .pl-lib{padding:0}'+
  '.pl-card.pl-like{padding:4px 0;background:transparent;border:0;box-shadow:none}'+
  '.pl-lrow{display:flex;align-items:center;justify-content:center;gap:18px;flex-wrap:wrap}'+
  '.pl-heart{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 15px;border:1px solid var(--pl-bd);border-radius:999px;font-weight:400;font-size:12.5px;line-height:1;color:var(--pl-sub);-webkit-tap-highlight-color:transparent}'+
  '.pl-heart span{font-size:15px;line-height:1;color:var(--pl-sub)}.pl-heart b{font-weight:400}'+
  '.pl-heart[aria-pressed="true"]{border-color:var(--pl-hot)}.pl-heart[aria-pressed="true"] span{color:var(--pl-hot)}'+
  '.pl-more{all:unset;cursor:pointer;font-size:12px;color:var(--pl-sub);text-decoration:underline;text-underline-offset:3px;padding:14px 2px}'+
  '.pl-heart:focus-visible,.pl-more:focus-visible{outline:2px solid var(--pl-on);outline-offset:2px}'+
  '.pl-form{margin-top:12px}.pl-form[hidden]{display:none}.pl-like .pl-form textarea{min-height:60px}'+
  '@media (prefers-reduced-motion:no-preference){.pl-heart[aria-pressed="true"] span{animation:pl-pop .32s ease-out}}@keyframes pl-pop{0%{transform:scale(.6)}60%{transform:scale(1.3)}100%{transform:scale(1)}}'+
  '@media print{.pl-wrap,.pl-open,.pl-ov,.pl-lib{display:none!important}}';
  document.head.appendChild(css);

  function card(){
    var c=document.createElement('div');c.className='pl-card';
    var items=LAB?[].map.call(document.querySelectorAll('[data-fb-item]'),function(x){return x.getAttribute('data-fb-item')}):[];
    if(LAB)c.id='fb';
    c.innerHTML='<p>'+(LAB?'制作中のものです。感想や、動かないところ、表示のおかしなところをお知らせください。':'試作版をご覧いただき、ありがとうございます。感想をひとこといただけると、改善の助けになります。')+'</p>'+
      (items.length?'<select class="pl-sel" aria-label="どれについてか"><option value="">どれについてですか（任意）</option>'+items.map(function(n){return '<option>'+n+'</option>'}).join('')+'</select>':'')+
      '<div class="pl-stars" role="radiogroup" aria-label="評価（5段階）"></div>'+
      '<textarea aria-label="感想" maxlength="2000" placeholder="'+'感じたこと、気づいた点など'+'"></textarea>'+
      '<div class="pl-row"><span class="pl-note">匿名で届きます。</span><button type="button" class="pl-send" disabled>送る</button></div>';
    var stars=c.querySelector('.pl-stars'),ta=c.querySelector('textarea'),btn=c.querySelector('.pl-send'),sel=c.querySelector('.pl-sel'),r=0;
    function paint(){[].forEach.call(stars.children,function(b,i){b.className=i<r?'on':'';b.setAttribute('aria-checked',i+1===r?'true':'false')});btn.disabled=!(r||ta.value.trim())}
    for(var i=1;i<=5;i++)(function(n){var b=document.createElement('button');b.type='button';b.textContent='★';b.setAttribute('role','radio');b.setAttribute('aria-label',n+' / 5');b.addEventListener('click',function(e){e.stopPropagation();r=r===n?0:n;paint()});stars.appendChild(b)})(i);
    ta.addEventListener('input',paint);
    ['click','keydown','keyup','touchstart','touchend','pointerdown','pointerup','mousedown','mouseup'].forEach(function(ev){c.addEventListener(ev,function(e){e.stopPropagation()})});
    btn.addEventListener('click',function(){
      if(btn.disabled)return;
      var was=off;off=!1;send({t:'fb',r:r,c:(sel&&sel.value?'['+sel.value+'] ':'')+ta.value.trim()});off=was;
      c.innerHTML='<p style="margin:0">ありがとうございます。受け取りました。</p>';
    });
    paint();return c;
  }
  /* いいねボタン。押した人にだけ、ひとこと欄が開く。「感想を送る」からも同じ欄が開く。見た目は控えめに（枠なし・小さめ）、否定の語は画面に出さない（2027-01-01 本人指示）。
     いいねは t:'click' x:'like'（一つのページにつき端末ごとに一回。集計はこちらで数える）と、t:'fb' r=5 c='［いいね］'（受け口がすぐメールで知らせる）の二つで届く。
     ひとことは t:'fb'（いいねの後は r=5 で本文の頭に ［いいね］、「感想を送る」からは r=0）で届く */
  function likeUnit(){
    var c=document.createElement('div');c.className='pl-card pl-like';if(LAB)c.id='fb';
    var key='pulse_like:'+page,liked=!1;try{liked=localStorage.getItem(key)==='1'}catch(e){}
    var items=LAB?[].map.call(document.querySelectorAll('[data-fb-item]'),function(x){return x.getAttribute('data-fb-item')}):[];
    c.innerHTML='<div class="pl-lrow"><button type="button" class="pl-heart" aria-pressed="false"><span aria-hidden="true">♡</span><b>いいね</b></button>'+
      '<button type="button" class="pl-more">'+'感想を送る'+'</button></div>'+
      '<div class="pl-form" hidden><p class="pl-ask"></p>'+
      (items.length?'<select class="pl-sel" aria-label="どれについてか"><option value="">どれについてですか（任意）</option>'+items.map(function(n){return '<option>'+n+'</option>'}).join('')+'</select>':'')+
      '<textarea aria-label="ひとこと" maxlength="2000"></textarea>'+
      '<div class="pl-row"><span class="pl-note">匿名で届きます。</span><button type="button" class="pl-send" disabled>送る</button></div></div>';
    var heart=c.querySelector('.pl-heart'),ico=heart.querySelector('span'),more=c.querySelector('.pl-more'),form=c.querySelector('.pl-form'),ask=c.querySelector('.pl-ask'),ta=c.querySelector('textarea'),btn=c.querySelector('.pl-send'),sel=c.querySelector('.pl-sel');
    function paint(){heart.setAttribute('aria-pressed',liked?'true':'false');ico.textContent=liked?'♥':'♡';btn.disabled=!ta.value.trim()}
    function open(byLike){
      ask.textContent=byLike?'ありがとうございます。よければ、ひとこと。':'感想をお聞かせください。';
      ta.placeholder=byLike?'よかった点、心に残ったことなど':'感じたこと、気づいた点など';
      form.hidden=!1;more.style.display='none';
    }
    heart.addEventListener('click',function(){
      if(!liked){liked=!0;try{localStorage.setItem(key,'1')}catch(e){}send({t:'click',x:'like'},!0);send({t:'fb',r:5,c:'［いいね］'})}
      paint();if(form.hidden)open(!0);
    });
    more.addEventListener('click',function(){open(liked);try{ta.focus()}catch(e){}});
    ta.addEventListener('input',paint);
    ['click','keydown','keyup','touchstart','touchend','pointerdown','pointerup','mousedown','mouseup'].forEach(function(ev){c.addEventListener(ev,function(e){e.stopPropagation()})});
    btn.addEventListener('click',function(){
      if(btn.disabled)return;
      var was=off;off=!1;send({t:'fb',r:liked?5:0,c:(liked?'［いいね］':'')+(sel&&sel.value?'['+sel.value+'] ':'')+ta.value.trim()});off=was;
      form.innerHTML='<p style="margin:0">ありがとうございます。受け取りました。</p>';
    });
    c.openForm=function(){open(liked)};
    paint();return c;
  }
  function libLink(){
    var d=document.createElement('div');d.className='pl-lib';
    d.innerHTML='<a href="/societalstrategy/" data-pulse="library">社会戦略コンテンツのライブラリ →</a>';
    return d;
  }
  function mount(){
    if(BOOK){
      var end=document.getElementById('ending');
      if(LIB&&end)end.appendChild(libLink());
      if(!FB)return;
      var ob=document.createElement('button');ob.type='button';ob.className='pl-open';ob.textContent='感想を送る';
      var ov=document.createElement('div');ov.className='pl-ov';ov.appendChild(card());
      ov.addEventListener('click',function(e){e.stopPropagation();if(e.target===ov)ov.className='pl-ov'});
      ob.addEventListener('click',function(e){e.stopPropagation();ov.className='pl-ov on'});
      document.body.appendChild(ob);document.body.appendChild(ov);
      var sync=function(){var on=end&&getComputedStyle(end).display!=='none';ob.style.display=on?'inline-block':'none';if(on)markDone()};
      if(end)new MutationObserver(sync).observe(end,{attributes:!0,attributeFilter:['style','class']});
      sync();
    }else{
      var els=[];
      var lk=null;if(FB||LIKE){var w=document.createElement('div');w.className='pl-wrap';lk=likeUnit();w.appendChild(lk);els.push(w)}
      if(LIB)els.push(libLink());
      /* data-end="sel:CSS" または "text:文言" があれば、最終画面になるまで隠す（画面が切り替わる診断用） */
      if(END){
        var chk=function(){var ok=!1;try{ok=END.indexOf('sel:')===0?!!document.querySelector(END.slice(4)):document.body.innerText.indexOf(END.slice(5))>=0}catch(e){}els.forEach(function(x){x.style.display=ok?'':'none'})};
        els.forEach(function(x){x.style.display='none'});
        new MutationObserver(chk).observe(document.body,{childList:!0,subtree:!0,attributes:!0,characterData:!0});
        setInterval(chk,1000);chk();
      }
      var foot=document.querySelector('.qrs-foot');
      els.forEach(function(x){
        if(x.className==='pl-lib'){ /* 共有ボタンの下に小さく置く */
          x.style.paddingTop='0';x.style.paddingBottom='calc(28px + env(safe-area-inset-bottom))';
          if(foot&&foot.parentNode){foot.style.paddingBottom='10px';foot.parentNode.insertBefore(x,foot.nextSibling)}else document.body.appendChild(x);
        }else if(foot&&foot.parentNode)foot.parentNode.insertBefore(x,foot);else document.body.appendChild(x);
      });
      if(LAB&&location.hash==='#fb'){var t=document.getElementById('fb');if(t){if(lk)lk.openForm();t.scrollIntoView({block:'center'})}}
    }
  }
  if(document.readyState==='complete')setTimeout(mount,0);else addEventListener('load',function(){setTimeout(mount,0)});
}();
