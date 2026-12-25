export const quiet = (c) => { if (c.sp > 0) c.log.push('   (cut off)'); c.sp = 0; }, more = () => {}, speaking = (c) => c.sp > 0, clipped = () => true;
