import {SERVICES,SERVICE_MOTION} from './services-config.js';
import {sampleServices,sampleStudioHandoff} from './services-timeline.js';
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
// Rendered scroll follows native scroll through a critically damped follower: wheel
// notches and touch flicks arrive as discrete jumps, which previously reached the
// joints unfiltered. Distances, boundaries and authored easing are unchanged; only
// the rate at which the sample reaches its scroll position is continuous.
const FOLLOW={time:.16,snap:3};
/** Native sticky layout; once settled, chapter state is a pure function of document scroll. */
export function mountServicesStage(studio,section,preference,signal,onChange){
 const host=section.querySelector('#service-chapters'),status=section.querySelector('.service-status');
 const articles=SERVICES.map((service,index)=>{
  const article=document.createElement('article');article.className='service-chapter';article.id='service-'+service.id;article.setAttribute('aria-labelledby','service-title-'+service.id);
  article.style.setProperty('--copy-x',service.layout.x+'%');article.style.setProperty('--copy-y',service.layout.y+'%');article.style.setProperty('--copy-width',service.layout.width+'%');
  const copy=document.createElement('div');copy.className='service-copy';const heading=document.createElement('h2');heading.id='service-title-'+service.id;heading.textContent=service.title;const description=document.createElement('p');description.textContent=service.description;
  const action=document.createElement(service.destination?'a':'button');action.className='service-explore';action.textContent='Explore more';action.setAttribute('aria-label','Explore '+service.title);if(service.destination)action.href=service.destination;else{action.type='button';action.addEventListener('click',()=>{status.textContent=`${service.title}: the Explore more destination has not been supplied.`;status.classList.remove('sr-only');},{signal})}
  copy.append(heading,description,action);article.append(copy);host.append(article);return article;
 });
 let frame=0,disposed=false,shown=null,velocity=0,lastNow=0,state={transition:0,chapter:0,index:0,visible:false,mobile:false},lastIndex=-1;
 function follow(now,viewport){const target=scrollY;
  if(shown===null||now===undefined||preference.matches||Math.abs(target-shown)>viewport*FOLLOW.snap){shown=target;velocity=0;lastNow=now||0;return true}
  const dt=lastNow?Math.min(.05,Math.max(0,(now-lastNow)/1000)):1/60;lastNow=now;if(dt===0)return Math.abs(target-shown)<.05;
  const omega=2/FOLLOW.time,x=omega*dt,decay=1/(1+x+.48*x*x+.235*x*x*x),change=shown-target,temp=(velocity+omega*change)*dt;
  velocity=(velocity-omega*temp)*decay;let next=target+(change+temp)*decay;
  if((change>0)===(next<target)){next=target;velocity=0}
  shown=next;if(Math.abs(target-shown)<.05&&Math.abs(velocity)<1){shown=target;velocity=0}
  return shown===target;
 }
 function measure(now){frame=0;if(disposed||studio.hidden||document.body.classList.contains("product-detail-active")){shown=null;return}
  const viewport=innerHeight,settled=follow(now,viewport),c=studio.getBoundingClientRect(),raw=section.getBoundingClientRect(),r={top:raw.top+scrollY-shown},mobile=innerWidth<=900,{transition,stage}=sampleStudioHandoff(r.top,viewport);
  const chapter=Math.max(0,Math.min(5,mobile?(-r.top)/(viewport*.95):(-r.top)/(viewport*SERVICE_MOTION.chapterViewport))),timeline=sampleServices(chapter,preference.matches),index=timeline.index,visible=c.top<viewport&&c.bottom>0;
  const arrival=transition===1?1:0;
  for(let i=0;i<articles.length;i++){
   const opacity=mobile?1:timeline.from===timeline.to?(i===index?1:0):i===timeline.from?timeline.textOut:i===timeline.to?timeline.textIn:0;
   articles[i].style.setProperty('--chapter-opacity',String(opacity*arrival));articles[i].style.setProperty('--chapter-y',`${i===timeline.from?-8*(1-opacity):12*(1-opacity)}px`);
   articles[i].style.visibility=arrival===0?'hidden':'visible';
   articles[i].inert=arrival===0||(!mobile&&opacity<.15);articles[i].setAttribute('aria-hidden',String(arrival===0||(!mobile&&opacity<.01)));
  }
  studio.style.setProperty('--c-copy-opacity',String(1-smooth(transition/.3)));
  studio.querySelector('.crystal-replay').hidden=transition>.3;
  document.body.classList.toggle('is-services',transition>.45);section.dataset.active=SERVICES[index].id;
  studio.dataset.presentation=stage;
  state={transition,stage,chapter,index,timeline,visible,mobile,settled,renderedScroll:shown};if(index!==lastIndex){lastIndex=index;document.dispatchEvent(new Event('cursor-reset'))}onChange(state);if(!settled)schedule();
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(measure)}
 window.addEventListener('scroll',schedule,{passive:true,signal});window.addEventListener('resize',schedule,{passive:true,signal});preference.addEventListener('change',schedule,{signal});
 signal.addEventListener('abort',()=>{disposed=true;cancelAnimationFrame(frame)},{once:true});
 return {measure,schedule,get state(){return state},services:SERVICES};
}
