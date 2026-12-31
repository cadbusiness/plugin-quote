import assert from "node:assert/strict";
import { isMutedEmail } from "./public-identity";

const quickly = "6449ca2d-9556-42fc-9ac6-b9de0bf5b6f6";
for (const kind of ["prospect_reassure", "prospect_photo", "prospect_followup"]) assert.equal(isMutedEmail(quickly, kind), true);
assert.equal(isMutedEmail(quickly, "prospect_confirm"), false);
assert.equal(isMutedEmail(quickly, "sales_brief"), false);
assert.equal(isMutedEmail("autre", "prospect_followup"), false);
console.log("muted-emails ok");
