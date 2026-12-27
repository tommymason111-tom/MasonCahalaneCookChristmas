// COPYING A SHAPE, WITHOUT MAKING IT TWICE. three.js copies a cone, a rounded box or a tube by making a new one from scratch (its standard size, all the sums done), and then writing the copy over
// the top of it. Hundreds of them are copied as a house is built, and in a headset that was most of the time a tree or a telly took. The numbers are copied straight across now; it still says what
// kind it is and what it was made from (habits.js and finish.js ask). First thing in main.js, so everything after it has it.
import * as THREE from 'three';
const B = THREE.BufferGeometry, was = B.prototype.clone;
B.prototype.clone = function () { if (!this.parameters || this.isInstancedBufferGeometry) return was.call(this); const g = new B().copy(this); g.type = this.type; g.parameters = { ...this.parameters }; return g; };
