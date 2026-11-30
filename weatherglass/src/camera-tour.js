// The eye and subject travel on separate rails so the waterfall and cottage
// stay in focus as the camera approaches the diorama.
export function createCameraTour(T,camera) {
  const vector=([x,y,z])=>new T.Vector3(x,y,z);
  const eyes=[
    [2.4,2.17,6.6],[1.64,1.44,4.64],[.82,1.20,3.92],
    [-.33,1.27,4.11],[-2.68,1.49,3.85],[-3.76,2.34,4.52],
    [-1.48,3.78,5.23],[2.56,3.28,6.59],[3.08,2.6,7.35]
  ].map(vector);
  const subjects=[
    [0,1.05,-.72],[-.42,1.17,-.91],[-.53,1.22,-.98],
    [-1.31,1.02,-.04],[-1.50,.96,-.04],[-1.08,1.25,-.75],
    [-.19,1.29,-.93],[.68,.9,.15],[.37,1.02,-.24]
  ].map(vector);
  const rail=new T.CatmullRomCurve3(eyes,true),gaze=new T.CatmullRomCurve3(subjects,true);
  const startEye=new T.Vector3(),startGaze=new T.Vector3(),eye=new T.Vector3();
  const subject=new T.Vector3();
  let time=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  return {
    subject,
    start(previousSubject){
      time=0;startEye.copy(camera.position);startGaze.copy(previousSubject);subject.copy(previousSubject);
    },
    update(dt){
      time+=dt;
      const u=reduced.matches?.11:((time/53)%1);
      rail.getPoint(u,eye);gaze.getPoint(u,subject);
      if(camera.aspect<1)eye.lerp(subject,-.18*(1-camera.aspect));
      const blend=reduced.matches?1:T.MathUtils.smootherstep(time,0,2.1);
      eye.lerp(startEye,1-blend);subject.lerp(startGaze,1-blend);
      camera.position.copy(eye);camera.lookAt(subject);camera.updateMatrixWorld();
    }
  };
}
