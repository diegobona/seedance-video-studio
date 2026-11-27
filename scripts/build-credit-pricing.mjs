import {readFile,writeFile} from 'node:fs/promises';
import {CREDIT_PACKS,pricingDescription} from '../assets/credit-packs.mjs';
import {renderPricingPack,creditPackTerms} from '../assets/credit-pack-cards.mjs';
import {renderCreditSale} from '../assets/credit-pack-offer.mjs';
import {renderCreditPricingDetails,creditPricingSchema} from '../assets/credit-pricing-content.mjs';
import {renderHomeCreditPacks} from '../assets/home-credit-packs.mjs';
for(const locale of ['en','zh']) {
 const path=locale==='zh'?'zh/pricing.html':'pricing.html',zh=locale==='zh';
 let html=await readFile(path,'utf8');
 const main=`<main class="credit-pricing-main" id="main-content">
 <header class="credit-pricing-heading"><h1>${zh?'积分包':'Credit packs'}</h1><p class="credit-pack-terms-summary">${creditPackTerms(locale)}</p></header>
 ${renderCreditSale(locale)}
 <div class="credit-pricing-packs">${CREDIT_PACKS.map(pack=>renderPricingPack(pack,locale)).join('\n')}</div>
 <div class="credit-pricing-details">${renderCreditPricingDetails(locale)}</div>
 </main>`;
 if(!/<main class="credit-pricing-main"[^>]*>/.test(html))throw new Error('Missing pricing section');
 html=html.replace(/<main class="credit-pricing-main"[^>]*>[\s\S]*?<\/main>/,()=>main);
 html=html.replace(/<script data-promo-bootstrap>[\s\S]*?<\/script>/g,'');
 html=html.replace(/\s*<link rel="stylesheet" href="\/assets\/credit-pack-offer\.css[^\"]*">/g,'');
 html=html.replace(/\s*<script type="module" src="\/assets\/credit-pack-offer-ui\.mjs[^\"]*"><\/script>/g,'');
 html=html.replace(/\s*<script type="application\/ld\+json" data-credit-faq>[\s\S]*?<\/script>/g,'');
 html=html.replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g,(_,prefix)=>`${prefix}${pricingDescription(locale)}"`);
 html=html.replace(/\s*<link rel="stylesheet" href="\/assets\/credit-pricing\.css[^\"]*">/g,'');
 html=html.replace(/credit-pack-cards\.css\?v=[^"\s]+/g,'credit-pack-cards.css?v=20261123-smart-pack');
 html=html.replace('</head>',`  <link rel="stylesheet" href="/assets/credit-pricing.css?v=20261123-smart-pack">\n  <script type="application/ld+json" data-credit-faq>${JSON.stringify(creditPricingSchema(locale))}</script>\n  <script type="module" src="/assets/credit-pack-offer-ui.mjs?v=20261124-weekly"></script>\n</head>`);
 await writeFile(path,html);
}

// The homepage uses a compact summary from the same catalog as full pricing.
for(const locale of ['en','zh']) {
 const path=locale==='zh'?'zh/index.html':'index.html';
 let html=await readFile(path,'utf8');
 const marker=/<section class="section" id="faq">/;
 if(!marker.test(html))throw new Error(`Missing homepage FAQ: ${path}`);
 html=html.replace(/\s*<!-- HOME_CREDIT_PACKS_START -->[\s\S]*?<!-- HOME_CREDIT_PACKS_END -->\s*/g,'\n    ');
 html=html.replace(marker,()=>`<!-- HOME_CREDIT_PACKS_START -->\n${renderHomeCreditPacks(locale)}\n<!-- HOME_CREDIT_PACKS_END -->\n    <section class="section" id="faq">`);
 // Keep the hero title only; remove both guest and account credit offers.
 html=html.replace(/\s*<div class="home-intro-copy"[^>]*>[\s\S]*?(?=\s*<\/section>)/g,'');
 html=html.replace(/\s*<link rel="stylesheet" href="\/assets\/home-credit-packs\.css[^\"]*">/g,'');
 html=html.replace(/\s*<script type="module" src="\/assets\/credit-pack-offer-ui\.mjs[^\"]*"><\/script>/g,'');
 html=html.replace(/\s*<script type="module" src="\/assets\/credit-pack-purchase\.mjs[^\"]*"><\/script>/g,'');
 html=html.replace('</head>','  <link rel="stylesheet" href="/assets/home-credit-packs.css?v=20261123-smart-pack">\n  <script type="module" src="/assets/credit-pack-offer-ui.mjs?v=20261124-weekly"></script>\n  <script type="module" src="/assets/credit-pack-purchase.mjs?v=20261123-smart-pack"></script>\n</head>');
 await writeFile(path,html);
}
