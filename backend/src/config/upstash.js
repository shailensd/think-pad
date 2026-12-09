import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

import dotenv from 'dotenv';
dotenv.config();

// 100 requests per 60 seconds per client
const rateLimit = new Ratelimit({
    // retry:false stops the client from backing off for ~4s when Upstash is unreachable or the keys are wrong
    redis: Redis.fromEnv({ retry: false }),
    limiter: Ratelimit.slidingWindow(100, "60 s"),
    timeout: 1000, // if Upstash takes longer than 1s, allow the request instead of stalling it
    ephemeralCache: new Map(), // remembers blocked clients in memory so repeat offenders skip the network call
});

export default rateLimit;