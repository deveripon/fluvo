import "server-only";
import { cookies } from "next/headers";
import { parseSession, SESSION_COOKIE } from "@/lib/session";
import { registerSessionReader } from "./session-registry";

registerSessionReader(async () => parseSession((await cookies()).get(SESSION_COOKIE)?.value));
