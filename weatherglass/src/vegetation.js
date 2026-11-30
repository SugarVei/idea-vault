// Botanical sprays are painted onto transparent cards and arranged around a
// branching wood skeleton. Holes between the twigs stay open in the shadow map.
export function createForest(T, parent, {ground, shore, noise, shadowMap}) {
  let seed=195216;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rand(),tau=Math.PI*2,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
  const group=new T.Group();group.name='Spruce, larch and deciduous groves';parent.add(group);
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  function paintSpray(kind) {
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=192;
    const ctx=canvas.getContext('2d');
    function stroke(x,y,xx,yy,style,width) {
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.strokeStyle=style;ctx.lineWidth=width;ctx.stroke();
    }
    function leaf(x,y,length,width,a,style) {
      ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,0);
      ctx.quadraticCurveTo(length*.28,-width*1.1,length,width*.03);
      ctx.quadraticCurveTo(length*.44,width,0,0);ctx.fillStyle=style;ctx.fill();ctx.restore();
    }
    ctx.lineCap='round';ctx.lineJoin='round';
    const evergreen=kind==='spruce'||kind==='larch';
    const axis=x=>99-10*Math.sin(x/230*Math.PI)-8*x/240;
    for(let j=0;j<7;j++)stroke(j*33,axis(j*33),(j+1)*33,axis((j+1)*33),'#6d6550',3.6-j*.40);
    const layers=evergreen?16:11;
    for(let j=0;j<layers;j++)for(const side of [-1,1]){
      const t=(j+range(.26,.78))/layers,x=12+t*212,y=axis(x);
      const length=(evergreen?79:71)*(1-t*.57)*range(.82,1.07);
      const dir=side*range(.68,1.21),dx=Math.cos(dir)*length,dy=Math.sin(dir)*length;
      const endX=x+dx,endY=y+dy;
      stroke(x,y,endX,endY,evergreen?'#455139':'#6b6243',1.7-.55*t);
      if(evergreen){
        for(let k=0;k<15;k++)for(const wing of [-1,1]){
          const f=k/16, px=x+f*dx,py=y+f*dy;
          const ray=dir+wing*range(.36,1.03),w=(1-f*.57)*(kind==='larch'?18:24)*range(.44,1.13);
          const shade=(f*.33+t*.24+rand()*.43);
          const lum=kind==='larch'?27+shade*27:22+shade*27;
          stroke(px,py,px+Math.cos(ray)*w,py+Math.sin(ray)*w,`hsl(${82+rand()*39} 22% ${lum}%)`,range(1.35,2.15));
        }
      }else{
        for(let k=0;k<9;k++)for(const wing of [-1,1]){
          const f=(k+rand()*.48)/9,px=x+dx*f,py=y+dy*f;
          const a=dir+wing*range(.56,1.22),twig=(1-.44*f)*range(7,18),tx=px+Math.cos(a)*twig,ty=py+Math.sin(a)*twig;
          stroke(px,py,tx,ty,'#665c41',.9);
          const hue=kind==='aspen'?range(68,97):range(78,113);
          const light=range(24,48)+5*t;
          leaf(tx,ty,range(11,23),range(3.8,7.7),a,`hsl(${hue} ${range(21,37)}% ${light}%)`);
          leaf(px+(tx-px)*.56,py+(ty-py)*.56,range(9,17),range(4.1,6.7),a+.68,`hsl(${hue-2} 28% ${light+3}%)`);
          leaf(tx-2,ty+1,range(9,18),range(4.2,7.0),a-.66,`hsl(${hue+4} 29% ${light-2}%)`);
          if(kind==='blossom'&&rand()>.19){
            const budX=tx+Math.cos(a)*8,budY=ty+Math.sin(a)*8;
            const hue=range(333,354),r=range(2.2,4.6);
            for(let m=0;m<5;m++){
              const ph=m*tau/5;ctx.beginPath();ctx.arc(budX+r*.62*Math.cos(ph),budY+r*.62*Math.sin(ph),r*.63,0,tau);
              ctx.fillStyle=`hsl(${hue} ${range(25,49)}% ${range(65,87)}%)`;ctx.fill();
            }
          }
        }
      }
    }
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    return tex;
  }
  function crownTexture(needle) {
    const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
    const c=canvas.getContext('2d');
    for(let i=0;i<1800;i++){
      const x=rand()*128,y=rand()*128,shade=Math.round(range(149,244));c.fillStyle=`rgb(${shade},${shade},${shade})`;
      const w=range(1.3,3.8),h=needle?w*.27:w*range(.43,.80);
      const a=rand()*tau;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill();
    }
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
    return tex;
  }
  function buffers(){return {pos:[],norm:[],col:[],uv:[],coarse:[]};}
  function vertex(b,p,n,c,u=0,y=0){b.pos.push(p.x,p.y,p.z);b.norm.push(n.x,n.y,n.z);b.col.push(c.r,c.g,c.b);b.uv.push(u,y);}
  function geometry(b){
    const g=new T.BufferGeometry();
    for(const [name,data,size] of [['position',b.pos,3],['normal',b.norm,3],['color',b.col,3],['uv',b.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
    g.computeBoundingSphere();
    if(b.coarse.length&&b.coarse.length<b.pos.length/3){
      const coarse=new T.BufferGeometry();
      for(const key of Object.keys(g.attributes))coarse.setAttribute(key,g.getAttribute(key));
      coarse.setIndex(b.coarse);coarse.boundingSphere=g.boundingSphere;g.userData.coarse=coarse;
    }
    return g;
  }
  const barkCol=new T.Color();
  const shell=new T.IcosahedronGeometry(1,0).attributes.position;
  const coreTint=new T.Color();
  function leafyVolume(b,center,along,radius,length,height,needle) {
    const d=along.clone();d.y=0;d.normalize();const side=v(-d.z,0,d.x),hue=rand();
    for(let i=0;i<shell.count;i++){
      const x=shell.getX(i),y=shell.getY(i),z=shell.getZ(i);
      const jitter=.80+.31*noise(7*x+3*y+hue*39,5*z+3*y);
      const p=center.clone().addScaledVector(d,x*length*jitter).addScaledVector(side,z*radius*jitter);
      p.y+=y*height*jitter+.12*height*x;
      const n=v(d.x*x+side.x*z,y*.74+.36,d.z*x+side.z*z).normalize();
      const base=needle?'#59735c':'#647959';
      coreTint.set(base).multiplyScalar(.70+.30*(y+.9)+.17*noise(x*9+hue,y*4+z*5));
      vertex(b,p,n,coreTint,2.*(Math.atan2(z,x)+Math.PI)/tau,1.+2.*Math.asin(y)/Math.PI);
    }
  }
  function stalk(b,a,end,thick,tip,color,sides=5) {
    const first=b.pos.length/3;
    const dir=end.clone().sub(a).normalize(),right=v(dir.y, -dir.x,0).normalize(),back=dir.clone().cross(right);
    if(right.lengthSq()<.01)right.set(1,0,0);
    const normals=[],start=[],finish=[];
    for(let k=0;k<sides;k++){
      const angle=k*tau/sides,n=right.clone().multiplyScalar(Math.cos(angle)).addScaledVector(back,Math.sin(angle));
      normals.push(n);start.push(a.clone().addScaledVector(n,thick));finish.push(end.clone().addScaledVector(n,tip));
    }
    for(let k=0;k<sides;k++){
      const next=(k+1)%sides;
      barkCol.set(color).multiplyScalar(range(.78,1.21));
      for(const [ring,j] of [[start,k],[start,next],[finish,k],[finish,k],[start,next],[finish,next]])vertex(b,ring[j],normals[j],barkCol);
    }
    if(thick>.006)for(let i=first;i<b.pos.length/3;i++)b.coarse.push(i);
  }
  function spray(b,origin,tip,width,tilt,shade,twist=0) {
    const first=b.pos.length/3;
    const f=tip.clone().sub(origin),side=v(-f.z,0,f.x).normalize();
    const up=side.clone().cross(f).normalize();if(up.y<0)up.negate();
    const lateral=side.multiplyScalar(Math.cos(tilt)).addScaledVector(up,Math.sin(tilt));
    const n=f.clone().normalize();n.y=.69+Math.abs(n.y)*.38;n.normalize();
    const mid=origin.clone().lerp(tip,.50);mid.y+=twist;
    const centerTint=new T.Color().setScalar(shade*.67),tipTint=new T.Color().setScalar(shade);
    for(const [from,to,u0,u1,w0,w1] of [[origin,mid,0,.5,width*.91,width],[mid,tip,.5,1,width,width*.73]]){
      const x=from.clone().addScaledVector(lateral,-w0),y=from.clone().addScaledVector(lateral,w0);
      const z=to.clone().addScaledVector(lateral,-w1),w=to.clone().addScaledVector(lateral,w1);
      for(const [p,u,yy] of [[x,u0,0],[y,u0,1],[z,u1,0],[z,u1,0],[y,u0,1],[w,u1,1]])vertex(b,p,n,u<.5?centerTint:tipTint,u,yy);
    }
    // A single planar card has the same UVs and silhouette at smaller sizes.
    for(const i of [0,1,8,8,1,11])b.coarse.push(first+i);
  }
  function tree(kind,variant) {
    const leaves=buffers(),wood=buffers(),core=buffers(),pine=kind==='spruce'||kind==='larch',birch=kind==='aspen';
    const bark=birch?'#aa9e7b':pine?'#59473a':'#645542';
    if(pine){
      const lean=v(range(-.048,.048),0,range(-.04,.04));
      const axis=y=>v(lean.x*y*y,y,lean.z*y*y);
      for(let j=0;j<4;j++)stalk(wood,axis(j*.25),axis((j+1)*.25),.023*(1-j*.22),.023*(.78-j*.22),bark,6);
      const tiers=kind==='larch'?8:10,phase=rand()*tau;
      for(let level=0;level<tiers;level++){
        const y=.13+level*(.84/(tiers-1)),t=(y-.13)/.84;
        const count=level>tiers-3?4:6+(variant%2);
        const radial=(kind==='larch'?.31:.25)*(1-.92*t)**.76;
        for(let j=0;j<count;j++){
          const a=phase+j*tau/count+level*2.34+range(-.23,.23);
          const len=radial*range(.76,1.14),o=axis(y+range(-.018,.018));
          const mid=o.clone().add(v(Math.cos(a)*len*.45,-len*.23,Math.sin(a)*len*.45));
          const tip=o.clone().add(v(Math.cos(a)*len, len*range(-.22,.30),Math.sin(a)*len));
          if(j%3===0||level<3){
            const axis=tip.clone().sub(o);
            leafyVolume(core,o.clone().lerp(tip,.49),axis,len*.21,len*.40,len*.16,true);
          }
          if(level%2===0&&j%2===0)stalk(wood,o,tip,.0062*(1-t*.7),.0018,bark,3);
          spray(leaves,o,tip,len*range(.27,.40),range(-.42,.42),range(.68,1.2),-len*.14);
          // The downturned secondary sprays give the bough thickness in side view.
          const wings=(j+level)%3===0?[-1,1]:[(j+level)%2?1:-1];
          for(const side of wings){
            const ca=a+side*range(.45,.88);
            const end=mid.clone().add(v(Math.cos(ca)*len*.55,-len*range(.18,.58),Math.sin(ca)*len*.55));
            spray(leaves,mid,end,len*.15,range(-.7,.7),range(.65,.98),-len*.06);
          }
        }
      }
    }else{
      const top=v(range(-.055,.055),birch?.67:.51,range(-.055,.055));
      const fork=v(top.x*.44,top.y*.47,top.z*.72);
      stalk(wood,v(0,-.02,0),fork,.031,.023,bark,7);stalk(wood,fork,top,.023,.010,bark,6);
      const arms=birch?9:10;
      for(let k=0;k<arms;k++){
        const t=k/(arms-1),a=k*2.40+variant*.63+range(-.31,.31);
        const crownWidth=birch?.24:.34, len=crownWidth*(.66+.38*Math.sin(t*Math.PI))*range(.82,1.10);
        const origin=fork.clone().lerp(top,t);
        const elbow=origin.clone().add(v(Math.cos(a)*len*.54,.13+rand()*.08,Math.sin(a)*len*.54));
        const end=elbow.clone().add(v(Math.cos(a+.23)*len*.35,.09+rand()*.11,Math.sin(a+.23)*len*.35));
        const outward=end.clone().sub(origin);
        leafyVolume(core,end.clone().add(v(0,.014,0)),outward,.068+.028*rand(),.10+.04*rand(),.068+.040*rand(),false);
        if(k%2===0)leafyVolume(core,elbow.clone().add(v(0,.034,0)),outward,.080,.080,.070,false);
        for(let axis=0;axis<6;axis++){
          const a=k*.72+axis*2.4,y=(axis+.5)/3-1,r=Math.sqrt(1-y*y);
          const dir=v(Math.cos(a)*r,y,Math.sin(a)*r),begin=end.clone().addScaledVector(dir,.035);
          spray(leaves,begin,end.clone().addScaledVector(dir,.162),.058,range(-1.36,1.36),range(.82,1.15),.014);
        }
        stalk(wood,origin,elbow,.016*(1-.48*t),.009,bark,4);stalk(wood,elbow,end,.009,.003,bark,3);
        for(let j=0;j<4;j++){
          const anchor=elbow.clone().lerp(end,j*.24),angle=a+(j-1.5)*.97+range(-.46,.46);
          const span=.085+rand()*.105,twig=anchor.clone().add(v(Math.cos(angle)*span,.045+rand()*.11,Math.sin(angle)*span));
          stalk(wood,anchor,twig,.0046,.0014,bark,3);
          for(let m=0;m<4;m++){
            const phi=angle+(m-1.5)*1.25+range(-.28,.28),length=range(.14,.24);
            const p=anchor.clone().lerp(twig,.32+.19*m),sprig=p.clone().add(v(Math.cos(phi)*length,range(-.108,.152),Math.sin(phi)*length));
            spray(leaves,p,sprig,length*.52,range(-1.36,1.36),range(.71,1.21),range(-.024,.026));
          }
        }
      }
    }
    return {wood:geometry(wood),leaves:geometry(leaves),core:geometry(core)};
  }
  const kinds=['spruce','larch','oak','aspen','blossom'];
  const mats={},coreMats={},time={value:0},wind={value:0};
  const coreTextures=[crownTexture(true),crownTexture(false)];
  for(const kind of kinds){
    const mat=new T.MeshStandardMaterial({map:paintSpray(kind),vertexColors:true,roughness:.97,side:T.DoubleSide,alphaTest:.30});
    mat.shadowSide=T.DoubleSide;
    mat.onBeforeCompile=shader=>{
      shader.uniforms.uFoliageTime=time;shader.uniforms.uFoliageWind=wind;
      shader.vertexShader='uniform float uFoliageTime,uFoliageWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        float phase=dot(instanceMatrix[3].xz,vec2(2.4,1.7));
        transformed.x+=position.y*position.y*sin(uFoliageTime*1.8+phase+position.y*4.)*uFoliageWind*.037;
      `);
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nif(!gl_FrontFacing) normal=-normal;')
        .replace('#include <opaque_fragment>','outgoingLight += diffuseColor.rgb * .12;\n#include <opaque_fragment>');
    };
    mats[kind]=mat;
    const coreMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,map:coreTextures[Number(kind!=='spruce'&&kind!=='larch')],alphaTest:.58});
    coreMats[kind]=coreMat;
  }
  const barkMat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1});
  const spots=Object.fromEntries(kinds.map(k=>[k,[[],[]]])),shadows=[];
  const occupied=[];
  for(let i=0;i<2150;i++){
    const x=range(-3.88,3.88),z=range(-2.73,2.69),dry=shore(x,z);
    if(dry<.115||Math.abs(x+1.58)<.39&&Math.abs(z-.39)<.34)continue;
    const y=ground(x,z);if(y>2.24)continue;
    const slope=Math.hypot(ground(x+.052,z)-y,ground(x,z+.052)-y)/.052;
    if(slope>1.10||rand()>.11+.66*noise(x*1.27+74,z*1.37)**1.28)continue;
    const front=clamp((z-.35)/2.22);
    if(rand()<.71*front)continue;
    if(occupied.some(p=>(p[0]-x)**2+(p[1]-z)**2<.0205))continue;
    const evergreen=rand()<(y>.90?.88:.45),thicket=noise(x*1.19+5,z*1.29);
    const kind=evergreen?(rand()<.20?'larch':'spruce'):thicket>.62&&rand()<.20?'blossom':rand()<.32?'aspen':'oak';
    const young=rand()<.37;
    const height=(young?range(.16,.39):evergreen?range(.44,.95):range(.37,.73))*(.71+.29*clamp((dry-.12)/.47));
    const approach=(z-.39)/3.06;
    if(approach>0&&approach<1&&Math.abs(x+1.58+1.29*approach)<.37+.065*approach&&height>.16)continue;
    const size=height*range(.84,1.22), angle=rand()*tau;
    const shade=range(.75,1.12),tint=new T.Color().setRGB(shade*range(.84,1.07),shade,shade*range(.81,1.02));
    spots[kind][i%2].push([x,y-.012,z,size,height,angle,tint]);
    if(slope<.50)shadows.push([x,y+.015,z,size*.77,size*.77,angle,null]);
    occupied.push([x,z]);
  }
  const dummy=new T.Object3D(),levels=[];
  function batch(g,mat,list,cast){
    if(!list.length)return;
    const m=new T.InstancedMesh(g,mat,list.length);
    list.forEach(([x,y,z,w,h,a,tint],i)=>{
      dummy.position.set(x,y,z);dummy.scale.set(w,h,w);dummy.rotation.set(0,a,0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);
      if(tint)m.setColorAt(i,tint);
    });
    m.computeBoundingSphere();m.castShadow=cast;m.receiveShadow=cast;group.add(m);
    if(g.userData.coarse)levels.push({mesh:m,full:g,coarse:g.userData.coarse});
  }
  for(const kind of kinds)for(let i=0;i<2;i++){
    const geo=tree(kind,i);
    batch(geo.wood,barkMat,spots[kind][i],true);batch(geo.core,coreMats[kind],spots[kind][i],true);
    batch(geo.leaves,mats[kind],spots[kind][i],true);
  }
  const shadowsMat=new T.MeshBasicMaterial({map:shadowMap,color:0x192319,transparent:true,depthWrite:false});
  batch(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shadowsMat,shadows,false);
  const seasonTint={
    spruce:['#ffffff','#f5ffe9','#eadaad','#c8d9db'],larch:['#f5ffd2','#e3f0bb','#ffc46f','#aba99c'],
    oak:['#ffffff','#e5f0c2','#ff9d47','#b6aaa0'],aspen:['#f1ffd3','#eafaad','#ffcb67','#c2b7aa'],
    blossom:['#ffffff','#a2bd88','#e0a36c','#bfaeaa']
  };
  for(const k of kinds)seasonTint[k]=seasonTint[k].map(c=>new T.Color(c));
  let low=false;
  return {update(dt,t,env){
    const season=clamp(Math.round(env.season??0),0,3),f=1-Math.exp(-dt*3.);
    const scale=parent.parent?.userData.renderScale??1, useLow=low?scale<.88:scale<.77;
    if(low!==useLow){
      low=useLow;for(const part of levels)part.mesh.geometry=low?part.coarse:part.full;
    }
    time.value=t;wind.value=clamp((env.wind??0)+.30*(env.rain??0));
    for(const k of kinds){mats[k].color.lerp(seasonTint[k][season],f);coreMats[k].color.copy(mats[k].color);}
  }};
}
