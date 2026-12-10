import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

import dotenv from 'dotenv';
dotenv.config();

// retry:false stops the client from backing off for ~4s when Upstash is unreachable or the keys are wrong
const redis = Redis.fromEnv({ retry: false });

const make = (limit, prefix) => new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(limit, "60 s"),
    prefix,
    timeout: 1000, // if Upstash takes longer than 1s, allow the request instead of stalling it
    ephemeralCache: new Map(), // remembers blocked clients in memory so repeat offenders skip the network call
});

// Signed-in API traffic: 120 requests per minute per user.
export const userLimit = make(120, "tp:user");
// Login/register: 10 attempts per minute per IP, and 8 per minute per email, to slow password guessing.
export const authIpLimit = make(10, "tp:auth-ip");
export const authEmailLimit = make(8, "tp:auth-email");
