// WHO CAN COME APART, and nobody else can. The MADE-UP people only, every one of them by name (npc_people.js, walkers_people.js, club_folk.js, folk/, round/people.js): with Gore on (Change, then Gore) a hero's own attacks do to them what they do
// to the army. Anybody who isn't written down here is a NO: somebody new has to be put on the list before anything of theirs comes off.
// NEVER, whatever the switch says and whatever's on the list: the family (they're real people), Teddy, and any animal.
//   cuttable(c)   asked by folkhit.js, the only place that starts it, and again by whatever does the cutting (folk_bits.js), so nothing gets round it
import { FAMILY } from '../family.js';
const NEVER = new Set(['tommy', 'charli', 'karen', 'paul', 'lisa', 'michael', 'sophie', 'jimmy', 'joan', 'robert', 'tasha', 'teddy', 'max', 'archie', ...Object.keys(FAMILY)]);
const all = (pre, s) => s.split(' ').map(n => pre + n);
const LIST = new Set([
  ...all('', 'hettie ivy len harold queenie cyril marge olive clive norman pearl reg winnie'), ...all('', 'barry dot wilf maureen geoff pam des'), ...all('', 'bev trev cedric lynn nige walt'),
  ...all('cb_', 'vince sheila roy stan doreen lou monty beryl gordon eileen percy nora alf mavis derek bert gwen trish sid brenda lionel elsie winston val frank peggy maeve hugh glenda ken babs terry joyce jan sue tony bridie fay gus rosa'),
  ...all('o_', 'agnes vic lorna ron nell doug dilys jack enid wally nancy freda arthur gladys jean bernard vera eric dennis irene fred maud rupert hilda horace connie albert edna rita betty cliff sylvie ernie flo kev margot'),
  ...all('r_', 'mabel humphrey muriel blanche constance olwen phyllis colin janet raymond lorraine barbara leslie craig nikki dev shelley martin')]);
export const cuttable = (c) => !!c && c.neighbour === true && !!c.P && typeof c.P.id === 'string' && c.id === c.P.id && LIST.has(c.id) && !NEVER.has(c.id) && !FAMILY[c.id];
export { LIST, NEVER };
