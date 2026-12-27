export function straight(job) { let r; do r = job.next(); while (!r.done); return r.value; }
