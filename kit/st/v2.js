// ARCHIE, MAX AND GRANDAD IN THE STARS: three constellations of the family's own, up there every clear night. The brighter stars are at the places that make each of them who they are (Archie's long curly ear and the way he'd
// gaze up at you; Max's big round eyes and the tip of his tongue; Grandad's smile), joined star to star by fine lines of light, with a dusting of tiny ones inside. When you're not looking for them it's only a lovely sky.
// They come out one after another once it's dark: the bright stars first, then the lines find their way from one to the next. Look at one for a couple of seconds and it brightens a little, with the name small underneath.
//
// All of it's plotted by hand in here, as points and lines (each in dots of its own: across, down, how bright). No pictures. One drawing for the lot, behind everything, as far off as the sky for both eyes.
//   new Stars(scene, { place, spots, field })     place: 'tewkes' or 'sandybay'; spots: three directions, the middles of three clear bits of sky (PLACES says which of them goes where); field: how many ordinary stars to put round them (0: the sky has its own)
//   set(night, clouds)       0 to 1 each: they start to show about half way to night. Nothing's drawn at all before that
//   update(dt, camera)       every picture       dispose()
import * as THREE from 'three';
const D = Math.PI / 180, clamp = THREE.MathUtils.clamp, ss = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const ICE = [0.74, 0.86, 1.0], WHITE = [0.95, 0.97, 1.0], WARM = [1.0, 0.86, 0.66], ROSE = [1.0, 0.62, 0.60], BLUE = [0.55, 0.72, 1.0];
// mid: the dot that's put in the middle; size: degrees to a dot; say: where the name goes (dots)
// joins: the constellation itself: [how bright, 'x y star  x y star ...'], straight from star to star (star: how big; the same place again is the same star)
// trails: the finer things about him, as drifts of tiny stars: [how many to a degree, how far they stray (dots), how bright, how much of a line under them, 'x y  x y ...', colour]     own: [x, y, star, colour] on their own
const WHO = [
  { id: 'archie', name: 'Archie', mid: [440, 478], size: 0.0355, say: [440, 985],
    joins: [
      [1, '60 283 2.2 96 196 2.6 148 158 1.8 212 104 2 250 68 3.6 355 90 2.4 435 172 3.8 500 290 2.4 530 385 3'],
      [1, '435 172 3.8 415 245 1.8 430 390 2.2 411 510 2 445 575 4 500 505 2.2 530 385 3'],
      [1, '530 385 3 640 482 2.6 755 545 3.4 825 660 3 832 740 1.8 750 882 2.6 570 870 3'],
      [0.9, '825 660 3 895 605 2 905 505 3.6'],
      [1, '60 283 2.2 94 350 2 135 445 2.4 94 575 2 108 730 2.8 -40 835 3.4 100 885 2 330 870 2.4 430 760 2'],
      [0.8, '330 870 2.4 570 870 3'], [0.8, '755 545 3.4 660 665 2 680 815 1.8 570 870 3'], [0.9, '94 350 2 224 362 2.2'],
      [0.7, '200 552 1.6 285 590 1.8 400 520 1.4'], [0.7, '200 552 1.6 200 690 3.4'],
    ],
    own: [[290, 212, 4.4, ICE]],
    trails: [
      [9, 1.5, 1, 0.5, '96 196 108 180 128 171 148 172 160 185 165 200 158 215 140 222 118 215'], [10, 1, 1.1, 0.5, '122 196 128 210 138 214'],
      [8, 1.5, 1, 0.4, '96 196 75 222 64 255 60 283 75 302 80 330 94 350'],
      [9, 1.5, 1, 0.4, '95 325 108 304 122 314 150 316 168 320 188 345', ROSE], [9, 1.5, 1, 0.4, '95 325 110 343 140 348 160 358 185 372 224 362', ROSE],
      [7, 2, 0.8, 0.3, '94 350 90 365 95 390 110 412 122 435 135 445'], [5, 3, 0.6, 0.15, '225 250 240 300 236 340 224 362'],
      [10, 1, 1.1, 0.6, '258 206 268 193 285 187 303 194 313 212 312 226'], [10, 1, 1.2, 0.6, '288 232 303 233 313 222'], [5, 3, 0.6, 0.1, '232 172 260 163 290 168 318 185'],
      [7, 2.5, 0.9, 0.25, '148 158 160 145 178 128 195 115 212 108 215 92 232 78 250 68 268 74 278 86 296 89 315 97 335 90 355 90 372 102 380 118 398 125 415 140 428 158 435 172'],
      [8, 1.5, 0.8, 0.2, '232 100 238 84 254 82 262 94 254 104'], [8, 1.5, 0.8, 0.2, '288 106 304 100 314 112 306 124 294 120'], [8, 1.5, 0.8, 0.2, '338 114 350 104 364 110 360 124 348 126'], [8, 1.5, 0.8, 0.2, '190 142 198 128 212 128 216 140'], [8, 1.5, 0.8, 0.2, '382 152 394 142 410 150 406 166 394 168'],
      [8, 2.5, 1, 0.3, '435 172 455 195 475 225 488 258 500 290 508 325 520 360 530 385 525 430 515 480 490 530 470 560 445 575 420 560 410 530 412 490 425 440 430 390 425 340 420 290 415 240 405 195 395 165'],
      [7, 2, 0.8, 0.2, '425 190 445 240 440 290 455 340 445 390'], [7, 2, 0.8, 0.2, '450 230 470 280 468 330 485 380 475 430'],
      [8, 1.5, 0.9, 0.2, '470 400 490 410 495 430 480 440 465 430'], [8, 1.5, 0.9, 0.2, '440 450 460 445 470 465 455 480 440 472'], [8, 1.5, 0.9, 0.2, '450 510 468 500 484 515 476 540 456 545 446 530'], [8, 1.5, 0.9, 0.2, '500 440 512 455 505 480 490 480'],
      [7, 2, 0.9, 0.2, '196 545 215 572 245 588 285 590 330 575 370 552 400 520', ROSE], [8, 1, 0.9, 0.3, '200 552 193 585 195 625 200 660'], [10, 1, 1, 0.5, '200 670 215 676 220 690 214 704 200 710 186 704 180 690 186 676 200 670', BLUE],
      [8, 3, 1.1, 0.15, '225 612 250 604 275 612 288 628', WHITE], [8, 3, 1.1, 0.15, '270 645 300 655 335 665 350 690 340 708', WHITE], [8, 3, 1.1, 0.15, '302 664 290 690 300 722', WHITE], [8, 3, 1.1, 0.15, '262 640 242 660 226 690', WHITE], [8, 3, 1.1, 0.15, '265 720 245 755 240 790 250 820', WHITE], [8, 3, 1.1, 0.15, '262 740 285 775 310 795', WHITE], [8, 3, 1.1, 0.15, '250 800 275 836 304 858', WHITE],
      [5, 3.5, 0.8, 0.2, '135 445 115 475 104 520 94 575 90 630 98 680 108 730 60 772 -10 805 -40 835 -12 872 40 884 100 885 230 880 330 870 400 830 430 760 420 700'],
      [5, 3.5, 0.8, 0.2, '530 385 555 415 590 450 640 482 700 510 755 545 800 595 825 660 834 740 808 820 750 882 660 888 590 885 560 866 592 838 680 815 652 740 668 662 735 602'],
      [4, 3.5, 0.6, 0.15, '400 830 450 862 510 872 560 866'], [6, 5, 0.9, 0.2, '825 660 870 640 903 595 914 545 905 505'], [5, 7, 0.8, 0, '880 630 922 580 926 520'], [7, 1, 0.7, 0.3, '-14 826 -6 842 -10 860'], [7, 1, 0.7, 0.3, '10 822 20 840 14 862'], [7, 1, 0.7, 0.3, '584 846 592 860 588 876'], [7, 1, 0.7, 0.3, '608 840 618 858 612 878'],
    ] },

  { id: 'max', name: 'Max', mid: [330, 425], size: 0.0375, say: [330, 850],
    joins: [
      [1, '128 545 3.4 50 450 2.6 70 340 2 150 245 2.6 185 165 2 262 118 3.2 350 110 2.4 436 150 2.2 525 222 2.8 592 325 2.2 610 440 3 560 492 3.4'],
      [0.8, '128 545 3.4 230 585 1.8 345 595 2.2 445 580 1.8 560 492 3.4'], [0.8, '350 110 2.4 410 76 2.8 505 130 2 525 222 2.8'],
      [0.8, '128 545 3.4 148 725 2.4 195 762 2.4 298 670 1.8 355 697 2 405 718 1.6 462 762 2.6 520 690 1.8 560 492 3.4'],
    ],
    own: [[224, 400, 4.4, ICE], [404, 378, 4.8, ICE], [312, 470, 2.4, WHITE], [258, 602, 2.6, WARM]],
    trails: [
      [7, 2.5, 0.8, 0.15, '262 215 240 170 222 135'], [7, 2.5, 0.8, 0.15, '280 210 268 160 262 118'], [7, 2.5, 0.8, 0.15, '298 205 300 165 306 128'], [7, 2.5, 0.8, 0.15, '318 205 332 160 350 110'], [7, 2.5, 0.8, 0.15, '335 210 365 165 392 125'], [7, 2.5, 0.8, 0.15, '350 220 395 180 436 150'], [7, 2.5, 0.8, 0.15, '245 225 210 185 185 165'], [7, 2.5, 0.8, 0.15, '232 240 190 210 150 195'], [7, 2.5, 0.8, 0.15, '365 235 425 205 480 190'],
      [9, 3, 1.1, 0.15, '290 345 286 300 276 260 262 225', WHITE], [9, 3, 1.1, 0.15, '290 345 296 300 306 262 322 228', WHITE], [9, 4, 1.1, 0, '290 345 290 290 290 235', WHITE],
      [7, 2.5, 0.9, 0.2, '282 330 250 315 205 320 165 350 130 395'], [6, 2.5, 0.8, 0.15, '280 300 235 285 180 300 135 345 110 400'], [6, 2.5, 0.8, 0.15, '272 270 215 250 160 265 118 310'], [7, 2.5, 0.9, 0.2, '300 330 345 318 400 322 460 345 510 390 540 440'], [6, 2.5, 0.8, 0.15, '302 300 360 285 430 295 495 335 545 395'], [6, 2.5, 0.8, 0.15, '310 270 380 245 450 255 520 300 565 360'],
      [7, 2.5, 0.9, 0.25, '150 245 105 285 70 340 52 400 50 450 66 495 98 525 128 545'], [6, 2.5, 0.8, 0.15, '140 290 100 340 80 400 78 460 95 505'], [6, 2.5, 0.8, 0.15, '150 320 118 365 100 420 102 470 118 520'],
      [7, 2.5, 0.9, 0.25, '480 190 525 222 565 270 592 325 606 390 610 440 592 474 560 492'], [6, 2.5, 0.8, 0.15, '520 250 560 300 582 360 588 420 575 465'], [6, 2.5, 0.8, 0.15, '505 290 540 340 560 400 565 450 556 485'],
      [7, 2.5, 0.8, 0.15, '270 505 240 520 205 540 180 570'], [7, 2.5, 0.8, 0.15, '262 480 225 485 185 500 150 530'], [7, 2.5, 0.8, 0.15, '285 525 255 550 230 580'], [7, 2.5, 0.8, 0.15, '350 505 385 525 420 555 445 580'], [7, 2.5, 0.8, 0.15, '358 485 400 495 455 515 500 550'], [7, 2.5, 0.8, 0.15, '340 525 365 550 385 585'], [6, 2.5, 0.8, 0.15, '300 578 320 592 345 595 368 582'], [6, 2.5, 0.8, 0.15, '540 440 530 490 500 530 470 560'],
      [8, 2, 0.8, 0.15, '300 450 285 430 268 418'], [8, 2, 0.8, 0.15, '310 448 305 425 298 405'], [8, 2, 0.8, 0.15, '325 448 330 425 338 405'], [8, 2, 0.8, 0.15, '338 452 352 432 370 420'],
      [12, 1, 1.2, 0.7, '193 408 198 386 214 376 232 382 243 400 242 422 230 438 212 438 198 428 193 408'], [12, 1, 1.2, 0.7, '372 388 378 364 396 350 420 351 440 368 446 392 436 414 414 424 392 416 376 404 372 388'],
      [11, 1.2, 1.1, 0.6, '276 480 282 464 300 456 325 455 344 462 350 480 340 500 328 516 312 521 298 514 282 498 276 480'],
      [10, 1.2, 1, 0.5, '284 560 296 548 308 541 322 543 336 537 350 541 362 540 374 553'], [11, 1.5, 1.2, 0.5, '306 545 312 556 326 564 342 563 356 555 362 543', ROSE],
      [6, 3, 0.8, 0.2, '345 108 375 85 410 76 445 78 480 98 505 130 528 170 540 200'], [6, 3, 0.7, 0.1, '400 112 430 102 460 112 485 142'],
      [6, 3, 0.8, 0.2, '142 555 150 600 158 645 152 690 148 725 162 752 195 762 230 757 262 740 285 705 298 670'], [6, 3, 0.8, 0.2, '565 500 566 560 555 610 535 650 520 690 500 715 485 745 462 762 428 745 405 718 392 688 384 655'],
      [6, 3, 0.8, 0.1, '240 620 270 640 300 655'], [6, 3, 0.8, 0.1, '310 620 335 660 355 697 365 660 380 630'], [7, 1, 0.7, 0.3, '180 735 186 748 184 760'], [7, 1, 0.7, 0.3, '210 736 217 748 215 759'], [7, 1, 0.7, 0.3, '440 733 447 747 446 758'], [7, 1, 0.7, 0.3, '466 736 471 748 470 760'], [11, 1.5, 1, 0.3, '230 605 242 600 258 602 274 604 286 600', WARM],
    ] },

  { id: 'grandad', name: 'Grandad', mid: [334, 305], size: 0.062, say: [334, 580],
    joins: [
      [1, '221 222 2.2 224 165 2 262 118 2.8 325 85 3.6 385 104 2.4 428 158 2.6 434 212 2.2 427 268 2 410 322 2.2 372 362 1.6 345 368 3 284 352 2 249 292 2.2 234 296 1.6 211 240 2 221 222 2.2'],
      [1, '306 292 2.8 330 304 1.8 362 300 1.8 390 286 2.8'],
      [0.8, '249 292 2.2 239 374 2 241 410 2.4 330 440 2 430 428 1.4 468 432 2.8 454 396 1.4 410 322 2.2'],
      [0.9, '241 410 2.4 140 430 2.8 70 512 3.6'], [0.9, '468 432 2.8 570 444 2.8 642 555 3.4'],
    ],
    own: [[304, 215, 2.6, BLUE], [388, 211, 2.6, BLUE], [542, 538, 1.8, WHITE]],
    trails: [
      [9, 1.8, 0.9, 0.15, '220 222 218 195 224 165 238 140 262 118 292 98 325 85 355 89 385 104 410 128 428 158 435 190 434 212'], [6, 1.5, 0.7, 0.1, '250 225 246 200 247 175 256 150 272 130 295 114 325 104 355 104 380 114 400 134 414 158 422 185 426 210'],
      ...['232 208 229 184', '234 186 238 164', '244 164 252 142', '258 146 268 126', '276 130 288 110', '298 114 308 94', '320 106 326 86', '342 104 350 88', '364 108 376 98', '384 120 396 112', '402 138 414 130', '414 160 427 154', '424 184 434 180'].map(t => [10, 1.6, 0.8, 0.12, t]),
      [8, 1.2, 0.8, 0.2, '249 292 254 315 264 335 284 352 312 364 345 368 372 362 393 345 410 322 421 298 427 270 428 245'], [8, 1.2, 0.8, 0.2, '221 222 212 230 211 245 217 260 226 278 234 296 243 298 249 290'], [8, 1, 0.6, 0.15, '224 236 222 250 230 268 236 282'], [8, 1.2, 0.8, 0.2, '434 208 438 220 436 238 430 256 427 268'],
      [12, 1.8, 0.9, 0.1, '272 205 288 198 306 195 322 197 334 203'], [12, 1.8, 0.9, 0.1, '360 196 374 190 390 186 404 186 414 192'],
      [13, 0.7, 1, 0.5, '272 226 284 219 297 211 310 209 320 213 330 221'], [13, 0.7, 1, 0.5, '368 215 376 208 388 204 400 207 408 213 418 222'], [10, 0.8, 0.7, 0.2, '284 221 298 222 312 221 326 221'], [10, 0.8, 0.7, 0.2, '372 217 384 217 398 216 407 214'], [9, 0.8, 0.6, 0.2, '283 229 296 233 312 231 326 226'], [9, 0.8, 0.6, 0.2, '372 223 384 228 398 228 410 224'],
      [8, 0.8, 0.6, 0.15, '268 220 258 215 251 212'], [8, 0.8, 0.6, 0.15, '270 229 259 231 252 236'], [8, 0.8, 0.6, 0.15, '420 216 425 214'], [8, 0.8, 0.6, 0.15, '418 226 424 232'],
      [8, 1, 0.6, 0.12, '342 205 340 222 334 235'], [8, 1, 0.6, 0.12, '358 208 366 226 373 238'], [11, 0.9, 0.9, 0.35, '334 235 325 240 322 249 327 257 337 257 346 260 356 257 364 261 372 259 379 252 378 244 372 237'],
      [8, 1.2, 0.8, 0.2, '320 256 308 266 298 276 293 288 296 304 302 322 310 336'], [8, 1.2, 0.8, 0.2, '382 256 394 266 403 278 407 292 403 308 396 322'], [6, 1.4, 0.5, 0.1, '276 262 270 280 272 300 282 320 298 342'],
      [14, 0.8, 1.2, 0.5, '306 292 318 287 332 286 348 284 362 283 376 284 390 286'], [14, 0.8, 1.2, 0.5, '306 292 316 300 330 304 346 302 362 300 378 297 390 286'], [22, 2.4, 1.2, 0, '314 293 332 294 350 293 368 291 380 290', WHITE], [8, 1, 0.6, 0.15, '318 309 335 314 356 313 376 306'], [8, 1.2, 0.6, 0.15, '330 346 340 353 354 355 368 351 376 344'],
      [7, 1.4, 0.8, 0.2, '256 358 246 361 239 374 238 392 241 410 250 414 254 396 266 380 282 369 300 366 318 371 334 384 350 400'], [7, 1.4, 0.8, 0.2, '406 362 424 368 440 378 454 396 464 414 468 432 452 424 432 418 418 410'], [6, 1.4, 0.6, 0.1, '430 378 420 392 406 402 392 408'], [6, 1.4, 0.6, 0.1, '410 322 406 345 404 365 402 395'],
      [7, 1.6, 0.8, 0.15, '250 414 275 416 300 420 330 424 360 422 395 412 418 410'], [7, 1.6, 0.8, 0.15, '258 424 290 432 330 440 375 442 410 440 432 428'], [7, 1.2, 0.6, 0.15, '413 442 424 458 434 438'],
      [6, 2.2, 0.8, 0.2, '240 408 205 411 172 418 140 430 112 450 88 480 70 512 58 548'], [6, 2.2, 0.8, 0.2, '468 432 500 426 535 426 570 444 600 474 625 515 642 555'], [4, 2.5, 0.5, 0.06, '262 430 272 470 280 510 278 552'], [4, 2.5, 0.5, 0.06, '446 442 480 480 510 520 528 560'], [9, 1.4, 0.8, 0.1, '528 540 542 534 556 543'],
    ] },
];
// three clear bits of sky at each house, and who's in which. Tewkes Road: over the back garden (from the decking); over the road (from the front step); to the side, over next door. Sandy Bay: over Wave Road (from the front step and the decking); over the back garden; off the side decking
const PLACES = { tewkes: { who: ['grandad', 'archie', 'max'], spots: [[0.13, 0.67, -0.73], [0.06, 0.67, 0.74], [0.67, 0.74, 0]] }, sandybay: { who: ['grandad', 'archie', 'max'], spots: [[0.13, 0.67, 0.73], [-0.19, 0.67, -0.72], [0.68, 0.71, 0.16]] } };
// the names, in a hand of our own: strokes on a square one high, and how wide each letter is ('/' lifts the pen)
const PEN = { A: [0.86, '0 0 0.40 1 0.80 0 / 0.13 0.33 0.67 0.33'], G: [0.98, '0.84 0.80 0.62 0.98 0.36 0.97 0.12 0.78 0.02 0.50 0.12 0.21 0.36 0.02 0.64 0.03 0.84 0.20 0.86 0.46 0.54 0.46'], M: [1.04, '0 0 0.10 1 0.49 0.20 0.88 1 0.98 0'],
  a: [0.66, '0.52 0.62 0.52 0 / 0.52 0.44 0.40 0.60 0.22 0.62 0.06 0.50 0.00 0.31 0.06 0.12 0.22 0.00 0.40 0.03 0.52 0.18'], c: [0.58, '0.49 0.51 0.38 0.61 0.22 0.61 0.06 0.49 0.00 0.31 0.06 0.12 0.22 0.01 0.38 0.01 0.49 0.11'], d: [0.68, '0.54 1.04 0.54 0 / 0.54 0.44 0.42 0.60 0.23 0.62 0.06 0.50 0.00 0.31 0.06 0.12 0.23 0.00 0.42 0.03 0.54 0.18'],
  e: [0.64, '0.03 0.34 0.53 0.34 0.49 0.52 0.36 0.62 0.20 0.61 0.06 0.49 0.00 0.31 0.06 0.12 0.22 0.01 0.38 0.01 0.50 0.11'], h: [0.62, '0 1.04 0 0 / 0 0.40 0.10 0.56 0.26 0.62 0.42 0.56 0.47 0.40 0.47 0'], i: [0.18, '0 0.62 0 0 / 0 0.86 0 0.88'], n: [0.62, '0 0.62 0 0 / 0 0.40 0.10 0.56 0.26 0.62 0.42 0.56 0.47 0.40 0.47 0'], r: [0.42, '0 0.62 0 0 / 0 0.36 0.10 0.54 0.22 0.62 0.34 0.61'], x: [0.60, '0 0.62 0.46 0 / 0.46 0.62 0 0'] };

