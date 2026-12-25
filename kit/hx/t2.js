log(JSON.stringify(await ev(() => XM.room.__nhClean)));
await sim(1);
for (const id of (process.env.DZ || 'karen,joan,paul,charli,sophie,jimmy,lisa,michael,teddy,tommy').split(',')) await solve(id);
log('dzDone', await ev(() => XM.mode.dzDone + '/' + XM.mode.dzCount + ' log ' + XM.mode.dzLog.join(',')));
