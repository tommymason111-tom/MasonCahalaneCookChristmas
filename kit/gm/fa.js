await sim(0.2); console.log(await ev(() => XM.cast.map(c => c.id + ':' + (c.rag.footAxes ? Object.keys(c.rag.footAxes).join('+') : 'none') + ' dress ' + c.dress).join(' ')));
