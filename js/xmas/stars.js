// ARCHIE, MAX AND GRANDAD IN THE STARS: three constellations of the family's own, up there every clear night. The brighter stars are at the places that make each of them who they are (Archie's long curly ear and the way he'd
// gaze up at you; Max's big round eyes and the tip of his tongue; Grandad's smile), joined star to star by fine lines of light, with a dusting of tiny ones inside. When you're not looking for them it's only a lovely sky.
// They come out one after another once it's dark: the bright stars first, then the lines find their way from one to the next. Look at one for a couple of seconds and it brightens a little, with the name small underneath.
//
// All of it's plotted by hand in here, as points and lines (each in dots of its own: across, down, how bright). No pictures. One drawing for the lot, behind everything, as far off as the sky for both eyes.
//   new Stars(scene, { place, spots, field })     place: 'tewkes' or 'sandybay'; spots: three directions, the middles of three clear bits of sky (PLACES says which of them goes where); field: how many ordinary stars to put round them (0: the sky has its own)
//   set(night, clouds)       0 to 1 each: they start to show about half way to night. Nothing's drawn at all before that
//   update(dt, camera)       every picture       dispose()       ready: a promise, done when they're all worked out (a bit at a time: pace, if there's something better to wait for between bits)
import * as THREE from 'three';
const D = Math.PI / 180, clamp = THREE.MathUtils.clamp, ss = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const ICE = [0.74, 0.86, 1.0], WHITE = [0.95, 0.97, 1.0], WARM = [1.0, 0.86, 0.66], ROSE = [1.0, 0.62, 0.60], BLUE = [0.55, 0.72, 1.0];
// mid: the dot that's put in the middle; size: degrees to a dot; say: where the name goes (dots)
// joins: the constellation itself: [how bright, 'x y star  x y star ...'], straight from star to star (star: how big; the same place again is the same star)
// trails: the finer things about him, as drifts of tiny stars: [how many to a degree, how far they stray (dots), how bright, how much of a line under them, 'x y  x y ...', colour]
//         (and for hair that curls: [how high, how long] the bumps in it are).   fills: patches of them: [how many, how bright, 'x y ...' round the edge, colour]     own: [x, y, star, colour] on their own
const WHO = [
  { id: 'archie', name: 'Archie', mid: [445, 478], size: 0.0355, say: [445, 985],
    joins: [
      [1, '42 150 3.2 104 124 1.8 222 150 2.4 244 80 2.2 326 68 3.4 402 110 2 440 176 3.6 505 300 2.2 540 400 2.8'],
      [1, '440 176 3.6 398 290 1.8 392 440 2.2 424 556 2 474 582 3.8 530 510 2.2 540 400 2.8'],
      [1, '540 400 2.8 650 482 2.6 760 545 3.4 828 660 2.8 832 745 1.8 750 882 2.6 570 870 2.8'],
      [0.9, '828 660 2.8 896 605 2 908 505 3.4'],
      [1, '100 322 2 164 372 2 122 500 2.2 108 640 2 122 786 2.8 -46 838 3.4 100 885 2 330 870 2.4 432 760 1.8'],
      [0.8, '330 870 2.4 570 870 2.8'], [0.8, '760 545 3.4 662 665 2 680 815 1.8 570 870 2.8'],
      [0.8, '42 150 3.2 62 232 1.8 236 296 2.4 100 322 2'], [0.55, '122 500 2.2 210 566 1.6 398 542 1.6'], [0.55, '210 566 1.6 208 632 3'],
    ],
    own: [[264, 190, 4.4, ICE]],
    fills: [[110, 0.9, '100 126 76 118 52 126 38 144 44 166 62 178 86 172 102 152'], [90, 1.1, '216 296 176 288 136 282 108 278 100 290 124 304 158 312 196 312', ROSE], [80, 0.8, '160 612 200 600 250 606 276 640 268 684 238 706 200 700 170 668', WHITE], [70, 0.8, '196 690 244 700 260 736 250 782 224 824 206 786 192 740', WHITE], [60, 0.5, '240 118 290 84 350 92 400 128 380 150 330 128 280 124', ICE]],
    trails: [
      [12, 1.2, 1.1, 0.5, '102 126 76 117 50 126 37 146 44 167 62 179 88 173 103 151 102 126'], [12, 1, 1.1, 0.4, '52 140 50 152 60 160 72 157'],
      [10, 2, 0.9, 0.25, '102 126 138 134 182 146 222 150'], [11, 1.8, 1, 0.3, '46 170 46 196 52 222 68 242 96 256 136 264 178 274 214 290 238 297 252 286'],
      [11, 1.6, 1, 0.3, '236 298 206 318 166 322 130 314 104 300 94 308 98 326 122 346 148 358 164 372'], [7, 3, 0.6, 0.05, '112 176 142 190 158 214 160 240'], [6, 3, 0.55, 0.05, '252 286 278 258 284 232'], [7, 2.5, 0.6, 0.05, '70 200 78 216 94 226'], [7, 2.5, 0.6, 0.05, '92 194 100 210 116 220'],
      [12, 1.2, 0.85, 0.3, '236 200 243 181 258 169 278 170 293 184 301 205'], [10, 1.2, 0.6, 0.15, '301 205 286 212 266 214 248 209 236 200'], [14, 1, 1, 0.2, '262 213 282 211 297 203'], [8, 3, 0.8, 0.06, '224 152 246 140 272 140 298 154'], [6, 2.5, 0.5, 0.04, '246 226 270 232 296 226'],
      [9, 2.5, 0.95, 0.16, '222 150 212 126 224 100 248 80 285 66 326 68 364 82 402 110 430 142 440 176', null, [11, 34]], [8, 2.5, 0.7, 0.08, '236 140 262 108 304 100 344 112 372 138', null, [9, 30]], [8, 2.5, 0.65, 0.08, '300 140 336 140 362 168 374 206', null, [8, 28]],
      [9, 2.5, 1, 0.2, '440 176 466 215 490 262 505 300 526 350 540 400 544 455 530 510 508 556 474 582 442 574 424 556 404 505 392 440 394 360 398 290 408 230 422 186', null, [9, 36]],
      [8, 2.5, 0.75, 0.1, '436 210 440 300 430 400 440 500 462 556', null, [-9, 60]], [8, 2.5, 0.75, 0.1, '456 232 474 320 472 420 490 520', null, [9, 60]], [8, 2.5, 0.7, 0.08, '422 240 414 330 410 430 424 520', null, [8, 60]], [8, 2.5, 0.7, 0.08, '484 290 506 370 510 440 506 510', null, [-8, 56]],
      [9, 2, 0.9, 0.2, '122 500 160 540 210 566 280 574 345 564 398 542', ROSE], [12, 1, 1, 0.5, '208 612 223 618 229 632 223 646 208 652 193 646 187 632 193 618 208 612', BLUE], [9, 1, 0.8, 0.2, '210 566 208 612'],
      [9, 5, 0.9, 0.04, '232 606 262 640 262 690', WHITE], [9, 5, 0.9, 0.04, '180 610 172 650 196 700', WHITE], [9, 5, 0.9, 0.04, '214 660 224 710 214 760', WHITE], [9, 5, 0.9, 0.04, '244 700 252 750 228 818', WHITE],
      [8, 3.5, 0.85, 0.14, '164 372 146 430 122 500 110 570 104 640 106 712 122 786', null, [10, 36]], [8, 3, 0.8, 0.14, '122 786 70 794 6 802 -34 814 -47 838 -30 866 30 882 100 885 230 880 330 870 400 830 432 760 424 700'],
      [8, 3, 0.85, 0.14, '540 400 590 446 650 482 704 510 760 545 802 595 828 660 836 745 808 820 750 882', null, [9, 38]], [8, 3, 0.8, 0.14, '750 882 660 888 590 885 560 866 592 838 680 815 652 740 662 665 720 602'],
      [7, 4, 0.6, 0.1, '400 830 450 862 510 872 560 866'], [7, 3, 0.6, 0.08, '108 756 50 768 -30 778 -84 790 -104 808 -96 828 -58 836'], [9, 5, 0.9, 0.1, '828 660 872 640 902 595 914 545 908 505', null, [9, 30]], [8, 6, 0.8, 0, '862 652 908 628 934 580 930 520', null, [-10, 30]], [9, 1, 0.7, 0.3, '-20 824 -11 842 -16 862'], [9, 1, 0.7, 0.3, '4 820 15 840 9 864'], [9, 1, 0.7, 0.3, '584 846 592 860 588 876'], [9, 1, 0.7, 0.3, '608 840 618 858 612 878'],
      [6, 3, 0.45, 0.04, '560 470 610 520 640 580', null, [8, 34]], [6, 3, 0.45, 0.04, '620 510 670 560 690 610', null, [8, 34]], [6, 3, 0.45, 0.04, '500 610 540 660 560 720', null, [8, 34]], [6, 3, 0.45, 0.04, '560 580 600 640 616 700', null, [8, 34]], [6, 3, 0.45, 0.04, '740 600 780 660 790 720', null, [8, 34]], [6, 3, 0.45, 0.04, '290 620 330 680 350 750', null, [8, 34]], [6, 3, 0.45, 0.04, '360 610 400 660 420 700', null, [8, 34]], [6, 3, 0.45, 0.04, '700 660 740 720 752 790', null, [8, 34]], [6, 3, 0.45, 0.04, '200 400 250 440 320 460', null, [8, 34]], [6, 3, 0.45, 0.04, '230 350 290 390 350 400', null, [8, 34]],
    ] },

  { id: 'max', name: 'Max', mid: [330, 425], size: 0.0385, say: [330, 842],
    joins: [
      [1, '128 545 3.4 50 450 2.6 70 340 2 150 245 2.6 185 165 2 262 118 3.2 350 110 2.4 436 150 2.2 525 222 2.8 592 325 2.2 610 440 3 560 492 3.4'],
      [0.8, '350 110 2.4 410 76 2.8 505 130 2 525 222 2.8'], [0.8, '128 545 3.4 148 722 2.4 176 760 1.8 256 746 2.4 300 668 1.8 355 697 2 394 688 1.6 424 748 2 488 752 2.6 522 690 1.8 560 492 3.4'],
      [0.42, '128 545 3.4 224 594 1.6 338 618 2.2 452 594 1.6 560 492 3.4'],
    ],
    own: [[225, 398, 4.4, ICE], [403, 375, 4.9, ICE], [304, 470, 2.2, WHITE], [258, 602, 2.2, WARM], [290, 345, 2, WHITE]],
    fills: [[80, 0.8, '278 480 284 465 301 458 325 457 342 463 348 480 338 499 326 514 312 519 299 512 284 497'], [60, 1.2, '308 546 314 557 327 564 342 563 355 555 361 544 336 539', ROSE], [34, 0.7, '196 408 201 388 214 379 230 384 240 400 239 422 229 435 213 435 200 427', BLUE], [50, 0.7, '375 388 381 366 397 353 419 354 437 370 443 392 433 411 413 421 393 413 379 402', BLUE], [40, 1, '228 603 240 596 256 600 272 599 286 594 290 604 276 610 258 607 244 612 232 611', WARM]],
    trails: [
      [9, 3.5, 0.9, 0.1, '266 222 250 178 226 150 214 128'], [8, 3, 0.8, 0.1, '274 212 262 160 240 118'], [9, 3, 0.9, 0.1, '282 208 276 156 262 112'], [8, 3, 0.8, 0.1, '292 206 292 160 284 118'], [9, 3, 0.9, 0.1, '300 205 306 160 306 122'], [8, 3, 0.8, 0.1, '312 206 326 158 330 116'], [9, 3, 0.9, 0.1, '322 208 344 160 352 104'], [8, 3, 0.8, 0.1, '334 212 366 168 378 118'], [9, 3, 0.9, 0.1, '346 220 392 180 416 132'], [8, 3, 0.8, 0.1, '356 230 412 196 448 152'], [9, 3, 0.9, 0.1, '250 230 216 192 184 160'], [8, 3, 0.8, 0.1, '240 240 196 212 160 186'], [8, 3, 0.8, 0.1, '366 240 430 212 486 186'], [7, 3, 0.7, 0.08, '232 254 180 238 138 236'],
      ...['66 372 48 394 40 420', '58 430 42 456 38 480', '70 480 56 506 56 530', '92 300 72 318 62 340', '122 258 100 272 88 292', '160 206 136 214 118 232', '556 256 578 268 594 290', '592 318 612 340 618 366', '606 396 622 420 622 446', '596 470 604 494 598 516', '552 504 556 530 548 552', '146 560 138 584 142 606', '238 136 230 116 228 98', '268 124 262 104 264 86', '316 116 320 98 328 82', '386 126 398 110 412 100'].map(t => [11, 2, 0.55, 0.06, t]),
      [13, 4, 1.1, 0.06, '290 345 284 305 274 265 258 228', WHITE], [13, 4, 1.1, 0.06, '290 345 297 305 308 265 326 230', WHITE], [15, 6, 1.1, 0, '290 340 290 290 291 236', WHITE],
      [9, 3.5, 0.9, 0.12, '278 336 250 322 214 324 180 342 152 376 138 420'], [6, 3, 0.65, 0.05, '270 318 226 306 176 322 138 362'], [8, 3.5, 0.8, 0.08, '272 296 222 286 168 308 126 356 112 398'], [6, 3, 0.65, 0.05, '262 274 206 264 150 288 116 330'],
      [9, 3.5, 0.9, 0.12, '304 334 342 316 392 314 448 336 496 378 522 430'], [6, 3, 0.65, 0.05, '312 314 370 294 434 304 494 340 530 386'], [8, 3.5, 0.8, 0.08, '312 292 376 268 450 276 516 322 552 384'], [6, 3, 0.65, 0.05, '322 268 390 246 466 254 530 300'],
      [9, 4, 0.9, 0.14, '150 245 105 285 70 340 52 400 50 450 66 495 98 525 128 545'], [7, 3.5, 0.7, 0.06, '128 302 92 350 76 410 80 466 104 512'], [7, 3.5, 0.7, 0.06, '140 336 112 384 102 436 108 486 126 530'], [7, 3, 0.8, 0.08, '96 505 112 535 122 562'], [7, 3, 0.8, 0.08, '118 520 134 545 142 568'],
      [9, 4, 0.9, 0.14, '480 190 525 222 565 270 592 325 606 390 610 440 592 474 560 492'], [7, 3.5, 0.7, 0.06, '534 262 566 316 584 376 586 430 572 470'], [7, 3.5, 0.7, 0.06, '520 300 548 350 562 404 562 450 552 494'], [7, 3, 0.8, 0.08, '610 440 604 470 588 494'], [7, 3, 0.8, 0.08, '586 468 572 490 562 512'],
      [8, 3, 0.8, 0.08, '268 506 236 522 206 546 188 578'], [8, 3, 0.8, 0.08, '260 484 222 490 184 508 156 540'], [8, 3, 0.8, 0.08, '284 528 256 552 238 584 232 606'], [7, 3, 0.7, 0.06, '256 462 214 462 176 474 146 500'], [8, 3, 0.8, 0.08, '352 506 390 526 424 554 446 586'], [8, 3, 0.8, 0.08, '360 484 404 492 454 512 494 548'], [8, 3, 0.8, 0.08, '342 526 366 552 384 582 390 606'], [7, 3, 0.7, 0.06, '364 462 414 462 470 478 516 512'],
      [8, 3, 0.8, 0.08, '290 572 284 592 288 612'], [8, 3, 0.8, 0.08, '312 580 312 600 318 618'], [8, 3, 0.8, 0.08, '340 582 344 602 340 620'], [8, 3, 0.8, 0.08, '362 576 370 594 368 612'],
      [10, 2, 0.8, 0.1, '296 450 280 432 260 422'], [10, 2, 0.8, 0.1, '306 448 298 426 286 406'], [10, 2, 0.8, 0.1, '316 447 314 422 312 398'], [10, 2, 0.8, 0.1, '326 448 332 424 342 404'], [10, 2, 0.8, 0.1, '338 452 354 434 372 424'],
      [14, 1, 1.2, 0.7, '193 408 198 386 214 376 232 382 243 400 242 422 230 438 212 438 198 428 193 408'], [14, 1, 1.2, 0.7, '372 388 378 364 396 350 420 351 440 368 446 392 436 414 414 424 392 416 376 404 372 388'],
      [13, 1.2, 1.1, 0.5, '276 480 282 464 300 456 325 455 344 462 350 480 340 500 328 516 312 521 298 514 282 498 276 480'],
      [12, 1.4, 1, 0.45, '282 562 296 548 308 541 322 543 336 537 350 541 362 540 376 554'], [13, 1.4, 1.2, 0.5, '306 545 312 557 326 565 342 564 356 556 362 543', ROSE],
      [8, 4, 0.8, 0.12, '345 108 375 85 410 76 445 78 480 98 505 130 528 170 540 200'], [6, 3.5, 0.7, 0.05, '398 108 430 100 462 114 488 146'],
      [8, 4.5, 0.8, 0.12, '142 555 150 600 158 645 152 690 148 725 162 752 195 762 230 757 262 740 285 705 298 670'], [8, 4.5, 0.8, 0.12, '565 500 566 560 555 610 535 650 520 690 500 715 485 745 462 762 428 745 405 718 392 688 384 655'],
      [7, 4, 0.8, 0.05, '236 626 266 646 298 658'], [8, 4, 0.8, 0.05, '308 628 334 664 355 697 366 664 382 634'], [7, 4, 0.7, 0.05, '180 610 190 650 186 690'], [7, 4, 0.7, 0.05, '520 590 502 630 490 672'], [9, 1, 0.8, 0.3, '180 735 186 748 184 760'], [9, 1, 0.8, 0.3, '210 736 217 748 215 759'], [9, 1, 0.8, 0.3, '440 733 447 747 446 758'], [9, 1, 0.8, 0.3, '466 736 471 748 470 760'],
    ] },

  { id: 'grandad', name: 'Grandad', mid: [346, 296], size: 0.069, say: [346, 548], glow: 0.5,
    joins: [
      [1, '221 222 2.2 224 165 2 262 118 2.4 298 95 3 352 88 3.4 394 111 2.2 428 158 2.6 434 212 2.2 427 268 2 410 322 2.2 372 362 1.6 345 368 3 284 352 2 249 292 2.2 234 296 1.6 211 240 2 221 222 2.2'],
      [0.6, '304 291 2.8 330 304 1.6 362 300 1.6 392 285 2.8'],
      [0.75, '249 292 2.2 241 410 2.4 330 440 2 430 428 1.4 468 432 2.8 452 394 1.6 408 362 1.6 410 322 2.2'],
      [0.9, '241 410 2.4 146 428 2.8 92 498 3.6'], [0.9, '468 432 2.8 558 438 2.8 612 520 3.4'],
    ],
    own: [[304, 216, 2.2, BLUE], [388, 212, 2.2, BLUE], [524, 506, 1.8, WHITE]],
    fills: [[12, 0.7, '297 213 304 211 311 213 310 219 304 221 298 219', BLUE], [12, 0.7, '381 209 388 207 395 209 394 215 388 217 382 215', BLUE], [60, 1.1, '312 292 332 288 350 286 370 285 384 288 374 295 350 299 328 300', WHITE], [70, 0.65, '222 220 220 180 238 142 264 119 262 140 248 168 246 200 246 226', WHITE], [55, 0.65, '266 118 294 99 326 87 356 91 384 106 380 113 354 103 326 103 296 112 274 128', WHITE], [55, 0.65, '388 108 410 129 427 158 434 190 432 206 424 184 414 157 400 133 384 117', WHITE]],
    trails: [
      [9, 2.4, 0.9, 0.1, '220 222 218 195 224 165 238 140 262 118 292 98 325 85 355 89 385 104 410 128 428 158 435 190 434 212'],
      ...['232 208 227 184', '232 182 238 160', '243 160 254 140', '258 142 272 122', '276 128 291 106', '298 113 310 92', '320 105 328 84', '340 103 350 87', '362 106 374 96', '382 116 394 108', '400 134 412 126', '413 157 425 150', '424 184 434 178'].map(t => [11, 2, 0.75, 0.08, t]),
      [9, 1.6, 0.8, 0.15, '249 292 254 315 264 335 284 352 312 364 345 368 372 362 393 345 410 322 421 298 427 270 428 245'], [9, 1.6, 0.8, 0.15, '221 222 212 230 211 245 217 260 226 278 234 296 243 298 249 290'], [8, 1.2, 0.55, 0.1, '224 236 222 250 230 268 236 282'], [9, 1.6, 0.8, 0.15, '434 208 438 220 436 238 430 256 427 268'],
      [18, 2, 0.85, 0.05, '272 206 288 199 306 196 322 198 334 204'], [18, 2, 0.85, 0.05, '360 197 374 191 390 187 404 187 414 193'],
      [15, 0.8, 1.1, 0.5, '268 228 283 217 297 211 310 210 321 215 332 224'], [15, 0.8, 1.1, 0.5, '365 219 375 210 388 206 401 208 410 215 422 225'], [9, 1, 0.5, 0.1, '282 230 296 235 312 234 326 229'], [9, 1, 0.5, 0.1, '372 226 384 231 398 231 412 227'],
      [9, 1, 0.55, 0.12, '268 221 258 216 250 212'], [9, 1, 0.55, 0.12, '268 229 257 230 249 234'], [9, 1, 0.55, 0.12, '421 219 427 215'], [9, 1, 0.55, 0.12, '420 227 426 231'],
      [6, 1.2, 0.4, 0.05, '343 210 341 224 335 235'], [6, 1.2, 0.45, 0.05, '358 212 366 228 373 238'], [12, 1, 0.9, 0.3, '334 236 325 240 322 249 327 257 337 257 346 260 356 257 364 261 372 259 379 252 378 244 372 238'],
      [9, 1.6, 0.8, 0.14, '320 257 308 266 298 276 293 288 296 304 302 320'], [9, 1.6, 0.8, 0.14, '382 256 394 266 403 278 407 292 403 306 397 319'], [6, 1.6, 0.4, 0.05, '276 264 270 280 272 298 280 316'],
      [15, 0.9, 1.2, 0.5, '304 291 318 286 332 285 348 283 362 282 376 283 392 285'], [15, 0.9, 1.2, 0.5, '304 291 316 300 330 304 346 302 362 300 378 297 392 285'], [8, 1.2, 0.55, 0.1, '320 310 336 314 356 313 374 307'], [9, 1.4, 0.55, 0.1, '330 347 340 353 354 355 368 351 376 345'],
      [8, 1.8, 0.8, 0.14, '256 358 246 361 239 374 238 392 241 410 250 414 254 396 266 380 282 369 300 366 318 371 334 384 350 400'], [8, 1.8, 0.8, 0.14, '406 362 424 368 440 378 454 396 464 414 468 432 452 424 432 418 418 410'], [7, 1.6, 0.6, 0.08, '430 378 420 392 406 402 392 408'], [7, 1.6, 0.5, 0.08, '410 322 406 345 404 365 402 395'],
      [8, 2, 0.8, 0.1, '250 414 275 416 300 420 330 424 360 422 395 412 418 410'], [8, 2, 0.8, 0.1, '258 424 290 432 330 440 375 442 410 440 432 428'], [8, 1.4, 0.6, 0.1, '413 442 424 458 434 438'],
      [8, 3, 0.8, 0.12, '240 408 205 411 174 417 146 428 118 450 100 478 88 510 82 532'], [8, 3, 0.8, 0.12, '468 432 500 426 530 426 558 438 584 464 604 496 616 530'], [5, 3, 0.45, 0.04, '262 430 270 460 276 490 275 520'], [5, 3, 0.45, 0.04, '446 442 472 466 494 490 506 516'], [12, 1.6, 0.8, 0.08, '511 508 524 502 538 510'],
    ] },
];
// three clear bits of sky at each house, and who's in which. Tewkes Road: over the back garden (from the decking); over the road (from the front step); to the side, over next door. Sandy Bay: over Wave Road (from the front step and the decking); over the back garden; off the side decking
const PLACES = { tewkes: { who: ['grandad', 'archie', 'max'], spots: [[0.13, 0.67, -0.73], [0.06, 0.67, 0.74], [0.67, 0.74, 0]] }, sandybay: { who: ['grandad', 'archie', 'max'], spots: [[0.13, 0.67, 0.73], [-0.19, 0.67, -0.72], [0.68, 0.71, 0.16]] } };
// the names, in a hand of our own: strokes on a square one high, and how wide each letter is ('/' lifts the pen)
const PEN = { A: [0.86, '0 0 0.40 1 0.80 0 / 0.13 0.33 0.67 0.33'], G: [0.98, '0.84 0.80 0.62 0.98 0.36 0.97 0.12 0.78 0.02 0.50 0.12 0.21 0.36 0.02 0.64 0.03 0.84 0.20 0.86 0.46 0.54 0.46'], M: [1.04, '0 0 0.10 1 0.49 0.20 0.88 1 0.98 0'],
  a: [0.66, '0.52 0.62 0.52 0 / 0.52 0.44 0.40 0.60 0.22 0.62 0.06 0.50 0.00 0.31 0.06 0.12 0.22 0.00 0.40 0.03 0.52 0.18'], c: [0.58, '0.49 0.51 0.38 0.61 0.22 0.61 0.06 0.49 0.00 0.31 0.06 0.12 0.22 0.01 0.38 0.01 0.49 0.11'], d: [0.68, '0.54 1.04 0.54 0 / 0.54 0.44 0.42 0.60 0.23 0.62 0.06 0.50 0.00 0.31 0.06 0.12 0.23 0.00 0.42 0.03 0.54 0.18'],
  e: [0.64, '0.03 0.34 0.53 0.34 0.49 0.52 0.36 0.62 0.20 0.61 0.06 0.49 0.00 0.31 0.06 0.12 0.22 0.01 0.38 0.01 0.50 0.11'], h: [0.62, '0 1.04 0 0 / 0 0.40 0.10 0.56 0.26 0.62 0.42 0.56 0.47 0.40 0.47 0'], i: [0.18, '0 0.62 0 0 / 0 0.86 0 0.88'], n: [0.62, '0 0.62 0 0 / 0 0.40 0.10 0.56 0.26 0.62 0.42 0.56 0.47 0.40 0.47 0'], r: [0.42, '0 0.62 0 0 / 0 0.36 0.10 0.54 0.22 0.62 0.34 0.61'], x: [0.60, '0 0.62 0.46 0 / 0.46 0.62 0 0'] };

