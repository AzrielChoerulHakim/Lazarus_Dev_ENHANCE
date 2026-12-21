import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {harbour} from '../harbour.mjs';

test('harbour geometry moves, keeps static quays and stays within two instanced buffers',()=>{
 const world=new THREE.Scene();
 const update=harbour(world,new THREE.BoxGeometry(),new THREE.PlaneGeometry(),new THREE.Texture());
 assert.equal(world.children.length,2);
 update(0);
 const [solids]=world.children;
 const before=solids.instanceMatrix.array.slice();
 for(const time of [0.5,5,75,3600]){
  update(time);
  for(const mesh of world.children){
   assert.ok(mesh.count<=mesh.instanceMatrix.count);
   assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
  }
 }
 assert.deepEqual(before.slice(0,16),solids.instanceMatrix.array.slice(0,16));
 assert.ok(before.some((v,i)=>v!==solids.instanceMatrix.array[i]));
});
