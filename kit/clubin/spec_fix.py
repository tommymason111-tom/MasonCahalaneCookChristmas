p='js/levels/clubspec.js'; s=open(p).read()
s=s.replace("const does = (u, w, ry, does, h) => ({ ...at(u, w, undefined, ry), does, ...(h ? { h } : {}) });","const does = (u, w, ry, does, h) => ({ ...at(u, w, undefined, Array.isArray(ry) ? Math.atan2(w - ry[1], u - ry[0]) : ry), does, ...(h ? { h } : {}) });      // (ry: which way they face, or [u, w] for what they're looking at)")
a=s.index('export const PEOPLE'); s=s[:a]+'''export const PEOPLE = [
  does(-0.3, 6.6, OUT, 'serve'), does(5.7, 6.65, OUT, 'serve'),
  does(0.42, 5.02, [-0.1, 6.6], 'lean'), does(-1.55, 5.0, [-0.6, 6.6], 'lean'),
  does(-3.05, 5.14, IN, 'sit', 0.75), does(-2.3, 5.14, IN, 'sit', 0.75), does(5.2, 5.16, IN, 'sit', 0.75), does(6.35, 5.16, IN, 'sit', 0.75),
  does(-5.5, 7.92, OUT, 'sit', 0.46), does(-6.2, 7.92, OUT, 'sit', 0.46), does(-7.4, 7.92, OUT, 'sit', 0.46),
  does(-5.51, 1.09, RIGHT, 'sit', 0.5), does(-4.38, 1.79, LEFT, 'sit', 0.5), does(-7.37, 1.74, RIGHT, 'sit', 0.5), does(-6.24, 1.09, LEFT, 'sit', 0.5),
  does(-9.42, 6.35, LEFT, 'shot'), does(-10.6, 5.1, IN, 'shot'), does(-12.55, 7.5, [-10.95, 6.2], 'cue'), does(-9.3, 7.65, [-10.95, 6.2], 'cue'), does(-12.7, 4.95, [-10.95, 6.2], 'watch'),
  does(-11.76, 1.4, LEFT, 'throw'), does(-11.2, 2.35, [-14.1, 1.4], 'watch'),
  does(-3.4, 2.2, [-3.75, 2.95], 'chat'), does(-3.75, 2.95, [-3.4, 2.2], 'chat'),
];
'''
open(p,'w').write(s)
