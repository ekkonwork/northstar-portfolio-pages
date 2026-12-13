/* Fixed vectors from a separate matrix comparison + decode of 11,720 public orders.
 * No QR libraries or external services are needed to repeat these regression checks.
 */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {origin} from '../scripts/catalog.mjs';
const at=relative=>readFileSync(new URL('../'+relative,import.meta.url),'utf8');
const env={window:{}};
runInNewContext(at('js/set-code.js'),env);
const base=origin+'campaigns.html?',code=env.window.selectionCode;
const examples=[
  [0,"lang=en#set=pli,print,vyra,lunetta","253c668f7013f0f8e7514d013368efe9c2080a195a3cd065ab8221c98ad856e9"],
  [1,"lang=ru#set=print,air,lunetta","f870a7134d7a49bea1f96415489da9d5b83838d86e8cea7a01a543987ea52c9a"],
  [2,"lang=ru#set=vela,vyra,print,orelle","1807040e07e973a62f9854f6a36d0667da1df615cffa934e7a003892c0799cef"],
  [3,"lang=ru#set=vela,vyra,print,rollout","5d8e481e74e02fb82b84f49d0177d9a055e6a5502fb10d74e3e94eb8e54c0f67"],
  [4,"lang=en#set=vela,vyra,print,pli","0e3159cf5cc567f07e4b539c85b192bcde135c5fd0c99879dff67892f3e6dbce"],
  [5,"lang=ru#set=vela,print,vyra,meridian","628eba707e00f16d4d7fd17ae574d050afcee31c794eb0f762cdf58e0731d6a5"],
  [6,"lang=ru#set=vela,vyra,rollout,meridian","4e32dc11ee08008a24e9a38ff0ec71316666c11b71099910132d1d395166d049"],
  [7,"lang=en#set=vela,vyra,pli,orelle","f45abbd60f87c63ccb2ec389c96040bcb374c35963b4e3517ab2be6986f9410e"]
];
for(const [mask,suffix,sha256] of examples){
  const symbol=code(base+suffix);
  assert.equal(symbol.mask,mask);
  assert.equal(createHash('sha256').update(symbol.path).digest('hex'),sha256);
  const runs=[...symbol.path.matchAll(/M(\d+) (\d+)h(\d+)v1H(\d+)z/g)];
  assert.equal(runs.map(m=>m[0]).join(''),symbol.path);
  for(const [,start,y,length,left] of runs){
    assert.equal(start,left);
    assert(+start>=4&&+start+(+length)<=45&&+y>=4&&+y<45);
  }
}
for(const bad of ['',base+'lang=en#set=',null,{},'https://example.org/campaigns.html?lang=en#set=air',
    base+'lang=de#set=air',base+'lang=en#set=air,arc,pli,vela,print',base+'lang=en&extra=1#set=air',
    base+'lang=ru#set=relative/file',base+'lang=en#set=12345678901234567'])assert.equal(code(bad),null);
const gallery=at('campaigns.html');
assert(gallery.includes('js/set-code.js?v=')&&gallery.includes('data-show-qr')&&gallery.includes('data-set-pattern'));
assert(!at('contact.html').includes('js/set-code.js'));
assert(!/\b(?:fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|Image)\b/.test(at('js/set-code.js')));
console.log('PASS: offline selection symbols, all eight independently decoded mask vectors, quiet zones and origin restrictions.');
