/* Azaad 3D avatar jo page ke lafzon ko asli cheezon ki tarah istemal karta hai:
   un par chadhta, baithta, kood kar neeche jata, un ke peeche se guzarta aur laat maar kar hatata hai.
   Jism ki harkatein motion-capture recordings hain. Lafz baad mein apni jagah wapas aa jate hain. */
(function(){
  var frame=document.querySelector('.hero-image-frame');
  if(!frame)return;
  var base='avatar/',still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function load(n){return new Promise(function(ok,no){var s=document.createElement('script');s.src=base+n;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
  function store(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}}
  if(store('avatarHidden')==='1')return;
  load('three.min.js').then(function(){return load('GLTFLoader.js')}).then(function(){return load('meshopt_decoder.js')}).then(start).catch(function(){});

  function start(){
    var renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
    renderer.outputEncoding=THREE.sRGBEncoding;renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    var canvas=renderer.domElement;canvas.className='avatar-canvas';canvas.setAttribute('aria-hidden','true');
    var scene=new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff,0x6b6257,.85));
    var key=new THREE.DirectionalLight(0xffffff,.65);key.position.set(1,2,3);scene.add(key);
    var rim=new THREE.DirectionalLight(0xffdca8,.5);rim.position.set(-2,2,-2);scene.add(rim);
    /* canvas sirf avatar ke gird hota hai aur us ke saath chalta hai */
    var HALF=1.45,TOP=1.75,BOT=.65;
    var cam=new THREE.OrthographicCamera(-HALF,HALF,TOP,-BOT,.1,20);cam.position.set(0,0,5);

    var loader=new THREE.GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(base+'avatar.glb?v=7',function(gltf){
      var model=gltf.scene;
      /* golden suit: studio jaisi roshni ka aks (shine) aur halka glitter */
      var glitter={value:0},studio=new THREE.Scene();
      studio.background=new THREE.Color(0x3a3026);
      [[0xffffff,0,3,3,3],[0xffe2a8,-4,1,1,2],[0xffffff,4,2,0,2],[0xffd27a,0,1,-4,3],[0x9a7b4a,0,-4,0,4]].forEach(function(l){
        var panel=new THREE.Mesh(new THREE.SphereGeometry(l[4]*.6,16,12),new THREE.MeshBasicMaterial({color:l[0]}));panel.position.set(l[1],l[2],l[3]);studio.add(panel)});
      var pm=new THREE.PMREMGenerator(renderer),env=pm.fromScene(studio,.03).texture;pm.dispose();
      model.traverse(function(o){
        if(!o.isMesh)return;o.frustumCulled=false;
        var mat=o.material;mat.envMap=env;mat.envMapIntensity=.95;
        mat.onBeforeCompile=function(sh){
          sh.uniforms.uTime=glitter;
          sh.fragmentShader='uniform float uTime;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',
            '#include <emissivemap_fragment>\n'+
            'float suit=texture2D(metalnessMap,vUv).r;\n'+
            'vec2 cell=floor(vUv*900.0);\n'+
            'float seed=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);\n'+
            'float dot_=1.0-smoothstep(.15,.5,length(fract(vUv*900.0)-.5));\n'+
            'float tw=pow(max(0.0,sin(uTime*2.2+seed*180.0)),10.0);\n'+
            'totalEmissiveRadiance+=vec3(1.0,.93,.7)*step(.975,seed)*dot_*tw*smoothstep(.6,.95,suit)*1.4;\n');
        };
        mat.needsUpdate=true;
      });
      scene.add(model);
      var mixer=new THREE.AnimationMixer(model),acts={},current=null,clip='',loops={Idle:1,Walk:1,Run:1,Sit:1,Carry:1,Climb:1,Hang:1};
      gltf.animations.forEach(function(c){var a=mixer.clipAction(c);acts[c.name]=a;
        if(!loops[c.name]){a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true}
        if(c.name==='Sit'||c.name==='Hang')a.setLoop(THREE.LoopPingPong)});
      function play(n){
        var a=acts[n];if(!a)return;
        if(current===a){if(!loops[n])a.reset().play();return}
        a.reset().play();if(current)current.crossFadeTo(a,.3,false);current=a;clip=n;
      }
      function dur(n){return acts[n].getClip().duration}

      /* recordings ko naap lo: kick kab aur kahan lagti hai, jump kab hawa mein hota hai, sit ki unchai */
      var hips=model.getObjectByName('Hips'),toes=['LeftToeBase','RightToeBase'].map(function(n){return model.getObjectByName(n)});
      function sample(n,fn){mixer.stopAllAction();var a=acts[n];a.reset().play();var d=dur(n);
        for(var t=0;t<d-.02;t+=1/30){a.time=t;mixer.update(0);model.updateMatrixWorld(true);fn(t)}}
      var v3=new THREE.Vector3(),kick={t:0,x:0,y:0},air={from:.8,to:1.4},seat=.3;
      model.rotation.y=Math.PI/2;
      sample('Kick',function(t){toes.forEach(function(b){b.getWorldPosition(v3);if(v3.x>kick.x){kick={t:t,x:v3.x,y:v3.y}}})});
      model.rotation.y=0;
      var hy=[];sample('Jump',function(t){hips.getWorldPosition(v3);hy.push([t,v3.y])});
      var stand=hy[0][1],up=hy.filter(function(p){return p[1]>stand+.04});if(up.length){air={from:up[0][0]-.1,to:up[up.length-1][0]+.1}}
      sample('Sit',function(t){if(t<.05){hips.getWorldPosition(v3);seat=v3.y-.075}});
      var hands=[model.getObjectByName('LeftHand'),model.getObjectByName('RightHand')],w3=new THREE.Vector3(),mid=new THREE.Vector3();
      function handsAt(){model.updateMatrixWorld(true);hands[0].getWorldPosition(mid);hands[1].getWorldPosition(w3);return mid.add(w3).multiplyScalar(.5)}
      /* uthane wali recording mein haath sab se neeche kab hote hain */
      var lift={t:1,y:9};model.rotation.y=Math.PI/2;sample('PickUp',function(t){var y=handsAt().y;if(y<lift.y)lift={t:t,y:y}});model.rotation.y=0;
      mixer.stopAllAction();current=null;

      var holder=document.createElement('div');holder.className='avatar-world';holder.appendChild(canvas);document.body.appendChild(holder);
      var close=document.createElement('button');close.type='button';close.className='avatar-close';close.textContent='\u00d7';close.setAttribute('aria-label','Hide avatar');
      document.body.appendChild(close);

      var H=170,ppu=150;
      function size(){
        H=innerWidth<700?130:185;ppu=H/1.12;
        renderer.setSize(Math.round(2*HALF*ppu),Math.round((TOP+BOT)*ppu));
      }
      /* px,py: page par pairon ki jagah. drop: baithte waqt pair lafz se neeche latakte hain */
      var px=0,py=0,drop=0,wantDrop=0,yaw=0,wantYaw=0,time=0,queue=[],step=null,running=false,lastScroll=0,nextAt=4,scrolled=false;
      function draw(){
        model.rotation.y=yaw;
        var turnBy=0;
        if(anchor){var m=handsAt();px=anchor.x-m.x*ppu;py=anchor.y+m.y*ppu-drop;turnBy=anchor.a;canvas.style.transformOrigin=((HALF+m.x)*ppu)+'px '+((TOP-m.y)*ppu)+'px'}
        canvas.style.transform='translate('+(px-HALF*ppu)+'px,'+(py+drop-TOP*ppu)+'px) rotate('+turnBy+'deg)';renderer.render(scene,cam);
      }
      function face(dx){wantYaw=dx===0?0:(dx>0?1:-1)*Math.PI/2}
      function floorY(){return scrollY+innerHeight-10}
      function clampX(x){return Math.max(H*.3,Math.min(document.documentElement.clientWidth-H*.3,x))}

      /* ---- qadam ---- */
      function doClip(n,secs){var t=0;return {begin:function(){wantYaw=0;play(n)},update:function(dt){t+=dt;return t>=(secs||dur(n))}}}
      function walkTo(x,gait){var sp;return {begin:function(){
          gait=gait||(Math.abs(x-px)>H*2.2?'Run':'Walk');sp=(gait==='Run'?1.9:.72)*ppu;face(x-px);if(Math.abs(x-px)>4)play(gait)},
        update:function(dt){var d=x-px,s=sp*dt*Math.max(0,Math.cos(wantYaw-yaw));if(Math.abs(d)<=Math.max(s,4)){px=x;return true}px+=Math.sign(d)*s;return false}}}
      /* kood kar upar ya neeche: pair zameen chhorne aur utarne ke beech hi jagah badalti hai */
      function jumpTo(x,y){var t=0,x0,y0,arc;return {begin:function(){x0=px;y0=py;arc=Math.max(H*.25,Math.abs(y-y0)*.18);face(x-px);current=null;mixer.stopAllAction();play('Jump')},
        update:function(dt){t+=dt;var k=Math.max(0,Math.min(1,(t-air.from)/(air.to-air.from)));
          px=x0+(x-x0)*k;py=y0+(y-y0)*k-Math.sin(Math.PI*k)*arc;
          return t>=air.to+.5}}}
      function wait(s){var t=0;return {begin:function(){},update:function(dt){t+=dt;return t>=s}}}
      function call(fn){return {begin:fn,update:function(){return true}}}

      /* ---- lafz ---- */
      var taken=[],SKIP='a,button,summary,label,input,select,textarea,nav,header,script,style,noscript,video,[hidden],.avatar-front,.avatar-close,.welcome';
      var SACRED=/\b(syed|nauman|ali|allah|muhammad|mohammad|mohammed|bismillah|islam\w*|muslim|quran|qur'an|hadith|sunnah|nabi|rasool|hazrat|imam|madina|medina|makkah|mecca|kaaba|masjid|mosque|namaz|salah|dua|ramzan|ramadan|eid|hajj|umrah|zakat|ahmed|ahmad|hassan|hasan|hussain|husain|fatima|aisha|khadija|usman|umar|abu|bakr|abdul\w*|alhamdulillah|mashallah|masha|inshallah|insha|subhan\w*|jazak\w*|assalam\w*|salam|walaikum|khuda|rab)\b|[\u0600-\u06ff\u0750-\u077f\ufb50-\ufdff\ufe70-\ufefc]/i;
      function words(){
        var out=[],top=scrollY+90,bottom=scrollY+innerHeight-12,vw=document.documentElement.clientWidth;
        var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),node,re=/\S+/g,m,seen=new Map();
        while((node=w.nextNode())){
          var p=node.parentElement;if(!p||!node.data.trim())continue;
          var info=seen.get(p);
          if(info===undefined){
            info=null;
            var pr=p.getBoundingClientRect();
            var block=p.closest('h1,h2,h3,h4,h5,h6,p,li,blockquote,figcaption,dt,dd,address,td')||p;
            if(pr.width&&pr.bottom+scrollY>top&&pr.top+scrollY<bottom&&!p.closest(SKIP)&&!SACRED.test(block.textContent)){
              var st=getComputedStyle(p),op=1,q=p;
              while(q&&q!==document.body){op*=+getComputedStyle(q).opacity;q=q.parentElement}
              if(st.visibility!=='hidden'&&op>.9)info=parseFloat(st.fontSize);
            }
            seen.set(p,info);
          }
          if(!info)continue;
          re.lastIndex=0;
          while((m=re.exec(node.data))){
            var wd=measure(node,m.index,m.index+m[0].length,info);
            if(wd&&wd.top>top&&wd.bottom<bottom&&wd.x>=0&&wd.x+wd.w<=vw)out.push(wd);
          }
        }
        return out;
      }
      function measure(node,s,e,fs){
        var r=document.createRange();r.setStart(node,s);r.setEnd(node,e);
        var b=r.getBoundingClientRect();if(b.width<4)return null;
        var mid=b.top+scrollY+b.height/2;
        return {node:node,s:s,e:e,fs:fs,x:b.left+scrollX,w:b.width,h:b.height,boxTop:b.top+scrollY,top:mid-fs*.36,bottom:mid+fs*.38};
      }
      /* kabhi pora lafz, kabhi us ka sirf ek harf (MY mein se sirf M ya Y) */
      function piece(w){
        var text=w.node.data.slice(w.s,w.e),at=[];
        for(var i=0;i<text.length;i++)if(/[A-Za-z0-9]/.test(text[i]))at.push(i);
        if(text.length<2||!at.length||Math.random()<.5)return w;
        var k=w.s+pick(at);return measure(w.node,k,k+1,w.fs)||w;
      }
      /* lafz ka bilkul wahi roop (rang, gradient, font) */
      function dress(el,src){
        var st=getComputedStyle(src),p=src,bg=null;
        while(p&&p!==document.body){var c=getComputedStyle(p);if((c.webkitBackgroundClip||c.backgroundClip)==='text'){bg=c.backgroundImage;break}p=p.parentElement}
        ['fontFamily','fontSize','fontWeight','fontStyle','letterSpacing','textTransform','color','textShadow'].forEach(function(k){el.style[k]=st[k]});
        if(bg){el.style.backgroundImage=bg;el.style.webkitBackgroundClip='text';el.style.backgroundClip='text';el.style.webkitTextFillColor='transparent';el.style.textShadow='none'}
        else el.style.webkitTextFillColor=st.webkitTextFillColor;
      }
      /* peeche se guzarna: lafz ki copy avatar ke aage rakh di jati hai */
      function frontCopy(wd){
        var el=document.createElement('span');el.className='avatar-front';el.setAttribute('aria-hidden','true');
        el.textContent=wd.node.data.slice(wd.s,wd.e);dress(el,wd.node.parentNode);
        el.style.left=wd.x+'px';el.style.top=wd.boxTop+'px';el.style.lineHeight=wd.h+'px';
        document.body.appendChild(el);taken.push(function(){el.remove()});
      }
      /* asli lafz apni jagah chhup jata hai (layout nahi hilta) aur us ki hoobahoo copy harkat karti hai */
      function grab(wd){
        var node=wd.node,full=node.data,parent=node.parentNode;
        if(!parent||!node.isConnected||/flex|grid/.test(getComputedStyle(parent).display))return null;
        var ghost=document.createElement('span'),after=document.createTextNode(full.slice(wd.e)),copy=document.createElement('span');
        ghost.textContent=full.slice(wd.s,wd.e);
        copy.className='avatar-front';copy.setAttribute('aria-hidden','true');copy.textContent=ghost.textContent;dress(copy,parent);
        copy.style.left=wd.x+'px';copy.style.top=wd.boxTop+'px';copy.style.lineHeight=wd.h+'px';
        node.data=full.slice(0,wd.s);parent.insertBefore(ghost,node.nextSibling);parent.insertBefore(after,ghost.nextSibling);
        ghost.style.visibility='hidden';document.body.appendChild(copy);
        taken.push(function(){copy.remove();ghost.remove();after.remove();node.data=full});
        return copy;
      }
      /* tasveer waisi hi rehti hai: us ki copy aage rakhi jati hai taake avatar peeche se guzre */
      function coverImage(img){
        var b=img.getBoundingClientRect(),st=getComputedStyle(img),c=img.cloneNode(false);
        c.removeAttribute('id');c.removeAttribute('class');c.removeAttribute('loading');c.setAttribute('aria-hidden','true');c.alt='';
        c.style.cssText='position:absolute;margin:0;z-index:41;pointer-events:none;left:'+(b.left+scrollX)+'px;top:'+(b.top+scrollY)+'px;width:'+b.width+'px;height:'+b.height+'px;object-fit:'+st.objectFit+';object-position:'+st.objectPosition+';border-radius:'+st.borderRadius;
        document.body.appendChild(c);taken.push(function(){c.remove()});
      }
      function pictures(){
        return [].filter.call(document.querySelectorAll('main img,section img'),function(i){
          var b=i.getBoundingClientRect();return i.complete&&b.width>70&&b.height>70&&b.width<innerWidth*.8&&b.top>80&&b.bottom<innerHeight-10&&getComputedStyle(i).visibility!=='hidden';
        });
      }
      function release(){while(taken.length)taken.pop()()}

      /* laat lagne ke baad lafz asli wazan ki tarah urta, girta aur ek taraf tik jata hai */
      var flying=null;
      function launch(wd,dir){
        var el=grab(wd);if(!el)return;
        var room=dir>0?document.documentElement.clientWidth-(wd.x+wd.w)-12:wd.x-12;
        var side=Math.max(0,Math.min(room,H*.9));
        flying={el:el,x:0,y:0,r:0,vx:dir*side*1.7,vy:-H*2.6,vr:dir*150,side:dir*side,rest:false,t:0};
      }
      function fly(dt){
        var f=flying;if(!f)return;
        if(!f.rest){
          f.vy+=H*9*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=f.vr*dt;
          if((f.side>=0&&f.x>f.side)||(f.side<0&&f.x<f.side)){f.x=f.side;f.vx=0}
          if(f.y>0&&f.vy>0){f.y=0;if(f.vy>H*.8){f.vy*=-.35;f.vx*=.6;f.vr*=.4}else{f.rest=true;f.r=dir(f)*9}}
        }else if((f.t+=dt)>3.2){
          var k=Math.min(1,(f.t-3.2)/.8),e=1-Math.pow(1-k,3);
          f.el.style.transform='translate('+f.x*(1-e)+'px,'+(-Math.sin(Math.PI*k)*H*.35)+'px) rotate('+f.r*(1-e)+'deg)';
          if(k>=1){release();flying=null}
          return;
        }
        f.el.style.transform='translate('+f.x+'px,'+f.y+'px) rotate('+f.r+'deg)';
      }
      function dir(f){return f.side>=0?1:-1}

      /* ---- khel ---- */
      var held=null;
      function vw(){return document.documentElement.clientWidth}
      function floorAt(w){return w.bottom+H*.05}
      function holding(){
        if(!held)return;
        var m=handsAt(),x=px+m.x*ppu,y=py+drop-m.y*ppu;
        held.el.style.transition='none';
        held.el.style.transform='translate('+(x-held.w.x-held.w.w/2)+'px,'+(y-held.w.boxTop-held.w.h/2)+'px) scale('+held.k+')';
      }
      /* latakna: haath ek jagah jame rehte hain, jism un ke neeche jhoolta hai */
      var anchor=null,rope=null;
      function ropeOn(x,top){ropeOff();rope=document.createElement('div');rope.className='avatar-rope';rope.style.left=(x-2)+'px';rope.style.top=top+'px';holder.appendChild(rope)}
      function ropeOff(){if(rope){rope.remove();rope=null}}
      /* haathon ko (x,y0) se (x,y1) tak le jao, secs mein. pivot: jhoolne ka markaz */
      function hangMove(x,y0,y1,secs,clipName,swing,pivot){var t=0,sx,sy;return {begin:function(){
          var m=handsAt();sx=px+m.x*ppu;sy=py+drop-m.y*ppu;wantYaw=0;play(clipName);anchor={x:sx,y:sy,a:0}},
        update:function(dt){t+=dt;var k=Math.min(1,t/secs),j=Math.min(1,t/.4),Y=(y0===null?sy:y0),Z=(y1===null?Y:y1);
          var ty=Y+(Z-Y)*k,a=swing*Math.sin(t*2.6)*Math.min(1,t);
          anchor.a=-a;
          var L=pivot===null?0:Math.max(0,ty-pivot);
          anchor.x=sx+(x+L*Math.sin(a*Math.PI/180)-sx)*j;anchor.y=sy+(ty-sy)*j;
          if(rope){var top=parseFloat(rope.style.top);rope.style.height=Math.max(0,anchor.y-top)+'px';rope.style.transform='rotate('+(-a)+'deg)'}
          return t>=secs}}}
      function letGo(){return call(function(){anchor=null;ropeOff()})}
      function headerY(){return scrollY+72}
      /* upar se rassi par utro */
      function ropeIn(x){var top=headerY(),end=floorY()-H*1.15;
        return [call(function(){px=x;py=top+H*1.1;current=null;mixer.stopAllAction();play('Climb');ropeOn(x,top)}),
          hangMove(x,top+H*.15,Math.max(top+H*.2,end),3,'Climb',6,top),hangMove(x,null,null,2,'Hang',9,top),letGo(),jumpTo(x,floorY()),doClip('Wave')]}
      function ropeUp(x){var top=headerY();
        return [jumpTo(x,floorY()),call(function(){ropeOn(x,top)}),hangMove(x,floorY()-H*1.2,top+H*.2,4,'Climb',4,top),
          hangMove(x,top+H*.2,top-H*1.2,1.5,'Climb',0,top),letGo(),wait(.6)].concat(ropeIn(clampX(x+H)))}

      /* ek clip chalao aur us ke beech mein theek waqt par kuch karo */
      function during(n,at,fn){var t=0,done=false;return {begin:function(){t=0;done=false;current=null;mixer.stopAllAction();play(n)},
        update:function(dt){t+=dt;if(!done&&t>=at){done=true;fn()}return t>=dur(n)}}}
      function pickUp(w){return during('PickUp',lift.t,function(){var el=grab(w);if(el)held={el:el,w:w,k:Math.min(1,H*.6/w.w,H*.24/w.fs)}})}
      function move(el,x,y,r,sx,sy,secs){el.style.transition='transform '+secs+'s cubic-bezier(.3,1.4,.5,1)';el.style.transform='translate('+x+'px,'+y+'px) rotate('+r+'deg) scale('+sx+','+sy+')'}
      function toss(el,vx,vy,limit){flying={el:el,x:limit.x,y:limit.y,r:0,vx:vx,vy:vy,vr:vx>0?220:-220,side:limit.side,rest:false,t:0}}

      var games={
        /* lafz se latak kar jhoolo */
        hang:function(w){var x=clampX(w.x+w.w/2),low=Math.min(floorY(),w.bottom+H*1.35);
          return [jumpTo(x,low),hangMove(x,w.bottom,w.bottom,4.5,'Hang',8,null),letGo(),jumpTo(x,low),doClip(pick(['Wave','Laugh','Cheer']))]},
        rope:function(w){return ropeIn(clampX(w.x+w.w/2))},
        climb:function(w){return ropeUp(clampX(w.x+w.w/2))},
        /* uthao, le kar chalo, doosri jagah rakho, phir wapas */
        carry:function(w){
          var d=w.x+w.w/2<vw()/2?1:-1,y=floorAt(w),x=clampX(w.x+w.w/2-d*H*.2),to=clampX(x+d*H*1.8);
          return [jumpTo(x,y),call(function(){face(d)}),wait(.3),pickUp(w),walkTo(to,'Carry'),call(function(){wantYaw=0}),wait(1),
            walkTo(x,'Carry'),call(function(){face(d)}),during('PickUp',lift.t,function(){if(held){move(held.el,0,0,0,1,1,.35);held=null}}),
            call(release),doClip('Wave')];
        },
        /* uthao aur hawa mein phenko */
        throw:function(w){
          var d=w.x+w.w/2<vw()/2?1:-1,y=floorAt(w),x=clampX(w.x+w.w/2-d*H*.2);
          return [jumpTo(x,y),call(function(){face(d)}),wait(.3),pickUp(w),
            during('Throw',dur('Throw')*.55,function(){
              if(!held)return;var h=held;held=null;var m=handsAt();
              var ox=px+m.x*ppu-h.w.x-h.w.w/2,oy=py+drop-m.y*ppu-h.w.boxTop-h.w.h/2;
              var room=d>0?vw()-(h.w.x+h.w.w)-12:-(h.w.x-12);
              toss(h.el,d*H*2.4,-H*2.6,{x:ox,y:oy,side:room});
            }),
            {begin:function(){wantYaw=0;play('Idle')},update:function(){return !flying}},doClip('Laugh')];
        },
        /* ulta kar do */
        flip:function(w){
          var d=w.x+w.w/2<vw()/2?1:-1,y=floorAt(w),x=clampX((d>0?w.x:w.x+w.w)-d*H*.3),el=null;
          return [jumpTo(x,y),call(function(){face(d*.5)}),
            during('Handshake',.7,function(){el=grab(w);if(el)move(el,0,0,180,1,1,.7)}),
            doClip('Laugh'),doClip('LookAround',2),
            during('Handshake',.7,function(){if(el)move(el,0,0,0,1,1,.7)}),call(release),doClip('Wave')];
        },
        /* dhakel kar khiskao */
        push:function(w){
          var d=w.x+w.w/2<vw()/2?1:-1,y=floorAt(w),edge=d>0?w.x:w.x+w.w,x=clampX(edge-d*H*.9),el=null,from=0,dist=H*.8;
          return [jumpTo(x,y),
            {begin:function(){face(d);play('Walk')},update:function(dt){
              if(Math.abs(wantYaw-yaw)>.1)return false;
              px+=d*.72*ppu*dt;var gap=(px+d*H*.18-edge)*d;
              if(gap>0&&!el){el=grab(w);if(!el)return true}
              if(el)el.style.transform='translateX('+d*Math.min(gap,dist)+'px) rotate('+d*-4+'deg)';
              return gap>=dist||px<H*.3||px>vw()-H*.3}},
            doClip('Shrug'),call(function(){if(el)move(el,0,0,0,1,1,.8)}),wait(1),call(release)];
        },
        /* upar kood kar lafz ko daba do */
        squash:function(w){
          var x=clampX(w.x+w.w/2),el=null;
          return [jumpTo(x,w.top-H*.35),jumpTo(x,w.top),call(function(){el=grab(w);if(el){el.style.transformOrigin='50% 85%';move(el,0,0,0,1.25,.45,.15);drop=w.fs*.35;wantDrop=w.fs*.35}}),
            doClip('Cheer'),call(function(){wantDrop=0;if(el)move(el,0,0,0,1,1,.6)}),wait(.8),call(release)];
        },
        kick:function(w){
          var d=w.x+w.w/2<vw()/2?1:-1,x=(d>0?w.x:w.x+w.w)-d*kick.x*ppu*.92;
          if(x<H*.2||x>vw()-H*.2){d=-d;x=(d>0?w.x:w.x+w.w)-d*kick.x*ppu*.92}
          return [jumpTo(x,w.bottom+H*.04),{begin:function(){face(d)},update:function(){return Math.abs(wantYaw-yaw)<.05}},
            during('Kick',kick.t,function(){launch(w,d)}),doClip(pick(['Laugh','Cheer','HighFive','Shrug'])),
            {begin:function(){wantYaw=0;play('Idle')},update:function(){return !flying}},doClip('Wave')];
        },
        stand:function(w){return [jumpTo(clampX(w.x+w.w*.3),w.top),walkTo(clampX(w.x+w.w*.75),'Walk'),doClip(pick(['Wave','LookAround','Think','Dance','Box','Jacks']))]},
        sit:function(w){return [jumpTo(clampX(w.x+w.w*.5),w.top),
          call(function(){wantYaw=0;play('Sit');wantDrop=seat*ppu}),wait(6),call(function(){wantDrop=0;play('Idle')}),wait(.8)]},
        behind:function(w){var a=clampX(w.x-H*.35),b=clampX(w.x+w.w+H*.35),y=floorAt(w);
          return [jumpTo(a,y),call(function(){frontCopy(w)}),walkTo(b,'Walk'),walkTo(clampX(w.x+w.w*.5),'Walk'),doClip('LookAround',3),walkTo(a,'Walk'),call(release)]},
        front:function(w){var y=floorAt(w);return [jumpTo(clampX(w.x-H*.3),y),walkTo(clampX(w.x+w.w+H*.3),'Walk'),doClip(pick(['Talk','Shrug','Bow','Stretch']))]},
        /* tasveer ke peeche chhupo aur jhaanko */
        peek:function(img){
          var b=img.getBoundingClientRect(),l=b.left+scrollX,r=l+b.width,y=b.bottom+scrollY;
          var a=clampX(l-H*.3),c=clampX(r+H*.3),m=clampX(l+b.width/2);
          return [jumpTo(a,y),call(function(){coverImage(img)}),walkTo(m,'Walk'),doClip('Think',2.5),walkTo(c,'Walk'),doClip('Wave'),walkTo(a,'Walk'),call(release)];
        }
      };
      var bag={};
      function pick(list){return list[Math.floor(Math.random()*list.length)]}
      function next(name,list){if(!bag[name]||!bag[name].length)bag[name]=list.slice().sort(function(){return Math.random()-.5});return bag[name].pop()}

      function cancel(){queue=[];step=null;flying=null;held=null;anchor=null;ropeOff();release();wantDrop=0}
      function run_(steps){queue=steps}
      function decide(forced){
        var list=words(),pics=pictures();
        if((list.length||pics.length)&&(forced||Math.random()<.75)){
          var g=forced||next('game',['kick','carry','flip','sit','throw','peek','push','behind','squash','stand','front','hang','rope','climb','carry','hang','kick']);
          if(g==='peek'){if(pics.length){run_(games.peek(pick(pics)));return true}}
          else{
            var fit=list.filter(function(w){
              /* jo lafz alag nikala hi na ja sake, us par khali haath wala natak nahi */
              if(/kick|carry|throw|flip|push|squash/.test(g)&&/flex|grid/.test(getComputedStyle(w.node.parentNode).display))return false;
              if(g==='sit'||g==='stand'||g==='squash')return w.top-scrollY>H*1.4+60;
              if(g==='hang')return w.bottom+H*1.3<scrollY+innerHeight&&w.fs>=20;
              if(w.bottom-scrollY<H+70)return false;
              return g!=='kick'&&g!=='push'||w.w<vw()*.6;
            });
            /* bare lafz ziada nazar aate hain, is liye un ki baari ziada */
            var big=fit.filter(function(w){return w.fs>=22});
            if(big.length&&Math.random()<.65)fit=big;
            if(fit.length){var w=pick(fit);if(/kick|carry|throw|flip|squash/.test(g))w=piece(w);run_(games[g](w));return true}
          }
        }
        var idea=next('idea',['Think','LookAround','Stretch','Talk','Laugh','Shrug','Dance','Box','Jacks','Cheer','Wave','Bow','Point','HighFive','Handshake']);
        var y=floorY(),x=clampX(Math.random()*document.documentElement.clientWidth);
        var s=Math.abs(py-y)>6?[jumpTo(x,y)]:[walkTo(x)];
        s.push(doClip(idea));run_(s);return false;
      }
      function react(name){
        if(still||flying||held||taken.length)return;
        cancel();run_([doClip(name)]);
      }
      /* scroll ke baad agar avatar nazar se bahar ho to upar se kood kar aata hai */
      function comeIn(how){
        cancel();var vwide=document.documentElement.clientWidth,x=clampX(Math.random()*vwide);
        current=null;mixer.stopAllAction();play('Idle');
        how=how||next('entry',['rope','left','right','up','hang','drop']);
        var w=words().filter(function(q){return q.fs>=20&&q.bottom+H*1.3<scrollY+innerHeight});
        if(how==='hang'&&!w.length)how='rope';
        if(how==='rope'){px=x;py=headerY()+H*1.1;run_(ropeIn(x))}
        else if(how==='left'||how==='right'){px=how==='left'?-H*.5:vwide+H*.5;py=floorY();run_([walkTo(clampX(how==='left'?vwide*.22:vwide*.72),'Run'),doClip('Wave')])}
        else if(how==='up'){px=x;py=floorY()+H*1.3;run_([jumpTo(x,floorY()),doClip('Cheer')])}
        else if(how==='hang'){var q=pick(w),hx=clampX(q.x+q.w/2),top=headerY();px=hx;py=top;
          run_([hangMove(hx,top,q.bottom,1.1,'Hang',10,null),hangMove(hx,q.bottom,q.bottom,2.5,'Hang',8,null),letGo(),jumpTo(hx,Math.min(floorY(),q.bottom+H*1.35)),doClip('Wave')])}
        else{px=x;py=scrollY+H*.7;run_([jumpTo(x,floorY()),doClip('Wave')])}
      }

      function tick(){
        if(document.hidden){running=false;return}
        var dt=Math.min(clock.getDelta(),.05);time+=dt;glitter.value=time;mixer.update(dt);
        var turn=wantYaw-yaw;yaw+=Math.sign(turn)*Math.min(Math.abs(turn),dt*8);
        drop+=(wantDrop-drop)*Math.min(1,dt*7);
        fly(dt);holding();
        /* sirf scroll ke baad check: warna har kood khud ko dobara shuru karti */
        if(scrolled&&time-lastScroll>.6){scrolled=false;if(py<scrollY+H*.6||py>scrollY+innerHeight+H*.3)comeIn()}
        if(!step&&queue.length){step=queue.shift();step.begin()}
        if(step){if(step.update(dt)){step=null;if(!queue.length){wantYaw=0;play('Idle');nextAt=time+2+Math.random()*2.5}}}
        else if(time>nextAt&&time-lastScroll>1){
          var playing=[].some.call(document.querySelectorAll('video'),function(v){return !v.paused});
          if(playing)nextAt=time+3;else decide();
        }
        draw();requestAnimationFrame(tick);
      }
      var clock=new THREE.Clock();
      function run(){if(!running&&!still){running=true;clock.getDelta();requestAnimationFrame(tick)}}

      addEventListener('scroll',function(){lastScroll=time;scrolled=true},{passive:true});
      var wide=innerWidth;
      addEventListener('resize',function(){if(innerWidth===wide)return;wide=innerWidth;size();cancel();px=clampX(px);play('Idle')});
      document.addEventListener('visibilitychange',function(){if(!document.hidden)run()});
      document.addEventListener('play',function(){react('Cheer')},true);
      document.addEventListener('submit',function(){react('Bow')},true);
      /* click se pehle lafz apni jagah wapas, taake language ya filter na bigre */
      document.addEventListener('click',function(e){
        var el=e.target.closest&&e.target.closest('a,button,summary,input,textarea,select,label');
        if(el){
          if(el===close)return;
          cancel();play('Idle');nextAt=time+2.5;
          if(el.matches('.whatsapp-link,[href*="wa.me"]'))react('Handshake');
          else if(el.matches('a[download]'))react('HighFive');
          return;
        }
        var x=e.pageX,y=e.pageY;
        if(Math.abs(x-px)<H*.3&&y<py+drop&&y>py+drop-H)react(pick(['Laugh','HighFive','Wave']));
      },true);
      function quit(){cancel();running=true;holder.remove();close.remove();store('avatarHidden','1');tick=function(){}}
      close.addEventListener('click',quit);

      size();
      var r=frame.getBoundingClientRect(),inView=r.top<innerHeight*.75;
      py=inView?Math.min(r.bottom+scrollY-24,floorY()):floorY();
      var home=r.left+r.width/2;px=inView?home-H:-H*.4;
      if(still){px=inView?home:H*.5;play('Idle');mixer.update(0);draw()}
      else{run_([walkTo(inView?home:H*.8,'Walk'),doClip('Wave'),wait(1),call(function(){decide('kick')})]);run()}
      window.heroAvatar={
        act:function(g){cancel();return decide(g)},enter:function(h){comeIn(h)},held:function(){return !!held},taken:function(){return taken.length},
        play:react,
        state:function(){return {clip:clip,x:Math.round(px),y:Math.round(py-scrollY),busy:!!(step||queue.length),moved:!!flying,words:words().length}}
      };
    });
  }
})();
