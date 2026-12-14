
/* ===== product 3D stage v1: big product, scroll-driven 3D, exploded layers, copy reveal ===== */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lerp(a,b,t){return a+(b-a)*t}
  function build(){
    if(document.querySelector('.az3d')) return;
    var host=document.querySelector('.st-hero');
    if(!host||!host.parentNode) return;
    fetch('data/products.json',{cache:'default'}).then(function(r){return r.json()}).then(function(d){
      var P=(d.products||[]).filter(function(p){return p.img&&p.price_egp});
      if(!P.length) return;
      var p=P[0];
      var sec=document.createElement('section');
      sec.className='az3d';
      sec.innerHTML='<div class="az3d-in"><div class="az3d-stage">'+
        '<div class="az3d-layer l3"></div><div class="az3d-layer l2"></div><div class="az3d-layer l1"></div>'+
        '<div class="az3d-layer l0"></div><div class="az3d-ring"></div></div>'+
        '<div class="az3d-copy"><div class="k">المنتج في ٣د</div><h3>'+p.name+'</h3>'+
        '<div class="p">'+p.price_egp.toLocaleString('en-US')+' ج.م</div>'+
        '<p class="d">اسحب لتحت: المنتج بيلف ويتقرب، وبيتفكك لطبقات بتتحرك كل واحدة بسرعة مختلفة.</p>'+
        '<p class="d">'+((p.sub||'')?'القسم: '+p.sub+' — ':'')+'الطلب على واتساب، وبنأكد السعر والشحن قبل التنفيذ.</p>'+
        '<a class="go2" href="p/'+p.slug+'.html">شوف صفحة المنتج</a></div></div>';
      host.parentNode.insertBefore(sec,host.nextSibling);
      var url='url("'+p.img+'")';
      [].forEach.call(sec.querySelectorAll('.az3d-layer'),function(el){el.style.backgroundImage=url});
      init(sec);
    }).catch(function(){});
  }
  function init(sec){
    var stage=sec.querySelector('.az3d-stage'), layers=[].slice.call(sec.querySelectorAll('.az3d-layer')),
        copy=[].slice.call(sec.querySelectorAll('.az3d-copy p.d')), ring=sec.querySelector('.az3d-ring'),
        tx=0,ty=0,raf=null;
    sec.addEventListener('pointermove',function(e){
      if(reduce||matchMedia('(pointer:coarse)').matches) return;
      var r=sec.getBoundingClientRect();
      tx=((e.clientX-r.left)/r.width-.5); ty=((e.clientY-r.top)/r.height-.5);
      tick();
    });
    sec.addEventListener('pointerleave',function(){tx=0;ty=0;tick();});
    function draw(){
      raf=null;
      var r=sec.getBoundingClientRect(), vh=innerHeight||1;
      var t=Math.min(1,Math.max(0,1-(r.top+0)/(vh)));           // 0 when section top at viewport bottom
      var p=Math.min(1,Math.max(0,(vh-r.top)/(vh+r.height)));    // progress through the section
      var e=Math.min(1,Math.max(0,(1-t)*1.15));
      if(reduce){ return; }
      stage.style.transform='rotateY('+lerp(-26,26,p).toFixed(2)+'deg) rotateX('+lerp(9,-7,p).toFixed(2)+'deg) '+
        'scale('+lerp(.88,1.1,p).toFixed(3)+') translateZ('+lerp(-40,60,p).toFixed(1)+'px) '+
        'translate3d('+(tx*26).toFixed(1)+'px,'+(ty*18).toFixed(1)+'px,0)';
      var spread=lerp(0,1,Math.max(0,(p-.25)/.6));
      layers.forEach(function(el,i){
        var z=(3-i)*lerp(10,120,spread), x=(i-1.5)*lerp(0,46,spread), y=(i-1.5)*lerp(0,14,spread);
        el.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,'+z.toFixed(1)+'px)';
        el.style.opacity=(i===0?1:(.15+.45*(1-spread))).toFixed(2);
      });
      if(ring) ring.style.transform='translateZ('+lerp(-60,-140,spread).toFixed(0)+'px) scale('+lerp(.9,1.15,p).toFixed(2)+')';
      copy.forEach(function(el,i){
        var k=Math.min(1,Math.max(0,(p-.18-i*.12)/.28));
        el.style.opacity=k.toFixed(2); el.style.transform='translateY('+((1-k)*26).toFixed(1)+'px)';
      });
    }
    function tick(){ if(!raf) raf=requestAnimationFrame(draw); }
    addEventListener('scroll',tick,{passive:true});
    addEventListener('resize',tick,{passive:true});
    tick();
  }
  var tries=0;
  function boot(){
    if(document.querySelector('.az3d')) return;
    if(!document.querySelector('.st-hero')){ if(tries++<60) setTimeout(boot,250); return; }
    tries=0; build();
  }
  if(document.readyState!=='loading') boot(); else document.addEventListener('DOMContentLoaded',boot);
  setInterval(boot,1500);
})();
