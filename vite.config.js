import {defineConfig} from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import {PRODUCT_CONTENT,PRODUCT_IDS} from './src/product-content.js';
import {productPageMarkup} from './src/product-page-template.js';

export default defineConfig({
 base:'./',
 plugins:[{
  name:'production-import-map',
  apply:'build',
  transformIndexHtml(html){return html.replace(/<script type="importmap">[\s\S]*?<\/script>/,'')},
 },{
  name:'static-product-routes',apply:'build',
  writeBundle(options){
   const root=options.dir||'dist',shell=fs.readFileSync(path.join(root,'index.html'),'utf8');
   for(const id of PRODUCT_IDS){
    const p=PRODUCT_CONTENT[id],url=`https://divyashree-max.github.io/website-revamp/products/${id}/`;
    const metadata=`<meta name="description" content="${p.intro}"><link rel="canonical" href="${url}"><meta property="og:title" content="${p.name} kinetic installation | Craftech360"><meta property="og:description" content="${p.intro}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:image" content="https://divyashree-max.github.io/website-revamp/assets/product-photography/${id}-front.webp">`;
    const markup=productPageMarkup(id,{path:other=>`../${other}/`,home:'../../',image:(product,shot)=>`../../assets/product-photography/${product}-${shot}.webp`,motion:product=>`../../assets/product-photography/${product}-motion.mp4`});
    const html=shell.replace('<title>Craftech360</title>',`<title>${p.name} kinetic installation | Craftech360</title>${metadata}`).replaceAll('./assets/','../../assets/').replace('<body>','<body class="product-detail-active">').replace('<h1 class="sr-only">Craftech360</h1>','<p class="sr-only">Craftech360</p>').replace('preload="auto" aria-hidden="true"','preload="none" aria-hidden="true"').replace('</body>',markup+'</body>');
    const dir=path.join(root,'products',id);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),html);
   }
  },
 }],
});
