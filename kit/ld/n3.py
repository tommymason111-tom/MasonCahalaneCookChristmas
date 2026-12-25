import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/sharper.js', [
("//   mb: how much at a time\nexport async function inStrips(renderer, t, pace, mb = 2) {", "//   mb: how much at a time;  least: how many dots make it a big one\nexport async function inStrips(renderer, t, pace, mb = 2, least = 786432) {"),
("c.width * c.height < Math.min(786432, piece(1e9) / 4) || c.width > 4096", "c.width * c.height < Math.min(least, piece(1e9) / 4) || c.width > 4096"),
])
rep('js/xmas/main.js', [("inStrips(renderer, t, rest, 0.3))", "inStrips(renderer, t, rest, 0.3, 80000))")])