const VERT = `attribute vec3 side, c; attribute vec4 a; uniform float uT, uPx; uniform vec4 uF[4]; varying vec2 vUv; varying vec3 vC; varying float vKind;
  void main() { int f = int(a.w + 0.5); vec4 F = uF[f]; vKind = a.x; vUv = uv; float s = a.y, k = 1.0, lit = F.z;
    if (a.x < 0.5) { k = F.y * (1.0 + 0.9 * lit); }
    else if (a.x < 1.5) { s = max(s, uPx * 4.5); float on = smoothstep(a.z * 0.7, a.z * 0.7 + 0.3, F.x); k = on * (1.0 + 0.35 * lit) * (0.90 + 0.10 * sin(uT * (0.9 + 1.7 * fract(a.z * 37.0)) + a.z * 60.0)); }
    else if (a.x < 2.5) { s = max(a.y, uPx * 1.35); float q = a.y / s; k = q * smoothstep(a.z * 0.7, a.z * 0.7 + 0.3, F.x) * (1.0 + 0.6 * lit) * (0.78 + 0.22 * sin(uT * (1.3 + 2.4 * fract(a.z * 91.0)) + a.z * 230.0)); }
    else if (a.x < 3.5) { s = max(a.y, uPx * 2.6); k = (0.35 + 0.65 * a.y / s) * smoothstep(0.0, 0.07, F.y * 1.07 - a.z) * (0.62 + 0.75 * lit); }
    else { s = max(a.y, uPx * 1.5); k = F.w; }
    vC = c * k; if (k < 0.003) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    vec4 g = projectionMatrix * vec4(mat3(modelViewMatrix) * normalize(position + side * s), 1.0); gl_Position = vec4(g.xy, g.w * 0.99999, g.w); }`;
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

