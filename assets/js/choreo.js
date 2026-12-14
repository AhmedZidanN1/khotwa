/* ===== choreography v3 ===== */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce) return;
  function raf(fn){var r=null;return function(){if(!r)r=requestAnimationFrame(function(){r=null;fn()})}}
  var rows=[],mark=null,split=false;

  /* --- style --- */
  if(!document.getElementById('azxstyle')){
    var st=document.createElement('style'); st.id='azxstyle';
    st.textContent=
      '.azx{position:fixed;pointer-events:none;z-index:9;transition:opacity .3s}'+
      '.azx i{position:absolute;left:0;top:0;overflow:hidden;will-change:transform}'+
      '.azx i img{position:absolute;left:0;top:0;object-fit:contain}'+
      '.azsec{will-change:transform,opacity}';
    document.head.appendChild(st);
  }

  /* --- exploded product inside the grid --- */
  var boxes={}, active={};   /* rowIndex -> {card,img,g} */
  function boxFor(k){
    if(boxes[k]) return boxes[k];
    var b=document.createElement('div'); b.className='azx'; b.style.opacity='0';
    for(var i=0;i<3;i++){var s=document.createElement('i');s.style.clipPath='inset('+(i*33.334)+'% 0 '+(100-(i+1)*33.334)+'% 0)';b.appendChild(s)}
    document.body.appendChild(b); boxes[k]=b; return b;
  }
  function pickCard(row){
    var imgs=[].slice.call(row.querySelectorAll('.st-mini img'));
    if(!imgs.length) return null;
    var cx=innerWidth/2, best=null, bd=1e9;
    imgs.forEach(function(im){
      var r=im.getBoundingClientRect();
      if(r.width<70||r.width>420||r.top>innerHeight||r.bottom<0) return;
      var d=Math.abs(r.left+r.width/2-cx);
      if(d<bd){bd=d;best=im}
    });
    return best;
  }
  function paint(k,img,g){
    var b=boxFor(k);
    if(!img){b.style.opacity='0';return}
    var r=img.getBoundingClientRect();
    b.style.left=r.left+'px'; b.style.top=r.top+'px';
    b.style.width=r.width+'px'; b.style.height=r.height+'px'; b.style.opacity='1';
    var strips=b.children, src=img.currentSrc||img.src;
    for(var i=0;i<3;i++){
      var s=strips[i];
      s.style.width=r.width+'px'; s.style.height=r.height+'px';
      var im=s.firstChild;
      if(!im){ im=document.createElement('img'); s.appendChild(im); }
      if(im.getAttribute('src')!==src) im.setAttribute('src',src);
      im.style.width=r.width+'px'; im.style.height=r.height+'px';
      var d=(i-1)*g;
      s.style.transform='translateY('+d.toFixed(1)+'px)';
    }
    img.style.opacity=(1-Math.min(.7,g/9)).toFixed(2);
  }

  function collect(){
    rows=[].slice.call(document.querySelectorAll('.st-cats .st-row'));
    rows.forEach(function(r){r.classList.add('azr')});
    var b=document.querySelector('.st-mark .azw b');
    if(b&&!split&&b.textContent.trim().length>2){
      var t=b.textContent.trim(); b.textContent='';
      for(var i=0;i<t.length;i++){var s=document.createElement('i');s.textContent=t[i];b.appendChild(s)}
      split=true; mark=b;
    }
  }

  function draw(){
    var vh=innerHeight||1;
    /* rows: parallax + exploded card nearest the centre */
    rows.forEach(function(r,i){
      var rb=r.getBoundingClientRect();
      var far=(rb.bottom<-300||rb.top>vh+300);
      if(far){ if(active[i]){paint(i,null,0);active[i]=null} return; }
      var p=(vh-rb.top)/(vh+rb.height);
      r.style.translate=([-46,58,-34,42][i%4]*(p-.5)*2).toFixed(1)+'px 0';
      var img=pickCard(r);
      var cur=active[i];
      if(cur&&cur.img!==img&&cur.img){cur.img.style.opacity='1'}
      if(!img){ if(cur){paint(i,null,0);active[i]=null} return; }
      /* how close the card is to the viewport centre line -> 0..1 */
      var cr=img.getBoundingClientRect(), c=(cr.top+cr.height/2)/vh;
      var near=Math.max(0,1-Math.abs(c-.55)*2.2);
      var g=near*10+(active[i]&&active[i].hover?8:0);
      paint(i,img,g);
      active[i]={img:img,hover:active[i]?active[i].hover:false};
      if(near<.02&&!active[i].hover){ img.style.opacity='1'; }
    });

    /* hero: cover backdrop scales, wordmark letters drift */
    var hero=document.querySelector('.st-hero');
    if(hero){
      var hr=hero.getBoundingClientRect(), t=Math.min(1,Math.max(0,-hr.top/(hr.height*.9||1)));
      ['.st-glow','.st-grid'].forEach(function(sel){
        var n=document.querySelector(sel); if(!n) return;
        n.style.transform='scale('+(1+t*.26).toFixed(3)+')';
        n.style.opacity=(1-t*.5).toFixed(2);
      });
    }
    if(mark){
      var r=mark.getBoundingClientRect(), tt=Math.min(1,Math.max(0,1-(r.top+40)/vh));
      var kids=mark.children;
      for(var i=0;i<kids.length;i++){
        var dir=(i%2?1:-1), amt=tt*(6+i*2.2);
        kids[i].style.translate=(dir*amt).toFixed(1)+'px '+(-tt*(4+i*1.6)).toFixed(1)+'px';
        kids[i].style.rotate=(dir*tt*(i%3+1)*2.4).toFixed(2)+'deg';
        kids[i].style.opacity=(1-tt*.45).toFixed(2);
      }
    }
    /* section headings: clip reveal, alternating direction */
    [].forEach.call(document.querySelectorAll('.st-cats h2,.st-decon h2,.st-cats .st-rowhead'),function(h,i){
      h.classList.add('azsec');
      var b=h.getBoundingClientRect(), k=Math.min(1,Math.max(0,(vh-b.top-60)/(vh*.45)));
      h.style.opacity=(.15+k*.85).toFixed(2);
      h.style.transform='translateX('+((1-k)*(i%2?34:-34)).toFixed(1)+'px)';
    });
  }

  /* hover makes the card under the pointer explode too */
  function hoverBind(){
    [].forEach.call(document.querySelectorAll('.st-cats .st-mini img'),function(im){
      if(im.__azh) return; im.__azh=1;
      im.addEventListener('pointerenter',function(){
        var row=im.closest('.st-row'); var i=rows.indexOf(row); if(i<0) return;
        var cur=active[i]; if(cur&&cur.img&&cur.img!==im) cur.img.style.opacity='1';
        active[i]={img:im,hover:true}; paint(i,im,16); tick();
      });
      im.addEventListener('pointerleave',function(){
        var row=im.closest('.st-row'); var i=rows.indexOf(row); if(i<0) return;
        im.style.opacity='1'; if(active[i]&&active[i].img===im) active[i].hover=false; tick();
      });
    });
  }

  var tick=raf(draw);
  function boot(){ collect(); hoverBind(); tick(); }
  if(document.readyState!=='loading') boot(); else document.addEventListener('DOMContentLoaded',boot);
  setInterval(boot,1500);
  addEventListener('scroll',tick,{passive:true});
  addEventListener('resize',tick,{passive:true});
  addEventListener('hashchange',function(){setTimeout(boot,200)});
})();