const VERT = `attribute vec3 side, c; attribute vec4 aa; uniform float uT, uPx, uDim; uniform vec4 uF[4]; varying vec2 vUv; varying vec3 vC; varying float vKind;
  void main() { vec4 a = vec4(aa.x * 8.0, aa.y * 0.05, aa.z, aa.w * 4.0); int f = int(a.w + 0.5); vec4 F = uF[f]; vKind = a.x; vUv = uv * 2.1; float s = a.y, k = 1.0, lit = F.z;
    if (a.x < 0.5) { k = F.y * (0.7 + 1.2 * lit); }
    else if (a.x < 1.5) { s = max(f > 2 ? s : s * 1.22, uPx * 4.5); float on = smoothstep(a.z * 0.7, a.z * 0.7 + 0.3, F.x); k = on * (1.0 + 0.35 * lit) * (0.90 + 0.10 * sin(uT * (0.9 + 1.7 * fract(a.z * 37.0)) + a.z * 60.0)); }
    else if (a.x < 2.5) { s = max(a.y, uPx * 1.35); float q = a.y / s; k = pow(q, 1.6) * smoothstep(a.z * 0.7, a.z * 0.7 + 0.3, f > 2 ? F.x : F.x * (0.60 + 0.40 * lit)) * (f > 2 ? 1.0 : 0.62 + 0.90 * lit) * (0.78 + 0.22 * sin(uT * (1.3 + 2.4 * fract(a.z * 91.0)) + a.z * 230.0)); }
    else if (a.x < 3.5) { s = max(a.y, uPx * 2.6); k = a.y / s * smoothstep(0.0, 0.07, F.y * 1.07 - a.z) * (0.36 + 1.0 * lit); }
    else { s = max(a.y, uPx * 1.5); k = F.w; }
    k *= uDim; vC = c * 2.0 * k; if (k < 0.003) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    vec4 g = projectionMatrix * vec4(mat3(modelViewMatrix) * normalize(position + side * 2.1 * s), 1.0); gl_Position = vec4(g.xy, g.w * 0.99999, g.w); }`;
