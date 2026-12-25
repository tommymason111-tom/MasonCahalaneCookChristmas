import { shell, side, clear, up } from './clubshell.js'; const H={}; console.log(side(9,1,0), side(20,1,0), side(13.35,1,8), side(1,1,1)); console.log(shell(9,1,0,10,0,0,H),H, shell(20,1,8,-10,0,0,H),H, shell(10,8,8,0,-6,0,H),H);
const r = (a,b)=>b+Math.random()*(a-b); console.log(r(20,1), r(7,.05));
