exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
reps('js/xmas/main.js',[
("(t > 12000 && heard() > 12000)","(t > 12000 && line.heard() > 12000)"),
("Once there's a house to go into it's twenty\n// seconds at the most (not counting any with the headset off): then in you go, whoever's still on their way comes in after you, and what wasn't got ready is done as it's first seen",
 "Once there's a house to go into it's twenty\n// seconds if the bulbs have stopped coming on, forty if they haven't (not counting any with the headset off): then in you go, whoever's still on their way comes in after you, and what wasn't got ready is done as it's first seen"),
("let t = 0, end, r = null, what = 'people';","let t = 0, k = 0, at = 0, end, r = null, what = 'people';"),
("if (!APP.away && !document.hidden) t += 250; if (t >= 20000) go(false); }, 250);","if (!APP.away && !document.hidden) t += 250; const n = APP.wait ? APP.wait.k : 0; if (n > k + 0.001) { k = n; at = t; } if (t >= 40000 || (t >= 20000 && t - at >= 5000)) go(false); }, 250);"),
("clearInterval(end); if (ok) return;\n","clearInterval(end); try { sessionStorage.removeItem('xm_rebuilt'); } catch (e) {} if (ok) return;\n"),
])
