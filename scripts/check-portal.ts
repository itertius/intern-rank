import { fetchOpenings } from "../lib/portal";
fetchOpenings().then((o) => console.log("openings:", o.length, "first:", o[0]?.title)).catch((e) => { console.error(e); process.exit(1); });
