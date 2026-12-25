export const log = []; const f = (n) => (...a) => { log.push([n, a[0]]); };
export const sfx = f('sfx'), snd = f('snd'), babble = f('babble'), paintBubble = f('paint'), dropAside = f('drop'), paintAside = () => false, blankTex = f('blank');
