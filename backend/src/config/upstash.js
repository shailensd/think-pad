import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

import dotenv from 'dotenv';
dotenv.config();

// retry:false stops the client from backing off for ~4s when Upstash is unreachable or the keys are wrong
const redis = Redis.fromEnv({ retry: false });

const make = (limit, prefix, window = "60 s") => new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(limit, window),
    prefix,
    timeout: 1000, // if Upstash takes longer than 1s, allow the request instead of stalling it
    ephemeralCache: new Map(), // remembers blocked clients in memory so repeat offenders skip the network call
});

// Signed-in API traffic: 120 requests per minute per user.
export const userLimit = make(120, "tp:user");
// Login/register: 10 requests per minute per IP.
export const authIpLimit = make(10, "tp:auth-ip");
// Wrong passwords: 5 failures per 15 minutes per email (successful logins don't count).
export const loginFailLimit = make(5, "tp:login-fail", "15 m");