function shape(where, field) {
  const pos = [], side = [], uv = [], a = [], col = [], I = []; let n = 0, seed = 4177; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646, V = THREE.Vector3;
  const v = (d, s, u, w, k, size, t, f, c) => { pos.push(d.x, d.y, d.z); side.push(s.x, s.y, s.z); uv.push(u, w); a.push(k, size, t, f); col.push(...c); return n++; }, quad = (i) => I.push(i, i + 1, i + 2, i, i + 2, i + 3);
  const dot = (d, r, u, k, size, t, f, c) => { const i = n; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) v(d, new V().addScaledVector(r, x).addScaledVector(u, y), x, y, k, size, t, f, c); quad(i); };
  WHO.forEach((W, f) => { const d0 = where[f], r0 = new V(-d0.z, 0, d0.x).normalize(), u0 = new V().crossVectors(r0, d0), k = W.size * D, xy = (x, y) => [(x - W.mid[0]) * k, (W.mid[1] - y) * k], on = (p) => new V().copy(d0).addScaledVector(r0, p[0]).addScaledVector(u0, p[1]).normalize(), tint = (c, b) => c.map(q => q * b);
    // a ribbon of light along some points (in the flat); ends: how far in from each end it fades up
    const ribbon = (P, kind, w, t0, t1, c, ends) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const all = L[L.length - 1], unit = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; }; let was = null; P.forEach((p, i) => { const q = P[Math.max(0, i - 1)], r = P[Math.min(P.length - 1, i + 1)], n0 = i ? unit(q, p) : unit(p, r), n1 = i < P.length - 1 ? unit(p, r) : n0; let nx = n0[0] + n1[0], ny = n0[1] + n1[1]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const m = Math.min(1.6, 1 / Math.max(0.3, nx * n0[0] + ny * n0[1])), S = new V().addScaledVector(r0, nx * m).addScaledVector(u0, ny * m), M = S.clone().negate(), d = on(p), e = ends ? Math.min(1, ends[0] ? L[i] / ends[0] : 1, ends[1] ? (all - L[i]) / ends[1] : 1) : 1, t = t0 + (t1 - t0) * L[i] / (all || 1);
      const j = v(d, S, e, 1, kind, w, t, f, c); v(d, M, e, -1, kind, w, t, f, c); if (was !== null) I.push(was, was + 1, j, j, was + 1, j + 1); was = j; }); };
    // a smooth line through some dots, in little steps
    const bend = (q) => { const P = [], out = []; for (let i = 0; i < q.length; i += 2) P.push([q[i], q[i + 1]]); const Z = P.length, loop = Z > 3 && P[0][0] === P[Z - 1][0] && P[0][1] === P[Z - 1][1], at = (i) => loop ? P[(i + Z - 1) % (Z - 1)] : P[clamp(i, 0, Z - 1)], G = 6; out.push(xy(...P[0])); for (let i = 0; i < Z - 1; i++) { const p0 = at(i - 1), p1 = P[i], p2 = P[i + 1], p3 = at(i + 2); for (let g = 1; g <= G; g++) { const t = g / G, t2 = t * t, t3 = t2 * t, h = (e) => (2 * t3 - 3 * t2 + 1) * p1[e] + (t3 - 2 * t2 + t) * (p2[e] - p0[e]) * 0.5 + (3 * t2 - 2 * t3) * p2[e] + (t3 - t2) * (p3[e] - p1[e]) * 0.5; out.push(xy(h(0), h(1))); } } return out; };
    const long = (P) => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; }, bell = () => (rnd() + rnd() + rnd() - 1.5) * 1.15;
    // (what they all add up to: a soft glow, brighter where there's more of them)
    const N = 48, half = 21 * D, sum = new Float32Array((N + 1) * (N + 1)), glow = (p, b) => { const i = Math.round((p[0] / half + 1) / 2 * N), j = Math.round((p[1] / half + 1) / 2 * N); if (i >= 0 && j >= 0 && i <= N && j <= N) sum[j * (N + 1) + i] += b; };
    // the finer things about him
    const speck = (p, b, c) => { const m = rnd() ** 2.6; glow(p, b); dot(on(p), r0, u0, 2, (0.05 + 0.055 * m) * D, 0.35 + 0.65 * rnd(), f, tint(c, b * (0.15 + 0.85 * m))); };
    W.trails.forEach(([many, stray, b, line, text, c], li) => { const P = bend(nums(text)), len = long(P), n = Math.round(many * len / D); let i = 1, gone = 0; if (line) ribbon(P, 3, 0.075 * D, 0.25 + 0.7 * li / W.trails.length, 0.28 + 0.7 * li / W.trails.length, tint(c || [0.42, 0.62, 1.0], 0.17 * line), [len * 0.3, len * 0.3]);
      for (let q = 0; q < n; q++) { const w = (q + rnd()) / n * len; let d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); while (w > gone + d && i < P.length - 1) { gone += d; i++; d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); } const t = clamp((w - gone) / (d || 1), 0, 1), s = stray * k, end = 0.55 + 0.45 * Math.min(1, Math.min(w, len - w) / (len * 0.2)); speck([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t + bell() * s, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t + bell() * s], b * end, c || (rnd() < 0.18 ? WARM : rnd() < 0.6 ? ICE : WHITE)); } });
    // the constellation: its stars, and the lines between them
    const stars = new Map(), put = (x, y, s, c) => { const id = x + ' ' + y, o = stars.get(id); if (!o || o.s < s) stars.set(id, { x, y, s, c }); }, gap = (x, y) => (0.26 + 0.16 * stars.get(x + ' ' + y).s) * D;
    W.joins.forEach(([b, text]) => { const q = nums(text); for (let i = 0; i < q.length; i += 3) put(q[i], q[i + 1], q[i + 2], null); }); for (const [x, y, s, c] of W.own) put(x, y, s, c); const all = W.joins.reduce((s, [b, text]) => s + nums(text).length / 3 - 1, 0); let nth = 0;
    for (const [b, text] of W.joins) { const q = nums(text); for (let i = 3; i < q.length; i += 3) { const p0 = xy(q[i - 3], q[i - 2]), p1 = xy(q[i], q[i + 1]), P = [0, 1, 2, 3, 4, 5, 6].map(g => [p0[0] + (p1[0] - p0[0]) * g / 6, p0[1] + (p1[1] - p0[1]) * g / 6]), len = long(P); ribbon(P, 3, 0.10 * D, nth / all * 0.93, (nth + 1) / all * 0.93, tint([0.42, 0.62, 1.0], 0.34 * b), [Math.min(len * 0.45, gap(q[i - 3], q[i - 2])), Math.min(len * 0.45, gap(q[i], q[i + 1]))]); nth++; } }
    for (const o of stars.values()) { const c = o.c || (rnd() < 0.22 ? WARM : rnd() < 0.5 ? ICE : WHITE), p = xy(o.x, o.y); glow(p, o.s * 1.2); dot(on(p), r0, u0, 1, (0.34 + 0.24 * o.s) * D, 0.05 + 0.55 * clamp(1 - o.s / 5, 0, 1) + 0.2 * rnd(), f, tint(c, 0.38 + 0.19 * o.s)); }
    { const M = N + 1; let A = sum; for (let go = 0; go < 3; go++) for (const [di, dj] of [[1, 0], [0, 1]]) { const B = new Float32Array(M * M); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { let s = 0; for (let e = -2; e <= 2; e++) { const x = i + di * e, y = j + dj * e; if (x >= 0 && y >= 0 && x < M && y < M) s += A[y * M + x]; } B[j * M + i] = s / 5; } A = B; }
      const s0 = n, none = new V(); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const g = A[j * M + i], b = g / (g + 1.6), h = rnd() * 0; v(on([(i / N * 2 - 1) * half, (j / N * 2 - 1) * half]), none, 0, 0, 0, 0, 0, f, [0.0070 * b * (0.5 + b), 0.0110 * b, 0.0290 * b]); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = s0 + j * M + i; if (A[j * M + i] + A[j * M + i + 1] + A[(j + 1) * M + i] + A[(j + 1) * M + i + 1] > 0.004) I.push(q, q + 1, q + M + 1, q, q + M + 1, q + M); } }
    // the name
    { const H = 1.05 * D, sp = 0.34; let w = -sp; for (const ch of W.name) w += PEN[ch][0] + sp; const [cx, cy] = xy(...W.say); let x = cx - w * H / 2; for (const ch of W.name) { const [cw, pen] = PEN[ch]; for (const part of pen.split('/')) { const q = nums(part), P = []; for (let i = 0; i < q.length; i += 2) P.push([x + q[i] * H, cy + (q[i + 1] - 0.5) * H]); ribbon(P, 4, 0.052 * D, 0, 0, [0.50, 0.66, 0.92], null); } x += (cw + sp) * H; } } });
  // ordinary stars, everywhere else (fewer where the three of them are, so they've room)
  for (let i = 0; i < field; i++) { const y = -0.02 + 1.02 * rnd(), q = rnd() * 6.283, r = Math.sqrt(Math.max(0, 1 - y * y)), d = new V(Math.sin(q) * r, y, Math.cos(q) * r), skip = rnd(); if (skip < 0.72 && where.some(t => t.dot(d) > Math.cos(18 * D))) continue; const R = new V(-d.z, 0, d.x).normalize(), U = new V().crossVectors(R, d), m = rnd(), c = rnd() < 0.22 ? WARM : rnd() < 0.5 ? ICE : WHITE, low = ss(-0.02, 0.22, y); if (m > 0.985) dot(d, R, U, 1, (0.45 + 0.4 * rnd()) * D, 0.1 + 0.3 * rnd(), 3, c.map(k => k * 0.62 * low)); else dot(d, R, U, 2, (0.05 + 0.06 * m ** 5) * D, 0.2 + 0.8 * (1 - m) * (0.6 + 0.4 * rnd()), 3, c.map(k => k * (0.10 + 0.75 * m ** 4) * low)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('side', new THREE.Float32BufferAttribute(side, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('a', new THREE.Float32BufferAttribute(a, 4)); g.setAttribute('c', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(I); return g;
}

const _s = new THREE.Vector2();
export class Stars {
  constructor(scene, { place = 'tewkes', spots = null, field = 0 } = {}) {
    const P = PLACES[place] || PLACES.tewkes, S = (spots || P.spots).map(q => (q.isVector3 ? q.clone() : new THREE.Vector3(...q)).normalize()); this.night = this.clouds = 0; this.who = WHO.map((w) => ({ id: w.id, name: w.name, dir: S[P.who.indexOf(w.id)], stare: 0, lit: 0 }));
    const u = this.u = { uT: { value: 0 }, uPx: { value: 0.0008 }, uF: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) } };
    const m = this.mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, premultipliedAlpha: true, toneMapped: false, fog: false });
    const o = this.mesh = new THREE.Mesh(shape(this.who.map(w => w.dir), field), m); o.name = 'the family in the stars'; o.renderOrder = -95; o.frustumCulled = false; o.raycast = () => {}; o.userData.live = true; o.visible = false; o.castShadow = o.receiveShadow = false;
    // (how big a dot of the picture is up there, so the finest of them never flicker)
    o.onBeforeRender = (r, s, cam) => { const t = r.getRenderTarget(), h = t ? t.height : r.getDrawingBufferSize(_s).y; u.uPx.value = 2 / (Math.abs(cam.projectionMatrix.elements[5]) * Math.max(1, h)); }; scene.add(o);
  }
  set(night, clouds = 0) { this.night = clamp(night, 0, 1); this.clouds = clamp(clouds, 0, 1); }
  update(dt, camera) {
    const N = this.night, o = this.mesh; if (N < 0.35) { if (o.visible) { o.visible = false; for (const w of this.who) w.stare = w.lit = 0; } return; } o.visible = true; this.u.uT.value = (this.u.uT.value + dt) % 7200;
    const e = camera.matrixWorld.elements, l = Math.hypot(e[8], e[9], e[10]) || 1, F = this.u.uF.value, dim = 1 - 0.75 * this.clouds;
    for (let i = 0; i < this.who.length; i++) { const w = this.who[i], near = -(e[8] * w.dir.x + e[9] * w.dir.y + e[10] * w.dir.z) / l > 0.956, up = ss(0.62 + i * 0.07, 0.86 + i * 0.07, N); w.stare = near && up > 0.6 ? Math.min(3, w.stare + dt) : Math.max(0, w.stare - dt * 2); const want = w.stare > 1.6 ? 1 : 0; w.lit += (want - w.lit) * (1 - Math.exp(-dt * (want ? 1.5 : 0.7))); F[i].set(ss(0.42 + i * 0.05, 0.82 + i * 0.05, N) * dim, up * dim, w.lit, ss(0.25, 1, w.lit) * up * dim); }
    F[3].set(ss(0.38, 0.95, N) * dim, 0, 0, 0);
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mat.dispose(); }
}
