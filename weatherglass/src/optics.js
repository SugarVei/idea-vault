// Render the scene in linear light, then expose it once. The scene depth keeps
// the focus on the subject as the camera travels from the cabinet to the lake.
export function createOptics(T, renderer, camera) {
  const hdr = renderer.extensions.has('EXT_color_buffer_float');
  const target = new T.WebGLRenderTarget(1,1,{
    type:hdr ? T.HalfFloatType : T.UnsignedByteType,
    minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,depthBuffer:true,
    samples:Math.min(2,renderer.capabilities.maxSamples)
  });
  target.texture.generateMipmaps=true;
  target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
  const uniforms={
    source:{value:target.texture}, depthImage:{value:target.depthTexture},
    pixel:{value:new T.Vector2(1,1)}, worldFromClip:{value:new T.Matrix4()},
    eye:{value:new T.Vector3()},forward:{value:new T.Vector3()},sunVector:{value:new T.Vector3()},
    focus:{value:10},aperture:{value:.65},day:{value:1},waterVapor:{value:0},clock:{value:0},economy:{value:0}
  };
  const material=new T.ShaderMaterial({
    uniforms, depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 st;void main(){st=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 st;uniform sampler2D source,depthImage;uniform vec2 pixel;
      uniform mat4 worldFromClip;uniform vec3 eye,forward,sunVector;
      uniform float focus,aperture,day,waterVapor,clock,economy;
      vec3 sampleColor(vec2 p){return texture2D(source,clamp(p,vec2(.0001),vec2(.9999))).rgb;}
      float filmLuma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
      vec3 positionAt(vec2 uv){
        float d=texture2D(depthImage,uv).r;
        vec4 p=worldFromClip*vec4(uv*2.-1.,d*2.-1.,1.);
        return p.xyz/p.w;
      }
      float beams(vec3 p){
        vec2 uv=p.xz-sunVector.xz*(p.y/max(.2,sunVector.y));
        float ribbon=exp(-pow((uv.x+.28*uv.y+1.22)*1.35,2.));
        ribbon+=.56*exp(-pow((uv.x+.20*uv.y-.85)*2.8,2.));
        return ribbon*(.78+.22*sin(uv.x*7.8+uv.y*.46+clock*.06));
      }
      void main(){
        vec3 world=positionAt(st),ray=normalize(world-eye);
        float dist=distance(eye,world);
        float axial=max(1.,dot(world-eye,forward));
        float coc=clamp(abs(focus-axial)/axial*6.4*aperture,0.,3.);
        vec3 center=sampleColor(st),color=center*2.;
        vec3 normal=cross(dFdx(world),dFdy(world));normal*=inversesqrt(max(.000000001,dot(normal,normal)));
        normal*=dot(normal,-ray)<0.?-1.:1.;
        float occlusion=0.;
        for(int i=0;i<8;i++){
          if(economy>.5 && i>=4)break;
          float a=float(i)*2.39996;
          vec2 off=vec2(cos(a),sin(a))*pixel;
          float ring=sqrt((float(i)+.65)/mix(8.,4.,economy));
          color+=sampleColor(st+off*(.20+coc)*ring);
          vec3 delta=positionAt(clamp(st+off*ring*clamp(.23/(pixel.y*axial),6.,34.),0.,1.))-world;
          float len=length(delta);
          occlusion+=max(dot(normal,delta/max(.00001,len))-.095,0.)*(1.-smoothstep(.075,.56,len));
        }
        vec3 soft=textureLod(source,st,3.4).rgb;
        color=color/(10.-4.*economy)*(1.-min(.38,occlusion*.137*(1.+economy)))+soft*smoothstep(1.,3.,filmLuma(soft))*.073;
        // Integrate only the visible segment inside the case. Foreground wood
        // and opaque peaks bound the path so that shafts don't wash over them.
        vec3 inv=sign(ray)/max(abs(ray),vec3(.00001));
        vec3 v0=(vec3(-3.99,.22,-2.84)-eye)*inv,v1=(vec3(3.99,4.48,2.84)-eye)*inv;
        vec3 nearB=min(v0,v1),farB=max(v0,v1);
        float a=max(0.,max(nearB.x,max(nearB.y,nearB.z)));
        float b=min(dist,min(farB.x,min(farB.y,farB.z)));
        if(b>a){
          float haze=0.;
          for(int j=0;j<5;j++){
            vec3 q=eye+ray*mix(a,b,(float(j)+.5)/5.);
            haze+=beams(q)*exp(-abs(q.y-1.4)*.42);
          }
          color+=vec3(1.,.80,.53)*haze*.20*(b-a)*(.007+.015*waterVapor)*day;
          color=mix(color,vec3(.13,.22,.25)*(.23+.77*day),min(.082,(b-a)*.006));
        }
        float y=filmLuma(color);
        color=mix(vec3(y),color,1.045);
        color*=mix(vec3(.80,.93,1.03),vec3(1.035,1.006,.96),smoothstep(.035,.52,y));
        float vign=dot(st-.5,st-.5);
        color*=1.-vign*.25;
        gl_FragColor=vec4(max(color,vec3(0.)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const screen=new T.Scene(), projection=new T.Camera();
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const quad=new T.Mesh(g,material);quad.frustumCulled=false;screen.add(quad);
  const buffer=new T.Vector2();
  return {
    resize(scale=1){
      renderer.getDrawingBufferSize(buffer);
      target.samples=scale<.87?0:Math.min(2,renderer.capabilities.maxSamples);
      uniforms.economy.value=scale<.87?1:0;
      target.setSize(buffer.x,buffer.y);uniforms.pixel.value.set(1/buffer.x,1/buffer.y);
    },
    render(scene,focusPoint,key,state,time){
      const u=uniforms;
      u.worldFromClip.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);
      u.eye.value.copy(camera.position);camera.getWorldDirection(u.forward.value);u.sunVector.value.copy(key.position).normalize();
      u.focus.value=camera.position.distanceTo(focusPoint);
      u.aperture.value=state.touring?.61:.35;
      u.day.value=state.daylight;u.waterVapor.value=state.fog+state.rain*.35;u.clock.value=time;
      renderer.setRenderTarget(target);renderer.render(scene,camera);
      renderer.setRenderTarget(null);renderer.render(screen,projection);
    }
  };
}
