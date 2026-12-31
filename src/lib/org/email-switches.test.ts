import assert from "node:assert/strict";
import { emailSettings, mutedEmails, mutedFromInput } from "./email-switches";

const quickly = "6449ca2d-9556-42fc-9ac6-b9de0bf5b6f6";
assert.deepEqual(mutedEmails(quickly, null), ["prospect_reassure", "prospect_photo", "prospect_followup"]);
assert.deepEqual(mutedEmails(quickly, { mutedEmails: [] }), []);
assert.deepEqual(mutedEmails("autre", { logoUrl: "x" }), []);
assert.deepEqual(mutedEmails("autre", { mutedEmails: ["prospect_photo", "sales_brief"] }), ["prospect_photo"]);
assert.deepEqual(mutedFromInput(["prospect_photo"], { prospect_photo: true, prospect_confirm: false }), ["prospect_confirm"]);
assert.deepEqual(mutedFromInput(["prospect_photo"], "n'importe quoi"), ["prospect_photo"]);
assert.equal(emailSettings("autre", null).every((email) => email.enabled), true);
console.log("email-switches ok");
