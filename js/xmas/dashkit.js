// SAT AT THE WHEEL WITH A PHONE. The sat nav's in the dash and the turbo lever's between the seats, where they are in the car, and a phone sees a narrow slice of it from the driver's eyes.
// So with a phone you're sat a hand further back, and with it held upright a bit towards the middle and turned a touch that way: and there they both are beside the wheel, clear of your thumbs.
import * as THREE from 'three';
export const phone = (p) => !!p.flatMode && matchMedia('(pointer: coarse)').matches;
// off: how far from the driver's eyes (x: towards the middle of the car, y: up, z: ahead. In metres); yaw: turned that way; pitch: looking down
export const SAT = { none: { off: new THREE.Vector3(), yaw: 0, pitch: -0.1 }, up: { off: new THREE.Vector3(0.15, 0.05, -0.22), yaw: 0.06, pitch: -0.2 }, side: { off: new THREE.Vector3(0, 0.03, -0.14), yaw: 0, pitch: -0.2 } };
export const satAs = (p, xr) => !xr && phone(p) ? (p.camera.aspect < 1 ? SAT.up : SAT.side) : SAT.none;
