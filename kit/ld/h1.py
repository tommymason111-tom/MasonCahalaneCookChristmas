import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/xmas/main.js', [
("if (eve) await slowly(eve.more);\n", "if (eve) try { await slowly(eve.more); } catch (e) { console.warn('the evening', e); eve = room.evening = null; }\n"),
("game.afterWarm = null; await step(); startDetails();", "game.afterWarm = null; await nextFrame(); startDetails();"),
])
