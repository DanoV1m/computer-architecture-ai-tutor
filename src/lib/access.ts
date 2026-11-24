import { createHash, timingSafeEqual } from "node:crypto";

export function authorizeTutor(header: string|null, username: string|undefined, password: string|undefined, production: boolean): number {
  if (!username && !password) return production ? 503 : 200;
  if (!username || !password || password.length<16 || username.includes(":")) return 503;
  if (!header?.startsWith("Basic ")) return 401;
  const expected = "Basic "+Buffer.from(username+":"+password).toString("base64");
  const hash=(value:string)=>createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(header),hash(expected)) ? 200 : 401;
}
