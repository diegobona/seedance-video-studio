import test from 'node:test';
import assert from 'node:assert/strict';
import { renderSitePromo, withSitePromo } from '../app/site-promo.mjs';

test('promo copy matches each language and actions link to the video tool and pricing', () => {
  for (const locale of ['en', 'zh']) {
    const markup = renderSitePromo(locale);
    const prefix = locale === 'zh' ? '/zh' : '';
    assert.equal((markup.match(/data-promo-slide=/g) || []).length, 2);
    assert.ok(markup.includes(`href="${prefix}/app/video/seedance-2-0"`));
    assert.ok(markup.includes(`href="${prefix}/pricing"`));
    for (const text of locale === 'zh'
      ? ['新用户赠送 50 积分', '查看视频', 'AI 视频', '≈ US$0.01/秒', '查看价格']
      : ['50 bonus credits for new users', 'Explore videos', 'AI video', '≈ US$0.01/second', 'View pricing']) assert.ok(markup.includes(text), text);
    assert.ok(markup.includes('data-promo-close'));
    assert.ok(markup.includes('aria-pressed="true"'));
  }
});

test('every synchronized page gets a single banner before content and repeated sync is stable', () => {
  for (const pathname of ['/', '/zh/pricing', '/app/video/seedance-2-0', '/checkout']) {
    const input = '<html><head></head><body><main>Page content</main></body></html>';
    const output = withSitePromo(input, pathname);
    assert.equal((output.match(/data-site-promo>/g) || []).length, 1);
    assert.equal((output.match(/<body\b/g) || []).length, 1);
    assert.ok(output.includes('≈ US$0.01/'));
    assert.doesNotMatch(output, /US\$9\.99|US\$11\.90/);
    assert.ok(output.indexOf('data-site-promo>') < output.indexOf('<main>'));
    assert.equal((output.match(/site-promo\.css/g) || []).length, 1);
    assert.equal((output.match(/site-promo-init\.mjs/g) || []).length, 1);
    assert.equal(withSitePromo(output, pathname), output);
    assert.ok(output.includes(pathname.startsWith('/zh') ? '新用户赠送 50 积分' : '50 bonus credits for new users'));
  }
});

test('language synchronization replaces promo text without retaining the other language', () => {
  const input = '<html><head></head><body></body></html>';
  const zh = withSitePromo(withSitePromo(input, '/'), '/zh/');
  assert.ok(zh.includes('查看价格'));
  assert.ok(!zh.includes('No login needed'));
});
