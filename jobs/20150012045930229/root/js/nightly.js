// WHAT ANYTHING WITH A DAYTIME SKY WRITTEN INTO IT NEEDS TO KNOW ONCE IT'S DARK: four numbers the shaders share, so the park's haze, its windows and whatever's shiny go dark with everything else.
// (The same uniforms in every shader that has them: evening.js sets them a few times a second. In the daytime they're exactly what used to be written in, so nothing looks any different)
//   haze     the colour far-off things go, as it's seen      sky     how bright the sky is that's seen in shiny things      night, lamps    0 to 1 (daylight.js)
import * as THREE from 'three';
const DAYHAZE = [0.880, 0.905, 0.930];
export const NIGHT = { haze: { value: new THREE.Color().setRGB(...DAYHAZE, THREE.LinearSRGBColorSpace) }, sky: { value: new THREE.Color(1, 1, 1) }, night: { value: 0 }, lamps: { value: 0 },
  reset() { this.haze.value.setRGB(...DAYHAZE, THREE.LinearSRGBColorSpace); this.sky.value.setRGB(1, 1, 1, THREE.LinearSRGBColorSpace); this.night.value = this.lamps.value = 0; } };