const FRAG = `varying vec2 vUv; varying vec3 vC; varying float vKind;
  void main() { float v, r2 = dot(vUv, vUv), m = vUv.y * vUv.y;
    if (vKind < 0.5) { v = 1.0 + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) * 0.5; }
    else if (vKind < 1.5) { vec2 q = abs(vUv); float e = max(0.0, 1.0 - r2); v = exp(-r2 * 110.0) * 1.7 + 0.16 * exp(-r2 * 20.0) + 0.035 * e * e * e + 0.16 * (exp(-q.x * 46.0 - q.y * 7.0) + exp(-q.y * 46.0 - q.x * 7.0)) * e; }
    else if (vKind < 2.5) v = exp(-r2 * 4.0) - 0.018;
    else if (vKind < 3.5) v = (exp(-m * 26.0) + 0.16 * (1.0 - m)) * smoothstep(0.0, 1.0, vUv.x);
    else v = exp(-m * 3.2) - 0.04;
    gl_FragColor = vec4(vC * max(v, 0.0), 0.0);
    #include <colorspace_fragment>
  }`;

const nums = (t) => t.trim().split(/\s+/).map(Number);
const inside = (P, x, y) => { let on = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) if ((P[i + 1] > y) !== (P[j + 1] > y) && x < (P[j] - P[i]) * (y - P[i + 1]) / (P[j + 1] - P[i + 1]) + P[i]) on = !on; return on; };

