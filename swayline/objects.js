/* Realtime Swayline pendants. Coordinates inside a model are fractions of its length. */
(() => {
  'use strict';
  const T = window.THREE;
  const TAU = 2 * Math.PI;
  const fallbackPath = new URL('object-assets/', document.currentScript.src).href;
  const makeMaterial = (color, metalness = 0, roughness = .55) =>
    new T.MeshStandardMaterial({color, metalness, roughness});
  // Small repeatable height maps vary the surface normal and the sharpness of reflections.
  const finishMaps = new Map();
  function finish(material, type, bumpScale) {
    if(!finishMaps.has(type)) {
      const n=256, data=new Uint8Array(n*n*4);
      let seed=301;
      function random() {
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        return seed/4294967296;
      }
      const grain=Float32Array.from({length:n},random);
      for(let y=0;y<n;y++) {
        for(let x=0;x<n;x++) {
          const d=(y*n+x)*4, fleck=random();
          let v;
          if(type==='metal') {
            const row=(y+Math.round(Math.sin(x*TAU/n)*1.3))&(n-1);
            v=.52*grain[row]+.19*fleck+.15*Math.sin(y*TAU/8)+.14;
          } else if(type==='paper') {
            const fibre=Math.sin((x*13+y*3)*TAU/n)*Math.sin((x*5-y*17)*TAU/n);
            v=.67*fleck+.23*fibre+.1;
          } else {
            const warp=Math.cos(x*TAU/12+y*TAU/64), weft=Math.cos(y*TAU/12-x*TAU/64);
            v=.27*warp*weft+.17*fleck+.48;
          }
          const value=Math.max(100,Math.min(252,Math.round(155+v*92)));
          data[d]=data[d+1]=data[d+2]=value; data[d+3]=255;
        }
      }
      const texture=new T.DataTexture(data,n,n,T.RGBAFormat);
      texture.wrapS=texture.wrapT=T.RepeatWrapping;
      texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;
      texture.generateMipmaps=true;texture.repeat.set(2,2);texture.anisotropy=8;texture.needsUpdate=true;
      finishMaps.set(type,texture);
    }
    material.bumpMap=material.roughnessMap=finishMaps.get(type);
    material.bumpScale=bumpScale;
    return material;
  }
  const brass = () => finish(makeMaterial(0xc7a04d,.86,.41),'metal',.00055);
  const polished = () => finish(makeMaterial(0xf1c86a,.89,.28),'metal',.00018);

  function mesh(parent, geometry, material, x=0, y=0, z=0) {
    const obj = new T.Mesh(geometry, material);
    obj.position.set(x,-y,z);
    parent.add(obj);
    return obj;
  }
  function turned(parent, profile, material, x=0, y=0, z=0) {
    const points = profile.slice().reverse().map(([r, depth]) => new T.Vector2(r,-depth));
    return mesh(parent, new T.LatheGeometry(points,120), material,x,y,z);
  }
  function cylinder(parent, top, bottom, from, to, mat, x=0,z=0) {
    return mesh(parent,new T.CylinderGeometry(top,bottom,to-from,96),mat,x,(to+from)/2,z);
  }
  function hoop(parent, radius, wire, mat, x, y, z=0) {
    return mesh(parent,new T.TorusGeometry(radius,wire,18,96),mat,x,y,z);
  }
  function strand(parent,start,end,radius,material) {
    const a = new T.Vector3(start[0],-start[1],start[2]), b = new T.Vector3(end[0],-end[1],end[2]);
    const object = mesh(parent,new T.CylinderGeometry(radius,radius,a.distanceTo(b),10),material);
    object.position.copy(a).lerp(b,.5);
    object.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
    return object;
  }
  function canvasTexture(w,h,paint) {
    const c=document.createElement('canvas');
    c.width=w; c.height=h;
    paint(c.getContext('2d'),w,h);
    const texture=new T.CanvasTexture(c);
    texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=4;
    return texture;
  }
  function lettering(c,txt,x,y,font,color,align='center') {
    c.font=font; c.textAlign=align; c.textBaseline='middle'; c.fillStyle=color;
    c.fillText(txt,x,y);
  }
  function decal(parent,w,h,x,y,z,paint) {
    const map=canvasTexture(384,512,paint);
    const m=new T.MeshStandardMaterial({map,transparent:true,roughness:.88,depthWrite:false,side:T.DoubleSide});
    return mesh(parent,new T.PlaneGeometry(w,h),m,x,y,z);
  }
  function badge(c,x,y,r,background,ink,text) {
    c.fillStyle=background;
    c.beginPath(); c.arc(x,y,r,0,TAU); c.fill();
    c.strokeStyle=ink; c.lineWidth=2;
    c.beginPath(); c.arc(x,y,r*.82,0,TAU); c.stroke();
    lettering(c,text,x,y+1,`bold ${r}px Georgia`,ink);
  }
  function paperPath(coords,thickness,material,parent,holes=[]) {
    const shape=new T.Shape();
    coords.forEach(([x,y],i) => i?shape.lineTo(x,-y):shape.moveTo(x,-y));
    shape.closePath();
    for(const [x,y,r] of holes) {
      const hole=new T.Path(); hole.absarc(x,-y,r,0,TAU,false); shape.holes.push(hole);
    }
    const geom=new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:2});
    return mesh(parent,geom,material,0,0,-thickness/2);
  }
  function buildPlumb() {
    const g=new T.Group(),gold=brass(), bright=polished(),etch=makeMaterial(0x8a6928,.6,.38);
    turned(g,[[0,0],[.061,0],[.065,.013],[.065,.082],[.079,.086],[.083,.103],[.123,.118],[.164,.137],[.197,.142],[.215,.164],[.215,.18],[.226,.187],[.229,.20],[.226,.398],[.222,.415],[.218,.437],[.024,.963],[.008,.994],[0,1]],gold);
    for(const [r,y,h] of [[.066,.035,.006],[.066,.060,.005],[.222,.184,.007],[.227,.222,.004],[.226,.23,.005],[.222,.406,.006],[.22,.416,.005]]) cylinder(g,r,r,y,y+h,etch);
    cylinder(g,.221,.222,.173,.181,bright);
    decal(g,.152,.157,0,.302,.228,(c,w,h) => {
      badge(c,w/2,h/2,154,'#a98738','#594116','PL');
      lettering(c,'PLUMBLINE',w/2,353,'bold 35px Arial','#534021');
    });
    return g;
  }
  function leafPrint(c) {
    c.strokeStyle='#526144'; c.fillStyle='#4e6241'; c.lineWidth=5;
    for(let i=0;i<8;i++) {
      const x=120+65*Math.sin(i*1.9), y=355-i*18;
      const angle=-1.4+i*.43;
      c.save(); c.translate(x,y); c.rotate(angle);
      c.beginPath(); c.moveTo(0,55); c.quadraticCurveTo(14,-5,-12,-90); c.stroke();
      for(let k=0;k<4;k++) {
        for(const s of [-1,1]) {
          c.save(); c.translate(2,20-k*24); c.rotate(s*.8); c.beginPath();
          c.ellipse(0,-13,9,24,0,0,TAU); c.fill(); c.restore();
        }
      }
      c.restore();
    }
  }
  function buildTea() {
    const g=new T.Group();
    const bag=finish(makeMaterial(0xf3f1dc,0,.99),'paper',.0017);
    paperPath([[-.13,.075],[-.34,.16],[-.285,.965],[.28,.995],[.35,.16],[.145,.078]],.056,bag,g);
    const crimp=makeMaterial(0xffffed,0,.84);
    strand(g,[-.334,.144,.043],[.326,.148,.043],.016,crimp);
    for(let k=0;k<31;k++) strand(g,[-.319+k*.021,.148,.045],[-.316+k*.021,.184,.044],.003,crimp);
    strand(g,[0,0,.028],[0,.215,.042],.005,makeMaterial(0xe7dbb2));
    mesh(g,new T.BoxGeometry(.074,.018,.018),makeMaterial(0xa39572,.65,.35),0,.219,.041);
    const folded=makeMaterial(0xe7e5c9,0,.95);
    strand(g,[-.309,.26,.037],[-.253,.91,.037],.008,folded);
    decal(g,.53,.75,0,.559,.034,(c,w,h)=>{
      c.save(); c.translate(8,10); leafPrint(c); c.restore();
      lettering(c,'TEA HOUSE',w*.54,h*.89,'16px Georgia','#687156');
    });
    return g;
  }
  function buildLight() {
    const g=new T.Group(), gold=brass(), porcelain=makeMaterial(0xfff6dd,.14,.25);
    cylinder(g,.032,.032,0,.10,gold);
    turned(g,[[0,.065],[.085,.065],[.097,.083],[.1,.135],[.112,.153],[.112,.182],[0,.185]],gold);
    const shadeProfile=[[0,.155],[.104,.159],[.205,.183],[.298,.23],[.373,.302],[.425,.383],[.463,.474],[.477,.54],[.483,.579],[.492,.61],[.5,.636],[.499,.649],[.49,.657],[.478,.644],[.46,.615],[.435,.532],[.395,.44],[.33,.34],[.23,.262],[.12,.218],[0,.211]];
    const shadeCurve=new T.SplineCurve(shadeProfile.map(([r,y])=>new T.Vector2(r,y)));
    turned(g,shadeCurve.getPoints(90).map(p=>[Math.max(0,p.x),p.y]),porcelain);
    cylinder(g,.489,.491,.586,.592,makeMaterial(0x5f574b,.3,.48));
    const bulb=mesh(g,new T.SphereGeometry(.096,32,24),new T.MeshStandardMaterial({color:0xffffdf,emissive:0xffd17d,emissiveIntensity:1.4}),0,.575);
    bulb.scale.y=.79;
    const mark=mesh(g,new T.CircleGeometry(.043,32),makeMaterial(0x3b3125,.22,.6),0,.367,.422);
    mark.rotation.x=-.57;
    decal(g,.054,.047,0,.366,.424,(c,w,h)=>lettering(c,'h',w/2,h/2,'italic bold 360px Georgia','#fff5da')).rotation.x=-.57;
    return g;
  }
  function bagPrint() {
    const map=canvasTexture(1024,1024,(c,w,h)=>{
      c.fillStyle='#ece1c8';c.fillRect(0,0,w,h);
      for(let k=0;k<22000;k++) {
        const x=(k*673+43)%1024, y=(k*907+Math.floor(k/1024)*59)%1024;
        c.fillStyle=k%2?'rgba(94,75,57,.09)':'rgba(255,255,242,.21)'; c.fillRect(x,y,1.2,1.4);
      }
      for(const x of [256,768]) {
        c.save();c.translate(x,555);c.rotate(-Math.PI/2);
        c.font='bold 137px Impact, Arial Narrow, sans-serif';c.fillStyle='#a83e37';c.textBaseline='middle';c.textAlign='center';
        c.fillText('SOUTHPAW',0,0,738);c.restore();
        badge(c,x,105,43,'#211e1c','#c6a991','S');
      }
      c.strokeStyle='#897e6c'; c.lineWidth=2; c.setLineDash([6,5]);
      for(const y of [9,1009]){
        c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();
      }
    });
    return finish(new T.MeshStandardMaterial({map,roughness:.88}),'leather',.001);
  }
  function buildBoxing() {
    const g=new T.Group(), black=finish(makeMaterial(0x1b1a19,.11,.46),'leather',.0011), nickel=makeMaterial(0xc0c2b5,.86,.25);
    hoop(g,.021,.005,nickel,0,.027);
    for(const x of [-.125,.125]) {
      strand(g,[0,.037,0],[x,.137,.025],.005,nickel);
      strand(g,[0,.044,0],[x*.8,.133,-.07],.005,nickel);
    }
    turned(g,[[0,.105],[.09,.108],[.144,.123],[.159,.148],[.163,.175],[.166,.879],[.163,.94],[.149,.969],[.106,.989],[0,.99]],black);
    const body=cylinder(g,.168,.168,.177,.915,bagPrint());
    body.rotation.y=Math.PI*.5;
    for(const y of [.212,.858]) cylinder(g,.169,.169,y,y+.042,black);
    return g;
  }
  function buildWatch() {
    const g=new T.Group(), gold=polished();
    hoop(g,.112,.014,gold,0,.129);
    cylinder(g,.052,.05,.177,.25,brass());
    for(let i=0;i<5;i++) cylinder(g,.055,.055,.18+i*.012,.185+i*.012,gold);
    const body=mesh(g,new T.SphereGeometry(.381,64,40),brass(),0,.614);
    body.scale.z=.26;
    hoop(g,.345,.035,gold,0,.617,.073);
    const face=canvasTexture(512,512,(c,w,h)=>{
      c.fillStyle='#fff9e5';c.fillRect(0,0,w,h);
      c.strokeStyle='#d6cbb3';c.lineWidth=1.2;
      for(const r of [198,226]){c.beginPath();c.arc(256,256,r,0,TAU);c.stroke();}
      for(let k=0;k<60;k++) {
        c.save(); c.translate(256,256);c.rotate(k*TAU/60);
        c.strokeStyle=k%5?'#afa58c':'#7e7767';c.lineWidth=k%5?1.25:4;c.beginPath();
        c.moveTo(0,-221);c.lineTo(0,k%5?-215:-203);c.stroke();c.restore();
      }
      lettering(c,'lull',256,136,'italic 33px Georgia','#26262d');
      c.lineCap='round'; c.strokeStyle='#292b37';
      for(const [x,y,width] of [[104,215,10],[185,317,16]]) {
        c.lineWidth=width; c.beginPath();c.moveTo(256,256);c.lineTo(x,y);c.stroke();
      }
      c.fillStyle='#433d31';c.beginPath();c.arc(256,256,11,0,TAU);c.fill();
    });
    mesh(g,new T.CircleGeometry(.335,96),new T.MeshStandardMaterial({map:face,roughness:.52}),0,.617,.104);
    const crystal=mesh(g,new T.SphereGeometry(.333,72,32,0,TAU,0,Math.PI/2),new T.MeshPhysicalMaterial({color:0xfffcef,metalness:.13,roughness:.08,clearcoat:1,clearcoatRoughness:.05,transparent:true,opacity:.057,depthWrite:false}),0,.617,.106);
    crystal.geometry.rotateX(Math.PI/2);
    crystal.scale.z=.072;
    return g;
  }
  function buildFashion() {
    const g=new T.Group(), paper=finish(makeMaterial(0xd0ae79,0,.95),'paper',.00135);
    paperPath([[-.13,.017],[.13,.017],[.243,.127],[.243,.973],[-.243,.973],[-.243,.127]],.024,paper,g,[[0,.123,.028]]);
    hoop(g,.036,.009,brass(),0,.123,.016);
    strand(g,[0,0,.015],[0,.132,.025],.006,makeMaterial(0x6f3939));
    decal(g,.454,.78,0,.566,.018,(c,w,h)=>{
      lettering(c,'tessuto',w/2,79,'italic 65px Georgia','#49352c');
      lettering(c,'ATELIER  •  ROMA',w/2,126,'14px Arial','#634737');
      c.strokeStyle='#866e4f';c.lineWidth=2;c.beginPath();c.moveTo(29,166);c.lineTo(w-29,166);c.stroke();
      lettering(c,'N°',80,233,'44px Georgia','#77563e');lettering(c,'017',292,233,'21px monospace','#77563e');
      badge(c,w/2,338,41,'#7b2b31','#dec28e','t');
      c.fillStyle='#44372b';
      let x=77;
      for(let k=0;k<43;k++) {const n=1+((13*k+Math.floor(k/3))%4);c.fillRect(x,418,n,37); x+=n+2.6;}
      lettering(c,'8 059127 001704',w/2,473,'17px monospace','#534334');
    });
    return g;
  }
  function buildMic() {
    const g=new T.Group(), handle=finish(makeMaterial(0x232326,.36,.42),'metal',.0003), nickel=finish(makeMaterial(0xbfc1b9,.79,.37),'metal',.00036);
    cylinder(g,.042,.052,0,.063,nickel);
    cylinder(g,.055,.059,.060,.093,nickel);
    turned(g,[[0,.09],[.053,.09],[.062,.14],[.076,.41],[.096,.64],[.103,.673],[0,.674]],handle);
    cylinder(g,.096,.108,.615,.676,nickel);
    cylinder(g,.105,.109,.668,.693,handle);
    const grillMap=canvasTexture(256,256,(c,w,h)=>{
      c.fillStyle='#1b1b1d';c.fillRect(0,0,w,h);
      c.lineWidth=2;
      for(let j=-256;j<512;j+=12) {
        for(const s of [-1,1]){
          c.strokeStyle=s===1?'#67696a':'#424344';c.beginPath();c.moveTo(j,0);c.lineTo(j+s*256,h);c.stroke();
        }
      }
    });
    grillMap.wrapS=T.RepeatWrapping;grillMap.repeat.set(2,1);
    const head=mesh(g,new T.SphereGeometry(.148,72,56),new T.MeshStandardMaterial({map:grillMap,bumpMap:grillMap,bumpScale:.002,metalness:.48,roughness:.52}),0,.833);
    head.scale.y=1.095;
    cylinder(g,.147,.148,.829,.84,nickel);
    decal(g,.053,.36,0,.393,.082,(c,w,h)=>{
      c.save();c.translate(w/2,h/2);c.rotate(-Math.PI/2);
      lettering(c,'ROOM TONE',0,0,'bold 69px Arial','#e6dfd1');c.restore();
    });
    return g;
  }
  function buildHotel() {
    const g=new T.Group(), gold=brass();
    hoop(g,.058,.012,polished(),0,.076,.023);
    const points=[];
    for(let i=0;i<96;i++){
      const a=i*TAU/96, fraction=(1-Math.cos(a))/2;
      points.push([.275*Math.sin(a)*(1.14-.4*fraction),.085+.9*fraction]);
    }
    paperPath(points,.046,gold,g,[[0,.134,.027]]);
    const border=points.map(([x,y])=>new T.Vector3(x*.91,-(.53+(y-.53)*.94),.026));
    const ridge=new T.CatmullRomCurve3(border,true);
    mesh(g,new T.TubeGeometry(ridge,100,.005,6,true),polished());
    decal(g,.426,.68,0,.534,.028,(c,w,h)=>{
      lettering(c,'A L D E R',w/2,84,'bold 28px Georgia','#725022');
      lettering(c,'7',w/2,263,'260px Georgia','#493019');
      c.strokeStyle='#89632d';c.lineWidth=2;c.beginPath();c.moveTo(87,404);c.lineTo(296,404);c.stroke();
      lettering(c,'✧',w/2,451,'43px Georgia','#855e24');
    });
    return g;
  }
  const builders=[buildPlumb,buildTea,buildLight,buildBoxing,buildWatch,buildFashion,buildMic,buildHotel];
  function studioEnvironment(renderer) {
    const map=canvasTexture(1024,512,(c,w,h)=>{
      const fill=c.createLinearGradient(0,0,0,h);
      fill.addColorStop(0,'#fffefa');fill.addColorStop(.34,'#d4cec1');fill.addColorStop(.53,'#605b53');fill.addColorStop(.77,'#aca498');fill.addColorStop(1,'#7e7367');
      c.fillStyle=fill;c.fillRect(0,0,w,h);
      for(const [x,y,width,height,colour] of [[90,25,170,230,'#fffef4'],[510,115,65,320,'#443c35'],[710,80,176,248,'#fffdf7'],[120,275,260,100,'#39352f'],[605,65,24,230,'#ffffff']]) {
        c.shadowBlur=12;c.shadowColor=colour;
        c.fillStyle=colour;c.fillRect(x,y,width,height);
      }
      c.shadowBlur=0;
      const sweep=c.createRadialGradient(352,90,4,352,90,150);
      sweep.addColorStop(0,'rgba(255,255,253,1)');sweep.addColorStop(.5,'rgba(255,254,249,.67)');sweep.addColorStop(1,'rgba(255,254,249,0)');
      c.fillStyle=sweep;c.fillRect(190,0,320,245);
    });
    map.mapping=T.EquirectangularReflectionMapping;
    const gen=new T.PMREMGenerator(renderer);
    const env=gen.fromEquirectangular(map);
    gen.dispose();map.dispose();
    return env;
  }
  function create(container) {
    let renderer,scene,camera,swing,twist,env,asset,theme=-1,screenSide=0,lastDensity=0;
    const cache=[];
    let fallback;
    const lightCone=document.createElement('div');
    lightCone.setAttribute('aria-hidden','true');
    lightCone.style.cssText='position:absolute;top:0;left:0;pointer-events:none;transform-origin:50% 0;filter:blur(7px);background:linear-gradient(180deg,rgba(255,220,154,.28),rgba(255,214,138,.1) 52%,transparent);clip-path:polygon(26% 0,74% 0,100% 100%,0 100%);display:none;';
    container.appendChild(lightCone);
    try {
      renderer=new T.WebGLRenderer({alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});
      renderer.setClearColor(0,0);
      renderer.outputColorSpace=T.SRGBColorSpace;
      scene=new T.Scene(); env=studioEnvironment(renderer);scene.environment=env.texture;
      camera=new T.OrthographicCamera(-.68,.68,.68,-.68,.1,15);
      camera.position.set(0,0,5);
      scene.add(new T.HemisphereLight(0xfffcf4,0xafa393,1.5));
      const key=new T.DirectionalLight(0xfff9eb,2.05);key.position.set(-3,5,4);scene.add(key);
      const fill=new T.DirectionalLight(0xffffff,.62);fill.position.set(3,1,2);scene.add(fill);
      swing=new T.Group();twist=new T.Group();swing.add(twist);scene.add(swing);
      container.appendChild(renderer.domElement);
    } catch(error) {
      if(renderer) renderer.dispose();
      renderer=null; fallback=document.createElement('img');fallback.alt='';container.appendChild(fallback);
    }
    const surface=renderer?renderer.domElement:fallback;
    surface.style.cssText='position:absolute;left:0;top:0;display:block;pointer-events:none;transform-origin:50% 50%;user-select:none;max-width:none;';
    function set(index) {
      const next=Math.max(0,Math.min(7,Number(index)||0));
      if(next===theme) return;
      theme=next;
      lightCone.style.display=theme===2?'block':'none';
      if(fallback){fallback.src=fallbackPath+theme+'.png';return;}
      if(asset) twist.remove(asset);
      asset=cache[theme]||(cache[theme]=builders[theme]());
      twist.add(asset);
    }
    function render({x,y,size,angle=0,spin=0,time=0}) {
      if(theme<0)set(0);
      if(!Number.isFinite(x+y+size) || size<1)return;
      if(theme===2){
        lightCone.style.width=(size*1.95)+'px';
        lightCone.style.height=(size*1.3)+'px';
        lightCone.style.transform=`translate3d(${x+Math.sin(angle)*size*.64-size*.975}px,${y+Math.cos(angle)*size*.64}px,0) rotate(${-angle}rad)`;
      }
      // Centering the drawing buffer on the model reduces transparent fill, even at a wide swing.
      const side=Math.max(4,Math.round(1.36*size));
      const density=Math.min(window.devicePixelRatio||1,2048/side);
      if(side!==screenSide || density!==lastDensity) {
        screenSide=side;
        lastDensity=density;
        if(renderer) renderer.setDrawingBufferSize(side,side,density);
        surface.style.width=side+'px';surface.style.height=side+'px';
        surface.style.filter=`drop-shadow(${(size*.15).toFixed(1)}px ${(size*.24).toFixed(1)}px ${Math.max(1,size*.028).toFixed(1)}px rgba(24,22,17,.25)) drop-shadow(${(size*.06).toFixed(1)}px ${(size*.11).toFixed(1)}px ${Math.max(1.5,size*.048).toFixed(1)}px rgba(24,22,17,.085))`;
      }
      const midpointX=.5*Math.sin(angle),midpointY=.5*Math.cos(angle);
      surface.style.transform=`translate3d(${(x+size*midpointX-side/2).toFixed(2)}px,${(y+size*midpointY-side/2).toFixed(2)}px,0)`+
        (fallback?` rotate(${-angle}rad)`:'');
      if(!renderer)return;
      swing.rotation.z=angle;
      swing.position.set(-midpointX,midpointY,0);
      twist.rotation.y=spin+.12*Math.sin(time*.86);
      twist.rotation.x=theme===2?-.09:.045;
      renderer.render(scene,camera);
    }
    function dispose() {
      surface.remove();
      lightCone.remove();
      if(!renderer)return;
      for(const model of cache.filter(Boolean))model.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}});
      env.dispose();renderer.dispose();
    }
    return {set,render,dispose};
  }
  window.SwayObjects={create};
})();
