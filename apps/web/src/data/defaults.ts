import type { PrivacySettings } from "@plusmcq/contracts";

/** New accounts are private by default (PRV-02): no public profile or school, no friend requests from strangers. */
export const CHILD_SAFE: PrivacySettings = { publicProfile: false, showOnLeaderboards: true, showSchool: false, friendRequests: "nobody" };
