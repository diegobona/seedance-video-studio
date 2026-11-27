import {readFile,writeFile} from 'node:fs/promises';

// Keep the release-page tool introduction free of pack pricing.
for(const locale of ['en','zh']){
 const zh=locale==='zh',path=`${zh?'zh/':''}seedance-3-0-release-date.html`;
 const text=(en,cn)=>zh?cn:en;
 let html=await readFile(path,'utf8');
 html=html.replace(/(<p class="release-tools-transition">)[\s\S]*?(<\/p>)/,`$1${text('Seedance 3.0 isn’t available yet. Start creating with Seedance 2.0 today.','Seedance 3.0 暂未开放，先用 Seedance 2.0 开始创作。')}$2`);
 const copy=/<div class="release-offer-copy">[\s\S]*?(?=<div class="release-offer-examples">)/;
 if(!copy.test(html))throw Error(`Missing release tool introduction: ${path}`);
 html=html.replace(copy,()=>`<div class="release-offer-copy">
              <div class="release-trial-block" aria-label="${text('Video bonus credits','视频赠送积分')}">
                <p class="release-trial-detail"><strong>${text('Video bonus for new users','新用户视频赠送积分')}</strong><span><b>50</b> ${text('bonus credits','赠送积分')}</span></p><p data-preserve-model-names>${text('One 5-second 720P video','一条 5 秒 720P 视频')}<br>${text('Bonus credits expire 7 days after signup','赠送积分在注册后 7 天过期')}</p>
                <a class="button secondary" href="${zh?'/zh':''}/app/video/seedance-2-0">${text('Create a video ↗','创建视频 ↗')}</a>
              </div>
            </div>
            `);
 html=html.replace(/(<div class="release-tools-offer" aria-label=")[^"]*(")/,`$1${text('Video bonus credits and examples','视频赠送积分与示例')}$2`);
 html=html.replace(/    \.article-shell > \.release-tools-section\.article-content\.prose[\s\S]*?(?=    \.article-shell > \.article-content\.prose)/,'');
 html=html.replace(/\s*<link rel="stylesheet" href="\/assets\/(?:credit-pack-offer|release-tools)\.css[^\"]*">/g,'');
 html=html.replace('</head>','  <link rel="stylesheet" href="/assets/release-tools.css?v=20261113-simple">\n</head>');
 html=html.replace(/\s*<script type="module" src="\/assets\/credit-pack-(?:purchase|offer-ui)\.mjs[^\"]*"><\/script>/g,'');
 await writeFile(path,html);
}
