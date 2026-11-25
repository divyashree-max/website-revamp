// Aperture sampled from the supplied recording at 5.10–5.45 seconds.
// Values are the remaining scene width relative to the recorded viewport.
export const APERTURE_SAMPLES=[1.65,.84,.72,.52,.39,.23,.16,0];
export const ease=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n)};
export function apertureFrame(progress,width,height,origin=.7){
 const t=Math.max(0,Math.min(1,(progress-.14)/.31)),f=t*(APERTURE_SAMPLES.length-1),i=Math.min(APERTURE_SAMPLES.length-2,Math.floor(f)),u=f-i;
 const remaining=APERTURE_SAMPLES[i]+(APERTURE_SAMPLES[i+1]-APERTURE_SAMPLES[i])*u;
 const cx=(origin+(.71-origin)*ease(progress/.72))*width,cy=height*.5;
 const rx=remaining*width*.5,ry=remaining*height*1.325;
 return {cx,cy,rx,ry};
}
export function aperturePath(a,offsetX=0,offsetY=0){
 const x=a.cx-offsetX,y=a.cy-offsetY,r=a.rx,h=a.ry;
 return `M ${x-r*.60} ${y-h} L ${x+r*.60} ${y-h} C ${x+r*.90} ${y-h*.60} ${x+r} ${y-h*.25} ${x+r} ${y} C ${x+r} ${y+h*.25} ${x+r*.90} ${y+h*.60} ${x+r*.60} ${y+h} L ${x-r*.60} ${y+h} C ${x-r*.90} ${y+h*.60} ${x-r} ${y+h*.25} ${x-r} ${y} C ${x-r} ${y-h*.25} ${x-r*.90} ${y-h*.60} ${x-r*.60} ${y-h} Z`;
}
