import test from 'node:test';
import assert from 'node:assert/strict';
import {videoCreditCost,videoWorkflowCreditCost} from '../app/video-credit-pricing.mjs';
import {toDisplayCredits} from '../assets/credit-units.mjs';
const standard='vgenv_v3_base_standard_768p',enhanced=standard+'_2x';
test('1080P quotes preserve supplier cost ratio without undercharging any supported duration',()=>{
 const expected=[7,9,10,12,14,15,17,19,20,22,24,25];
 for(let duration=4;duration<=15;duration++){
  const base=videoCreditCost({duration,resolution:'768p'});
  const hd=videoCreditCost({duration,resolution:'1080p'});
  assert.equal(base,duration);assert.equal(hd,expected[duration-4]);
  assert.ok(hd*3>=base*5,'revenue ratio covers .05/.03 supplier ratio');
  assert.ok((hd-1)*3<base*5,'round only to the next ledger credit');
  assert.equal(videoWorkflowCreditCost({duration,resolution:'1080p'},enhanced),hd);
 }
 assert.deepEqual([4,5,10,15].map(duration=>toDisplayCredits(videoCreditCost({duration,resolution:'1080p'}))),[70,90,170,250]);
});
test('trusted workflow and selected quality must agree; legacy workflows cannot buy upscale at standard price',()=>{
 assert.equal(videoWorkflowCreditCost({duration:5,resolution:'768p'},standard),5);
 assert.equal(videoWorkflowCreditCost({duration:5,resolution:'1080p'},standard),null);
 assert.equal(videoWorkflowCreditCost({duration:5,resolution:'768p'},enhanced),null);
 for(const workflow of ['yir:minimax-h3:metaso:text-to-video','seeapi:minimax-h3-max-turbo:image-to-video','minimax_h3_lightx2v_no_pic','unpriced-workflow']){
  assert.equal(videoWorkflowCreditCost({duration:5,resolution:'1080p'},workflow),null);
 }
 for(const duration of [0,3,16,4.5,NaN,'5'])assert.equal(videoCreditCost({duration,resolution:'1080p'}),null);
 for(const resolution of ['480p','720p','4k','1080P','__proto__'])assert.equal(videoCreditCost({duration:5,resolution}),null);
 assert.equal(videoCreditCost({duration:5,resolution:'1080p',model:'unpriced-model'}),null);
});
