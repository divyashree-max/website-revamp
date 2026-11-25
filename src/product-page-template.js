import {PRODUCT_CONTENT,PRODUCT_IDS,productImage,productPath} from './product-content.js';
export function productPageMarkup(id,options={}){
 const path=options.path??productPath,image=options.image??productImage,home=options.home??productPath(id).replace(/products\/[^/]+\/$/,''),p=PRODUCT_CONTENT[id];
 const img=(shot,alt,loading='lazy')=>`<img src="${image(id,shot)}" alt="${alt}" width="1600" height="1200" loading="${loading}" decoding="async">`;
 return `<main id="product-detail" tabindex="-1" aria-labelledby="detail-title">
 <a class="detail-back" href="${home}" data-product-back data-cursor="products">← Back to products</a>
 <section class="detail-hero" aria-label="${p.name} interactive product presentation">
 <div class="detail-heading"><h1 id="detail-title">${p.name}</h1><h2>${p.headline}</h2><p>${p.intro}</p></div>
 <div class="detail-viewer" tabindex="0" role="region" aria-label="Rotate ${p.name} in 360 degrees" aria-describedby="detail-viewer-help detail-keyboard-help" data-cursor="rotate"><img class="detail-loading-preview" src="${image(id,'front')}" alt="${p.name}, complete product" width="1600" height="1200">
 <div class="viewer-orbit"><p id="detail-viewer-help"><strong>360° View</strong><span class="viewer-guidance"><span class="viewer-guidance-mouse">Drag to rotate</span><span class="viewer-guidance-touch">Swipe to rotate</span></span></p></div></div>
 <div class="viewer-handle" role="slider" tabindex="0" aria-label="${p.name} horizontal rotation" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="360" aria-valuenow="0" aria-describedby="detail-keyboard-help" data-cursor="rotate" hidden></div>
 <div class="detail-controls"><div class="detail-tools" role="group" aria-label="Product view controls"><button type="button" data-view-action="reset">Reset view</button><button type="button" data-view-action="motion" aria-label="Pause kinetic motion" aria-pressed="false">Pause motion</button></div>
 <details class="detail-help"><summary>View controls</summary><div><p id="detail-keyboard-help">Focus the model. Use arrow keys to rotate and tilt, + / − to zoom, Home to reset and Space to pause motion.</p><div class="detail-accessible-tools">${[['left','Rotate left'],['right','Rotate right'],['up','Tilt up'],['down','Tilt down'],['in','Zoom in'],['out','Zoom out']].map(([action,label])=>`<button type="button" data-view-action="${action}">${label}</button>`).join('')}</div></div></details></div>
 </section>
 <section class="detail-motion detail-section" aria-labelledby="motion-title"><div class="detail-section-heading"><h2 id="motion-title">${p.motionTitle}</h2><p>${p.motion}</p></div><figure class="${id==='helix'?'detail-state-pair':''}">${id==='helix'?img('front','Helix in its closed state')+img('display','Helix with panels fully open'):img('front',`${p.name}, three-quarter view showing its moving structure and base`)}</figure></section>
 <section class="detail-studies" aria-label="${p.name} details">${p.studies.map(([heading,copy,shot],i)=>`<article class="detail-study study-${i}"><figure>${img(shot,`${p.name}: ${heading}`)}</figure><div><h2>${heading}</h2><p>${copy}</p></div></article>`).join('')}</section>
 <section class="detail-enquiry detail-section"><h2>Bring ${p.name} to your next experience.</h2><div class="header-actions detail-enquiry-actions"><button type="button" class="demo" data-enquiry="demo" data-cursor="demo">BOOK A DEMO</button><button type="button" class="talk" data-enquiry="talk" data-cursor="contact">LET’S TALK</button></div></section>
 <footer class="detail-related detail-section"><h2>Explore the collection.</h2><div>${PRODUCT_IDS.filter(other=>other!==id).map(other=>`<a href="${path(other)}" data-product-route="${other}" data-cursor="explore-${other}"><span>${PRODUCT_CONTENT[other].name}</span><span aria-hidden="true">↗</span></a>`).join('')}</div></footer>
 </main>`;
}
