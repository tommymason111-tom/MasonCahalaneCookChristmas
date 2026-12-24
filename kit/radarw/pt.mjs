import {readFileSync} from 'fs';
const s=readFileSync('js/xmas/pricecheck.js','utf8'); const P=eval('['+s.split('const P = [')[1].split('\n];')[0]+']');
const N=process.argv.slice(2).join(' ').split('|'); for(const n of N){const q=P.find(([re])=>re.test(n));console.log(n.padEnd(30),q?q[1].length+' '+q[1][0][0]+' '+q[1][0][1].slice(0,60):'--- the rest');}
