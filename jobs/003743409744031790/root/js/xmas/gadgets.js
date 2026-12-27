// TOMMY LOVES A GADGET: his card on "who are you", and what he says about them. (Kept out of family.js, which everybody's ready-made models are checked against: a new line there
// and they'd all have to be made again)
import { FAMILY } from './family.js';
const T = FAMILY.tommy;
T.blurb = "Works in marketing in London. Loves a gadget: if there's a robot for it, he's bought it. Going out with Tasha.";
T.banks.chatter.push('I bought a gadget for that.', "Nan, I've got you a smart plug. It's cleverer than Dad.", "Tasha says no more gadgets. Tasha hasn't seen the new one.", "It's not a toy, it's a smart home device. It just happens to have a hat on.", "There's an app for that. I've got it. It needs charging.");

// (and Michael's always pleased when his mum rings (mumcalls.js), so two older lines of his about her are put this way now: here for the same reason)
const M = FAMILY.michael.banks.chatter, now = [[/^My mum rang this morning\. I let it ring/, 'My mum rang this morning. And at lunch. And just now.'], [/^My mum's doing Christmas on her own/, "My mum's having Christmas with her sister. She's rung to tell me twice."]];
for (const [was, is] of now) { const i = M.findIndex(t => was.test(t)); if (i >= 0) M[i] = is; }