// everything's written straight into small whole numbers as it goes (a dot is 36 bytes), and it rests between bits (breathe): nothing's worked out in one long go
class Ink {
  constructor() { this.n = this.m = this.room = 0; this.from = []; this.more(65500); }
  more(room) { const was = this.p ? [this.p, this.s, this.u, this.a, this.c, this.i] : null; this.room = room; this.p = new Int16Array(room * 4); this.s = new Int16Array(room * 4); this.u = new Int16Array(room * 2); this.a = new Uint16Array(room * 4); this.c = new Uint16Array(room * 4); this.i = new Uint32Array(room * 2); if (was) [this.p, this.s, this.u, this.a, this.c, this.i].forEach((q, k) => q.set(was[k])); }
  v(d, x, y, z, u, w, kind, size, t, f, c, b) { const n = this.n; if (n + 8 > this.room) this.more(Math.round(this.room * 1.4)); const i = n * 4, S = 32767, U = 65535; this.p[i] = d.x * S; this.p[i + 1] = d.y * S; this.p[i + 2] = d.z * S; this.s[i] = x / FAR * S; this.s[i + 1] = y / FAR * S; this.s[i + 2] = z / FAR * S; this.u[n * 2] = u / FAR * S; this.u[n * 2 + 1] = w / FAR * S; this.a[i] = kind / 8 * U; this.a[i + 1] = Math.min(1, size / 0.05) * U; this.a[i + 2] = Math.min(1, t) * U; this.a[i + 3] = f / 4 * U; this.c[i] = Math.min(1, c[0] * b / 2) * U; this.c[i + 1] = Math.min(1, c[1] * b / 2) * U; this.c[i + 2] = Math.min(1, c[2] * b / 2) * U; this.n++; return n; }
  tri(a, b, c) { if (this.m + 3 > this.i.length) this.more(Math.round(this.room * 1.4)); this.i[this.m++] = a; this.i[this.m++] = b; this.i[this.m++] = c; }
  // a round light: a square of it for the bright ones, a three-cornered bit for the tiny ones. r, u: which way's across and up there
  dot(d, r, u, kind, size, t, f, c, b) { const K = kind === 1 ? FOUR : THREE_, i = this.n; for (const [x, y] of K) this.v(d, r.x * x + u.x * y, r.y * x + u.y * y, r.z * x + u.z * y, x, y, kind, size, t, f, c, b); this.tri(i, i + 1, i + 2); if (kind === 1) this.tri(i, i + 2, i + 3); }
  done() { const g = new THREE.BufferGeometry(), at = (name, q, by) => g.setAttribute(name, new THREE.BufferAttribute(q.slice(0, this.n * by), by, true)); at('position', this.p, 4); at('side', this.s, 4); at('uv', this.u, 2); at('aa', this.a, 4); at('c', this.c, 4); g.setIndex(new THREE.BufferAttribute(this.i.slice(0, this.m), 1)); g.userData.from = this.from; return g; }
}
const FAR = 2.1, FOUR = [[-1, -1], [1, -1], [1, 1], [-1, 1]], THREE_ = [[0, 2], [-1.7321, -1], [1.7321, -1]];
async function shape(where, field, breathe) {
  const K0 = new Ink(), V = THREE.Vector3; let seed = 4177; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  await breathe();
  for (let f = 0; f < WHO.length; f++) { K0.from.push(K0.m); const W = WHO[f], d0 = where[f], r0 = new V(-d0.z, 0, d0.x).normalize(), u0 = new V().crossVectors(r0, d0), k = W.size * D, xy = (x, y) => [(x - W.mid[0]) * k, (W.mid[1] - y) * k], _p = new V(), on = (p) => _p.copy(d0).addScaledVector(r0, p[0]).addScaledVector(u0, p[1]).normalize();
    // a ribbon of light along some points (in the flat); ends: how far in from each end it fades up
    const ribbon = (P, kind, w, t0, t1, c, b, ends) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const all = L[L.length - 1], unit = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; }; let was = -1; for (let i = 0; i < P.length; i++) { const p = P[i], n0 = i ? unit(P[i - 1], p) : unit(p, P[1]), n1 = i < P.length - 1 ? unit(p, P[i + 1]) : n0; let nx = n0[0] + n1[0], ny = n0[1] + n1[1]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const m = Math.min(1.6, 1 / Math.max(0.3, nx * n0[0] + ny * n0[1])), X = (r0.x * nx + u0.x * ny) * m, Y = (r0.y * nx + u0.y * ny) * m, Z = (r0.z * nx + u0.z * ny) * m, d = on(p), e = ends ? Math.min(1, ends[0] ? L[i] / ends[0] : 1, ends[1] ? (all - L[i]) / ends[1] : 1) : 1, t = t0 + (t1 - t0) * L[i] / (all || 1);
      const j = K0.v(d, X, Y, Z, e, 1, kind, w, t, f, c, b); K0.v(d, -X, -Y, -Z, e, -1, kind, w, t, f, c, b); if (was >= 0) { K0.tri(was, was + 1, j); K0.tri(j, was + 1, j + 1); } was = j; } };
    // a smooth line through some dots, in little steps
    const bend = (q) => { const P = [], out = []; for (let i = 0; i < q.length; i += 2) P.push([q[i], q[i + 1]]); const Z = P.length, loop = Z > 3 && P[0][0] === P[Z - 1][0] && P[0][1] === P[Z - 1][1], at = (i) => loop ? P[(i + Z - 1) % (Z - 1)] : P[clamp(i, 0, Z - 1)], G = 6; out.push(xy(...P[0])); for (let i = 0; i < Z - 1; i++) { const p0 = at(i - 1), p1 = P[i], p2 = P[i + 1], p3 = at(i + 2); for (let g = 1; g <= G; g++) { const t = g / G, t2 = t * t, t3 = t2 * t, h = (e) => (2 * t3 - 3 * t2 + 1) * p1[e] + (t3 - 2 * t2 + t) * (p2[e] - p0[e]) * 0.5 + (3 * t2 - 2 * t3) * p2[e] + (t3 - t2) * (p3[e] - p1[e]) * 0.5; out.push(xy(h(0), h(1))); } } return out; };
    const long = (P) => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; }, bell = () => (rnd() + rnd() + rnd() - 1.5) * 1.15;
    // (hair that curls: a line that goes along in little bumps, so high and so long)
    const curly = (P, h, l) => { const all = long(P), m = Math.max(1, Math.round(all / l)), out = []; let w = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9, s = Math.max(2, Math.ceil(d / l * 6)), nx = (a[1] - b[1]) / d, ny = (b[0] - a[0]) / d; for (let g = i > 1 ? 1 : 0; g <= s; g++) { const e = h * (Math.abs(Math.sin((w + d * g / s) / all * m * Math.PI)) - 0.4); out.push([a[0] + (b[0] - a[0]) * g / s + nx * e, a[1] + (b[1] - a[1]) * g / s + ny * e]); } w += d; } return out; };
    // (what they all add up to: a soft glow, brighter where there's more of them)
    const N = 56, half = 21 * D, sum = new Float32Array((N + 1) * (N + 1)), glow = (p, b) => { const i = Math.round((p[0] / half + 1) / 2 * N), j = Math.round((p[1] / half + 1) / 2 * N); if (i >= 0 && j >= 0 && i <= N && j <= N) sum[j * (N + 1) + i] += b; };
    // the finer things about him
    const speck = (p, b, c, fine) => { const m = fine ? 0 : rnd() ** 4; glow(p, b); K0.dot(on(p), r0, u0, 2, (0.048 + 0.085 * m) * D, 0.35 + 0.65 * rnd(), f, c, b * (0.17 + 0.95 * m)); };
    const T = W.trails, blue = [0.42, 0.62, 1.0];
    for (const [many, b, text, c] of W.fills) { const K = nums(text), X = K.filter((q, i) => !(i & 1)), Y = K.filter((q, i) => i & 1), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y); for (let i = 0, t = 0; i < many && t < 4000; t++) { const x = x0 + (x1 - x0) * rnd(), y = y0 + (y1 - y0) * rnd(); if (inside(K, x, y)) { speck(xy(x, y), b, c || ICE); i++; } } await breathe(); }
    await breathe();
    for (let li = 0; li < T.length; li++) { if (li % 4 === 3) await breathe(); const [many, stray, b, line, text, c, wave] = T[li], P = wave ? curly(bend(nums(text)), wave[0] * k, wave[1] * k) : bend(nums(text)), len = long(P), n = Math.round(many * len / D); let i = 1, gone = 0; if (line) ribbon(P, 3, 0.075 * D, 0.25 + 0.7 * li / T.length, 0.28 + 0.7 * li / T.length, c || blue, 0.17 * line, [len * 0.3, len * 0.3]);
      for (let q = 0; q < n; q++) { const w = (q + rnd()) / n * len; let d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); while (w > gone + d && i < P.length - 1) { gone += d; i++; d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); } const t = clamp((w - gone) / (d || 1), 0, 1), s = stray * k, end = 0.55 + 0.45 * Math.min(1, Math.min(w, len - w) / (len * 0.2)); speck([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t + bell() * s, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t + bell() * s], b * end, c || (rnd() < 0.18 ? WARM : rnd() < 0.6 ? ICE : WHITE)); if (q % 2) speck([P[i][0] + bell() * s * 3.2, P[i][1] + bell() * s * 3.2], b * 0.7, c || ICE, true); } }
    await breathe();
    // the constellation: its stars, and the lines between them
    const stars = new Map(), put = (x, y, s, c) => { const id = x + ' ' + y, o = stars.get(id); if (!o || o.s < s) stars.set(id, { x, y, s, c }); }, gap = (x, y) => (0.26 + 0.16 * stars.get(x + ' ' + y).s) * D;
    W.joins.forEach(([b, text]) => { const q = nums(text); for (let i = 0; i < q.length; i += 3) put(q[i], q[i + 1], q[i + 2], null); }); for (const [x, y, s, c] of W.own) put(x, y, s, c); const all = W.joins.reduce((s, [b, text]) => s + nums(text).length / 3 - 1, 0); let nth = 0;
    for (const [b, text] of W.joins) { const q = nums(text); for (let i = 3; i < q.length; i += 3) { const p0 = xy(q[i - 3], q[i - 2]), p1 = xy(q[i], q[i + 1]), P = [0, 1, 2, 3, 4, 5, 6].map(g => [p0[0] + (p1[0] - p0[0]) * g / 6, p0[1] + (p1[1] - p0[1]) * g / 6]), len = long(P); ribbon(P, 3, 0.10 * D, nth / all * 0.93, (nth + 1) / all * 0.93, blue, 0.34 * b, [Math.min(len * 0.45, gap(q[i - 3], q[i - 2])), Math.min(len * 0.45, gap(q[i], q[i + 1]))]); nth++; } }
    for (const o of stars.values()) { const c = o.c || (rnd() < 0.22 ? WARM : rnd() < 0.5 ? ICE : WHITE), p = xy(o.x, o.y); glow(p, o.s * 1.2); K0.dot(on(p), r0, u0, 1, (0.34 + 0.24 * o.s) * D, 0.05 + 0.55 * clamp(1 - o.s / 5, 0, 1) + 0.2 * rnd(), f, c, 0.38 + 0.19 * o.s); }
    await breathe();
    { const M = N + 1; let A = sum; for (let go = 0; go < 3; go++) for (const [di, dj] of [[1, 0], [0, 1]]) { const B = new Float32Array(M * M); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { let s = 0; for (let e = -2; e <= 2; e++) { const x = i + di * e, y = j + dj * e; if (x >= 0 && y >= 0 && x < M && y < M) s += A[y * M + x]; } B[j * M + i] = s / 5; } A = B; await breathe(); }
      await breathe(); const s0 = K0.n; for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const g = A[j * M + i], h = 1 - Math.exp(-g * 0.24), b = h * ss(0, 0.6, h) * (0.62 + 0.38 * Math.sin(i * 0.41 + 1.7 * Math.sin(j * 0.33 + f)) * Math.sin(j * 0.47 + 1.3 * Math.sin(i * 0.29 + 2 * f))); K0.v(on([(i / N * 2 - 1) * half, (j / N * 2 - 1) * half]), 0, 0, 0, 0, 0, 0, 0, 0, f, [0.32 * (0.4 + b), 0.41, 1], 0.0235 * (W.glow || 1) * b); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = s0 + j * M + i; if (A[j * M + i] + A[j * M + i + 1] + A[(j + 1) * M + i] + A[(j + 1) * M + i + 1] > 0.004) { K0.tri(q, q + 1, q + M + 1); K0.tri(q, q + M + 1, q + M); } } }
    // the name
    { const H = 1.05 * D, sp = 0.34; let w = -sp; for (const ch of W.name) w += PEN[ch][0] + sp; const [cx, cy] = xy(...W.say); let x = cx - w * H / 2; for (const ch of W.name) { const [cw, pen] = PEN[ch]; for (const part of pen.split('/')) { const q = nums(part), P = []; for (let i = 0; i < q.length; i += 2) P.push([x + q[i] * H, cy + (q[i + 1] - 0.5) * H]); ribbon(P, 4, 0.052 * D, 0, 0, [0.50, 0.66, 0.92], 1, null); } x += (cw + sp) * H; } } await breathe(); }
  K0.from.push(K0.m);
  // ordinary stars, everywhere else (fewer where the three of them are, so they've room)
  for (let i = 0; i < field; i++) { if (i % 400 === 399) await breathe(); const y = -0.02 + 1.02 * rnd(), q = rnd() * 6.283, r = Math.sqrt(Math.max(0, 1 - y * y)), d = new V(Math.sin(q) * r, y, Math.cos(q) * r), skip = rnd(); if (skip < 0.72 && where.some(t => t.dot(d) > Math.cos(18 * D))) continue; const R = new V(-d.z, 0, d.x).normalize(), U = new V().crossVectors(R, d), m = rnd(), c = rnd() < 0.22 ? WARM : rnd() < 0.5 ? ICE : WHITE, low = ss(-0.02, 0.22, y); if (m > 0.985) K0.dot(d, R, U, 1, (0.45 + 0.4 * rnd()) * D, 0.1 + 0.3 * rnd(), 3, c, 0.62 * low); else K0.dot(d, R, U, 2, (0.05 + 0.06 * m ** 5) * D, 0.2 + 0.8 * (1 - m) * (0.6 + 0.4 * rnd()), 3, c, (0.10 + 0.75 * m ** 4) * low); }
  await breathe(); return K0.done();
}

