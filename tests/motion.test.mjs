import test from 'node:test';import assert from 'node:assert/strict';import {exhibitState} from '../motion.mjs';
test('clamp and endpoint stability',()=>{assert.deepEqual(exhibitState(-1),{camera:0,active:0});assert.deepEqual(exhibitState(2),{camera:3,active:3})});
test('stable hold and reversible deterministic positions',()=>{assert.equal(exhibitState(.07).camera,0);assert.equal(exhibitState(.34).camera,1);let prev=0;for(let i=0;i<=100;i++){let s=exhibitState(i/100);assert.ok(s.camera>=prev);assert.equal(s.active,Math.round(s.camera));prev=s.camera;}});
