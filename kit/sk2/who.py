tr=lambda L,c='':',\n      '.join(f"[0, 1, 1, {l}, '{q}'{c}]" for l,q in L)
Z=1.6
R=lambda v:round(v*Z)
MAX=f"""  // (from his photograph, at a bit over half as fine again: the parting and the white blaze up between his eyes, the hair falling every which way over his ears, his moustache, the big round eyes that looked two ways at once, and the tip of his tongue; and his tail over his back)
  {{ id: 'max', name: 'Max', mid: [{R(330)}, {R(400)}], size: {0.041/Z}, say: [{R(330)}, {R(806)}],
    joins: [
      [0.8, '{j2('128 545 3 66 490 2 50 440 2.6 60 345 2.2 104 285 2 150 224 2.6 200 178 2 252 128 3 330 108 2.4')}'], [0.8, '{j2('440 150 2.2 520 205 2.6 584 290 2.2 608 390 2.8 604 462 2.4 560 492 3')}'],
      [0.7, '{j2('330 108 2.4 390 80 2 470 94 2.4 530 170 2 520 205 2.6')}'], [0.7, '{j2('128 545 3 158 640 1.8 147 722 2.4 180 763 1.8 256 742 2.4 304 668 1.8 362 694 2 404 722 1.8 462 763 2.6 512 712 1.8 568 580 2 560 492 3')}'],
    ],
    own: [[{R(227)}, {R(398)}, 4.2, ICE], [{R(401)}, {R(374)}, 4.6, ICE], [{R(408)}, {R(373)}, 1.6, WHITE], [{R(292)}, {R(506)}, 1.6, WHITE], [{R(470)}, {R(38)}, 2.2, WHITE], [{R(392)}, {R(72)}, 1.8, WHITE]],
    fur: '{M['fur']}',
    fills: [[70, 1.3, '{p2('308 546 314 557 327 564 342 563 355 555 361 544 336 539')}', ROSE], [44, 1, '{p2('228 603 240 596 256 600 272 599 286 594 290 604 276 610 258 607 244 612 232 611')}', WARM]],
    trails: [
      {tr(M['lines'])},
      {','.join(f"[16, 1, 1.25, {l}, '{q}', ROSE]" for l,q in M['rose'])}, [13, 1.4, 1, 0.4, '{p2('226 606 232 599 240 598 246 602 262 602 276 597 286 594 290 600 284 606 274 606 262 609 246 610 238 614 230 612 226 606')}', WARM],
    ] }},"""
Z=2
GRAN=f"""  // (from his photograph, in half-dots: the light on his face just as it fell that day, his eyes creased up, and that smile; his hair, his collar, his old work jumper)
  {{ id: 'grandad', name: 'Grandad', mid: [{338*Z}, {298*Z}], size: {0.077/Z}, say: [{338*Z}, {548*Z}], glow: 0.5,
    joins: [
      [0.7, '{j2('219 218 2.2 222 180 1.8 238 142 2.2 264 116 1.8 300 92 2.6 332 84 2 366 102 2.2 402 126 2 424 152 1.8 433 182 2.2 433 207 1.8')}'],
      [0.7, '{j2('240 411 2.4 184 420 2 136 438 2.8 105 474 2 94 498 3')}'], [0.7, '{j2('469 430 2.4 522 436 2 568 458 2.8 602 502 3')}'],
    ],
    own: [[{304*Z}, {215*Z}, 0.7, BLUE], [{389*Z}, {209*Z}, 0.7, BLUE], [{210*Z}, {235*Z}, 1.6, WHITE], [{235*Z}, {297*Z}, 1.6, WHITE], [{428*Z}, {268*Z}, 1.6, WHITE], [{407*Z}, {368*Z}, 1.8, WHITE], [{249*Z}, {361*Z}, 1.8, WHITE]],
    fur: '{G['fur']}',
    fills: [],
    trails: [
      {tr(G['lines'])},
    ] }},"""