const _s = new THREE.Vector2(), OFF = new Error('gone');
export class Stars {
  constructor(scene, { place = 'tewkes', spots = null, field = 0, pace = null } = {}) {
    const P = PLACES[place] || PLACES.tewkes, S = (spots || P.spots).map(q => (q.isVector3 ? q.clone() : new THREE.Vector3(...q)).normalize()); this.night = this.clouds = 0; this.field = field; this.who = WHO.map((w) => ({ id: w.id, name: w.name, dir: S[P.who.indexOf(w.id)], stare: 0, lit: 0 }));
    const u = this.u = { uT: { value: 0 }, uPx: { value: 0.0008 }, uDim: { value: 1 }, uF: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) } };
    const m = this.mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, premultipliedAlpha: true, toneMapped: false, fog: false });
    const o = this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), m); o.name = 'the family in the stars'; o.renderOrder = -95; o.frustumCulled = false; o.raycast = () => {}; o.userData.live = true; o.visible = false; o.castShadow = o.receiveShadow = false;
    // (how big a dot of the picture is up there, so the finest of them never flicker)
    o.onBeforeRender = (r, s, cam) => { const t = r.getRenderTarget(), h = t ? t.height : r.getDrawingBufferSize(_s).y; u.uPx.value = 2 / (Math.abs(cam.projectionMatrix.elements[5]) * Math.max(1, h)); }; scene.add(o);
    const rest = pace || (() => new Promise(r => setTimeout(r))), breathe = async () => { await rest(); if (this.gone) throw OFF; }; this.there = false; this.ready = shape(this.who.map(w => w.dir), field, breathe).then(g => { if (this.gone) { g.dispose(); return; } const was = o.geometry; o.geometry = g; was.dispose(); this.there = true; }).catch(e => { if (e !== OFF) console.warn('stars', e); });
  }
  set(night, clouds = 0) { this.night = clamp(night, 0, 1); this.clouds = clamp(clouds, 0, 1); }
  update(dt, camera) {
    const N = this.night, o = this.mesh; if (N < 0.35 || !this.there) { if (o.visible) { o.visible = false; for (const w of this.who) w.stare = w.lit = 0; } return; } o.visible = true; this.u.uT.value = (this.u.uT.value + dt) % 7200;
    const e = camera.matrixWorld.elements, l = Math.hypot(e[8], e[9], e[10]) || 1, F = this.u.uF.value, dim = 1 - 0.7 * ss(0.5, 1, this.clouds); this.u.uDim.value = dim;      // (a night's ordinary bit of cloud, up to a half, doesn't dim them. How bright they are is on its own: how far they've got with coming out is F)
   
    for (let i = 0; i < this.who.length; i++) { const w = this.who[i], near = -(e[8] * w.dir.x + e[9] * w.dir.y + e[10] * w.dir.z) / l > 0.956, up = ss(0.62 + i * 0.07, 0.86 + i * 0.07, N); w.stare = near && up > 0.6 ? Math.min(3, w.stare + dt) : Math.max(0, w.stare - dt * 2); const want = w.stare > 1.6 ? 1 : 0; w.lit += (want - w.lit) * (1 - Math.exp(-dt * (want ? 1.5 : 0.7))); F[i].set(ss(0.42 + i * 0.05, 0.82 + i * 0.05, N), up, w.lit, ss(0.25, 1, w.lit) * up); }
    F[3].set(ss(0.38, 0.95, N), 0, 0, 0);
    // (only the ones there's any chance of seeing from here are drawn: they're a good way apart. All in one go still)
    const G = o.geometry, B = G.userData.from; if (this.field) return; let a = 9, z = -1; for (let i = 0; i < 3; i++) { const d = this.who[i].dir; if (-(e[8] * d.x + e[9] * d.y + e[10] * d.z) / l > -0.05) { a = Math.min(a, i); z = i; } } if (z < 0) o.visible = false; else G.setDrawRange(B[a], B[z + 1] - B[a]);
  }
  dispose() { this.gone = true; this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mat.dispose(); }
}
