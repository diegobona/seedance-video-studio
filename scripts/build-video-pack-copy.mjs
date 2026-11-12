import {formatDisplayCredits} from '../app/credit-units.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {CREDIT_PACKS,creditPackValue} from '../assets/credit-packs.mjs';

const pack=CREDIT_PACKS[0],value=creditPackValue(pack);
for(const locale of ['en','zh']){
 const zh=locale==='zh',path=`${zh?'zh/':''}seedance-3-0-release-date.html`;
 const text=(en,cn)=>zh?cn:en;
 let html=await readFile(path,'utf8');
 const purchase=`<div class="release-purchase-block" aria-label="${text('Video credit pack','视频积分包')}">
                <p class="release-pack-value"><strong>US$${value.price}</strong><span>${text('one-time purchase','一次性购买')}</span></p>
                <p class="release-tools-title"><strong>${text(`Approx. ${pack.videoCount} videos · 5s · 768P`,`约 ${pack.videoCount} 条视频 · 5 秒 · 768P`)}</strong></p>
                <p class="release-pack-rate">${formatDisplayCredits(pack.credits)} ${text('credits','积分')}</p>
                <p class="release-paid-detail">${text('Credits never expire. No subscription.','积分永久有效，无订阅。')}</p>
                <p class="release-buy-action"><a class="button primary" data-credit-pack-buy data-pack-id="${pack.id}" href="${zh?'/zh':''}/checkout?pack=${pack.id}" target="_blank" rel="noopener noreferrer">${text('Buy credits ↗','购买积分 ↗')}</a></p>
              </div>`;
 if(!html.includes('class="release-purchase-block"'))throw Error(`Missing purchase block: ${path}`);
 html=html.replace(/<div class="release-purchase-block"[^>]*>[\s\S]*?<\/div>/,()=>purchase);
 html=html.replace(/<p class="release-trial-detail">[\s\S]*?<\/p>/,()=>`<p class="release-trial-detail"><strong>${text('Video bonus for new Google users','Google 新用户视频赠送积分')}</strong><span><b>30</b> ${text('bonus credits','赠送积分')}<small>${text('Videos start at 40 credits · Purchase required · 768P','视频生成 40 积分起 · 需购买积分 · 768P')}</small></span></p>`);
 await writeFile(path,html);
}
