import {gsap} from 'gsap';
import {apertureFrame,aperturePath,ease} from './product-aperture.js';
import {PRODUCT_CONTENT,PRODUCT_IDS,productPath} from './product-content.js';
import {productPageMarkup} from './product-page-template.js';

/** Native history + one shared renderer. The route owns UI progress; the renderer owns camera writes. */
export function mountProductPages({studio,preference,signal,suspendHome=()=>{}}){
 const engagedProducts=new Set();
 let page=null,detail=null,tween=null,token=0,returnY=null,homeIndex=0,homeLocal=.82,placeholder=null,visuals=null,observer=null,curtain=null,oldCopy=null,drag=null,routeBusy=false,pageEvents=null,returnWidth=innerWidth,returnHeight=innerHeight;
 history.scrollRestoration='manual';
 const homePath=productPath('dna').replace(/products\/dna\/$/,''),routeId=()=>location.pathname.match(/\/products\/(dna|orbit|matrix|helix)\/?$/)?.[1];
 const loader=document.createElement('p');loader.className='detail-loading';loader.setAttribute('role','status');loader.hidden=true;document.body.append(loader);
 function wake(){studio.setProductDetail(detail)}
 function paint(){if(!detail)return;const p=detail.progress,a=apertureFrame(p,innerWidth,innerHeight,detail.originCenter);detail.cameraProgress=ease(Math.min(1,p/.72));detail.aperture=a;page?.style.setProperty('--detail-enter',String(ease((p-.56)/.34)));if(curtain)curtain.style.clipPath=`path("${aperturePath(a)}")`;if(oldCopy){oldCopy.style.clipPath=`path("${aperturePath(a,parseFloat(oldCopy.style.left),parseFloat(oldCopy.style.top))}")`;oldCopy.style.opacity=String(1-ease(p/.34))}wake()}
 function animate(to){tween?.kill();return new Promise(resolve=>{if(preference.matches||(detail.direct&&to===1)){detail.progress=to;paint();resolve();return}tween=gsap.to(detail,{progress:to,duration:to?1.2:.9,ease:'none',onUpdate:paint,onComplete:resolve,onInterrupt:resolve})})}
 function cleanCurtain(){curtain?.remove();oldCopy?.remove();curtain=oldCopy=null}
 function metadata(id){
  if(!id){document.title='Craftech360';document.querySelectorAll('meta[name="description"],link[rel="canonical"],meta[property^="og:"]').forEach(el=>el.remove());return}
  const title=`${PRODUCT_CONTENT[id].name} kinetic installation | Craftech360`,url=`https://divyashree-max.github.io${productPath(id)}`;document.title=title;
  for(const [attribute,key,value] of [['name','description',PRODUCT_CONTENT[id].intro],['property','og:title',title],['property','og:description',PRODUCT_CONTENT[id].intro],['property','og:url',url],['property','og:type','website'],['property','og:image',new URL(`assets/product-photography/${id}-studio-portrait.webp`,`https://divyashree-max.github.io${homePath}`).href]]){let node=document.querySelector(`meta[${attribute}="${key}"]`);if(!node){node=document.createElement('meta');node.setAttribute(attribute,key);document.head.append(node)}node.content=value}
  let canonical=document.querySelector('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.append(canonical)}canonical.href=url;
 }
 async function open(id,push=true){
  if(!PRODUCT_CONTENT[id])return;const request=++token,index=PRODUCT_IDS.indexOf(id),first=!detail,previous=detail,continuing=previous?.id===id,fromHome=first&&!routeId(),origin=window.productsDiagnostics?.();let failed=false;routeBusy=true;
  if(first){homeIndex=index;homeLocal=history.state?.homeLocal??window.productsDiagnostics?.().local??.82;returnY=routeId()?history.state?.productReturnY??null:scrollY;returnWidth=history.state?.returnWidth??innerWidth;returnHeight=history.state?.returnHeight??innerHeight;if(!routeId())history.replaceState({...history.state,productReturnY:returnY,homeIndex:index,homeLocal,returnWidth,returnHeight},'',location.href)}
  else if(push){if(returnY>100)returnY+=(index-homeIndex)*innerHeight*2.25;homeIndex=index}
  else{homeIndex=history.state?.homeIndex??index;returnY=history.state?.productReturnY??null;homeLocal=history.state?.homeLocal??.82}
  if(first)document.body.classList.remove('detail-model-ready');loader.hidden=true;loader.textContent=`Preparing ${PRODUCT_CONTENT[id].name}…`;const loadingTimer=setTimeout(()=>{if(request===token)loader.hidden=false},240);
  try{await studio.prepareProduct(index);clearTimeout(loadingTimer);loader.hidden=true;document.body.classList.add('detail-model-ready')}catch(error){clearTimeout(loadingTimer);failed=true;loader.hidden=false;loader.textContent=`Interactive ${PRODUCT_CONTENT[id].name} could not load. You can still explore its product renders.`;if(!first){routeBusy=false;return}}
  if(request!==token)return;
  suspendHome(true);
  if(first){
   const copy=document.querySelector(`#product-${id} .product-copy`);if(copy&&!routeId()){const r=copy.getBoundingClientRect();oldCopy=copy.cloneNode(true);oldCopy.className='detail-old-copy';oldCopy.setAttribute('aria-hidden','true');oldCopy.inert=true;Object.assign(oldCopy.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px'});document.body.append(oldCopy)}
   visuals=document.querySelector('#studio-visuals');placeholder=document.createComment('Shared studio return point');visuals.before(placeholder);document.body.append(visuals);
   curtain=document.createElement('div');curtain.className='detail-curtain';curtain.setAttribute('aria-hidden','true');document.body.append(curtain);
  }
  observer?.disconnect();pageEvents?.abort();pageEvents=new AbortController();page?.remove();document.querySelector('#product-detail')?.remove();
  document.body.classList.add('product-detail-active');document.body.classList.remove('is-stories');document.querySelector('#experience').inert=true;document.querySelector('#studio-sequence').inert=true;
  document.body.insertAdjacentHTML('beforeend',productPageMarkup(id));page=document.querySelector('#product-detail');page.dataset.product=id;
  detail={index,id,cueReady:false,cueElement:page.querySelector('.viewer-orbit'),direct:first&&!fromHome,entryCamera:continuing?previous.entryCamera:fromHome?origin?.camera:null,entryTarget:continuing?previous.entryTarget:fromHome?origin?.target:null,originCenter:origin?.bounds?Math.max(.2,Math.min(.8,.5+(origin.bounds.left+origin.bounds.right)*.25)):.7,progress:continuing?previous.progress:fromHome?0:1,yaw:continuing?previous.yaw:0,pitch:continuing?previous.pitch:.10,zoom:continuing?previous.zoom:1,auto:continuing?previous.auto:!preference.matches,paused:continuing?previous.paused:preference.matches,visible:true};
  if(push)history.pushState({product:id,productReturnY:returnY,homeIndex,homeLocal,returnWidth,returnHeight},'',productPath(id));metadata(id);scrollTo({top:0,behavior:'instant'});if(engagedProducts.has(id))page.classList.add('viewer-engaged');wake();paint();bindControls();
  observer=new IntersectionObserver(entries=>{if(detail){detail.visible=entries[0].isIntersecting;wake()}},{rootMargin:'60px'});observer.observe(page.querySelector('.detail-hero'));bindMotionVideo();
  // Commit the guide after entry and request its first frame explicitly, also
  // when reduced motion or paused kinetics leaves the renderer on demand.
  await animate(1);if(request!==token)return;cleanCurtain();loader.hidden=!failed;routeBusy=false;if(!failed){detail.cueReady=true;page.classList.add('viewer-cue-ready');wake()}if(failed){page.querySelectorAll('[data-view-action]').forEach(button=>button.disabled=true);page.querySelector('.detail-viewer').tabIndex=-1}page.focus({preventScroll:true});document.dispatchEvent(new Event('cursor-reset'));
 }
 async function close(){if(!detail)return;detail.cueReady=false;page?.classList.remove('viewer-cue-ready');const request=++token;routeBusy=true;observer?.disconnect();pageEvents?.abort();detail.visible=true;detail.screenOffset=0;scrollTo({top:0,behavior:'instant'});cleanCurtain();curtain=document.createElement('div');curtain.className='detail-curtain';document.body.append(curtain);
  oldCopy=document.createElement('div');oldCopy.className='detail-old-copy';oldCopy.setAttribute('aria-hidden','true');oldCopy.inert=true;oldCopy.innerHTML=document.querySelector(`#product-${PRODUCT_IDS[homeIndex]} .product-copy`).innerHTML;const mobile=innerWidth<=900;Object.assign(oldCopy.style,{left:innerWidth*(mobile?.07:.06)+'px',top:innerHeight*(mobile?.65:.38)+'px',width:(mobile?innerWidth*.86:Math.min(470,innerWidth*.31))+'px'});document.body.append(oldCopy);paint();await animate(0);if(request!==token)return;
  page.remove();page=null;detail=null;studio.setProductDetail(null);cleanCurtain();placeholder?.replaceWith(visuals);document.body.classList.remove('product-detail-active');document.querySelector('#experience').inert=false;document.querySelector('#studio-sequence').inert=false;
  const section=document.querySelector('#products-section'),fallback=section.getBoundingClientRect().top+scrollY+(homeIndex+.82)*innerHeight*2.25;
  const resized=returnWidth!==innerWidth||returnHeight!==innerHeight,target=preference.matches?document.querySelector(`#product-${PRODUCT_IDS[homeIndex]}`).getBoundingClientRect().top+scrollY:returnY>100&&!resized?returnY:fallback;
  scrollTo({top:target,behavior:'instant'});studio.refreshProducts();suspendHome(false);metadata(null);routeBusy=false;loader.hidden=true;document.querySelector(`#product-${PRODUCT_IDS[homeIndex]} .product-explore`)?.focus({preventScroll:true});document.dispatchEvent(new Event('cursor-reset'));
 }
 function back(){history.pushState({},'',homePath);if(detail)close();else{++token;document.querySelector('#product-detail')?.remove();document.body.classList.remove('product-detail-active');loader.hidden=true;routeBusy=false;suspendHome(false);metadata(null);studio.refreshProducts()}}
 function engageViewer(){if(!detail)return;engagedProducts.add(detail.id);page?.classList.add('viewer-engaged')}
 function change(action){if(!detail||routeBusy)return;engageViewer();detail.auto=false;
  if(action==='left')detail.yaw-=.25;if(action==='right')detail.yaw+=.25;if(action==='up')detail.pitch=Math.min(.42,detail.pitch+.08);if(action==='down')detail.pitch=Math.max(-.16,detail.pitch-.08);if(action==='in')detail.zoom=Math.max(.75,detail.zoom-.1);if(action==='out')detail.zoom=Math.min(1.55,detail.zoom+.1);
  if(action==='reset')Object.assign(detail,{yaw:0,pitch:.10,zoom:1});if(action==='motion')detail.paused=!detail.paused;updateMotion();wake();
 }
 function updateMotion(){const button=page?.querySelector('[data-view-action="motion"]');if(button&&detail){button.textContent=detail.paused?'Resume motion':'Pause motion';button.setAttribute('aria-label',detail.paused?'Resume kinetic motion':'Pause kinetic motion');button.setAttribute('aria-pressed',String(detail.paused))}}
 function bindMotionVideo(){
  const video=page.querySelector('[data-motion-src]'),signal=pageEvents.signal;if(!video)return;let inView=false,userPaused=false;
  function sync(){if(inView&&!document.hidden&&!preference.matches&&!userPaused){if(!video.getAttribute('src'))video.src=video.dataset.motionSrc;video.play()?.catch(()=>{})}else video.pause()}
  const observer=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync()},{threshold:.12});observer.observe(video);
  video.addEventListener('pause',()=>{if(inView&&!document.hidden&&!preference.matches)userPaused=true},{signal});video.addEventListener('play',()=>{userPaused=false},{signal});
  video.addEventListener('pointerdown',()=>{if(!video.src)video.src=video.dataset.motionSrc},{signal});video.addEventListener('keydown',()=>{if(!video.src)video.src=video.dataset.motionSrc},{signal});
  document.addEventListener('visibilitychange',sync,{signal});preference.addEventListener('change',sync,{signal});
  signal.addEventListener('abort',()=>{observer.disconnect();video.pause();video.removeAttribute('src');video.load()},{once:true});
 }
 function bindControls(){updateMotion();const viewer=page.querySelector('.detail-viewer'),handle=page.querySelector('.viewer-handle'),signal=pageEvents.signal;
  detail.handleElement=handle;
  // Cache the viewer's layout outside the renderer loop. The footer remains a
  // child of this region; scroll offsets are composed without layout reads.
  const measureViewer=()=>{if(!detail||signal.aborted)return;const r=viewer.getBoundingClientRect();detail.viewerLayout={left:r.left,top:r.top-(detail.screenOffset??0),width:r.width,height:r.height};detail.cueStamp=null;wake()};
  const viewerResize=new ResizeObserver(measureViewer);viewerResize.observe(viewer);measureViewer();signal.addEventListener('abort',()=>viewerResize.disconnect(),{once:true});
  window.addEventListener('resize',measureViewer,{signal});
  handle.addEventListener('pointerdown',e=>{if(!e.isPrimary||routeBusy)return;e.preventDefault();engageViewer();detail.auto=false;detail.handleDragging=true;drag={id:e.pointerId,x:e.clientX,y:e.clientY,active:true,handle:true};handle.setPointerCapture(e.pointerId);wake()},{signal});
  handle.addEventListener('pointermove',e=>{if(!drag?.handle||drag.id!==e.pointerId||!detail)return;detail.yaw+=(e.clientX-drag.x)*.008;drag.x=e.clientX;drag.y=e.clientY;wake()},{signal});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(type,()=>{if(detail)detail.handleDragging=false;drag=null;wake()},{signal});
  handle.addEventListener('keydown',e=>{const action={ArrowLeft:'left',ArrowRight:'right',Home:'reset'}[e.key];if(action){e.preventDefault();change(action)}},{signal});
  viewer.addEventListener('pointerdown',e=>{if(e.isPrimary&&!routeBusy){engageViewer();drag={id:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType==='touch',active:e.pointerType!=='touch'}}},{signal});
  viewer.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||!detail)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.active){if(Math.abs(dy)>Math.abs(dx)+8){drag=null;return}if(Math.abs(dx)<7)return;drag.active=true}viewer.setPointerCapture(e.pointerId);detail.auto=false;detail.yaw+=dx*.008;detail.pitch=Math.max(-.16,Math.min(.42,detail.pitch+dy*.004));drag.x=e.clientX;drag.y=e.clientY;wake()},{signal});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])viewer.addEventListener(type,()=>drag=null,{signal});
  viewer.addEventListener('keydown',e=>{const action={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','=':'in','-':'out',Home:'reset',' ':'motion'}[e.key];if(action){e.preventDefault();change(action)}},{signal});
 }
 document.addEventListener('click',e=>{
  const link=e.target.closest('[data-product-route]');if(link&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&e.button===0){e.preventDefault();open(link.dataset.productRoute);return}
  if(e.target.closest('[data-product-back]')){e.preventDefault();back();return}
  const action=e.target.closest('[data-view-action]');if(action)change(action.dataset.viewAction);
  const enquiry=e.target.closest('[data-enquiry]');if(enquiry)document.querySelector(enquiry.dataset.enquiry==='demo'?'.header-actions .demo':'.header-actions .talk').click();
 },{signal});
 window.addEventListener('resize',()=>{if(detail){detail.entryCamera=null;detail.entryTarget=null;paint()}},{signal});
 window.addEventListener('popstate',()=>{const id=routeId();if(id)open(id,false);else close()},{signal});
 window.addEventListener('scroll',()=>{if(detail&&page&&routeBusy){if(scrollY)scrollTo({top:0,behavior:'instant'});return}if(detail&&page&&!routeBusy){detail.screenOffset=page.querySelector('.detail-hero').getBoundingClientRect().top;wake()}},{passive:true,signal});
 document.addEventListener('click',e=>{if(!detail)return;const nav=e.target.closest('#replay,[data-products-link],[data-stories-link]');if(nav){e.preventDefault();e.stopImmediatePropagation();history.pushState({},'',homePath);close().then(()=>nav.click())}},{capture:true,signal});
 preference.addEventListener('change',()=>{if(detail){detail.paused=preference.matches;detail.auto=false;updateMotion();wake()}},{signal});
 signal.addEventListener('abort',()=>{++token;tween?.kill();observer?.disconnect();pageEvents?.abort();loader.remove();page?.remove();cleanCurtain();placeholder?.replaceWith(visuals);studio.setProductDetail(null)},{once:true});
 window.productPageDiagnostics=()=>({active:detail?.id??null,progress:detail?.progress??0,yaw:detail?.yaw,pitch:detail?.pitch,zoom:detail?.zoom,paused:detail?.paused,auto:detail?.auto,visible:detail?.visible,cue:detail?.cue,engaged:detail?engagedProducts.has(detail.id):false,busy:routeBusy,returnY,route:location.pathname});
 if(new URLSearchParams(location.search).has('debug'))window.productPageQA=progress=>{tween?.pause().progress(progress)};
 return {start(){const id=routeId();if(id){if(!document.querySelector('#product-detail'))document.body.insertAdjacentHTML('beforeend',productPageMarkup(id));document.body.classList.add('product-detail-active');document.querySelector('#experience').inert=true;document.querySelector('#studio-sequence').inert=true;returnY=history.state?.productReturnY??null;homeIndex=history.state?.homeIndex??PRODUCT_IDS.indexOf(id);open(id,false)}}};
}
