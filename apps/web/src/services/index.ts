import type { Api } from "./api/types";
import { mockApi } from "./mock";
import { createHttpApi } from "./http";

/**
 * The one place that decides where data comes from. Pages import `api` and never
 * know whether it is the seed data or the NestJS backend.
 */
function createApi(): Api {
  if (process.env.NEXT_PUBLIC_API_MODE === "http" && process.env.NEXT_PUBLIC_API_URL) {
    return createHttpApi({ baseUrl: process.env.NEXT_PUBLIC_API_URL });
  }
  return mockApi;
}

export const api: Api = createApi();
export type * from "./api/types";
