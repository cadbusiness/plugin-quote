import assert from "node:assert/strict";
import { buildTransferEmail, isEmail } from "./transfer-email";

assert.equal(isEmail("paul@atelier.be"), true);
assert.equal(isEmail("paul@atelier.be, autre@x.be"), false);
assert.equal(isEmail("Paul <paul@atelier.be>"), false);
assert.equal(isEmail("paul@atelier"), false);

const mail = buildTransferEmail({
  organizationName: "Quickly International",
  partnerName: "Paul",
  message: "Peux-tu rappeler cette semaine ?",
  contact: { name: "Marie Test", company: "Damax", email: "marie@damax.be", phone: null },
  items: [{ name: "Rayonnage", quantity: 3, options: "Hauteur : 2 m" }],
  answers: [{ label: "Ville", value: "Liège" }],
  files: [],
});
assert.equal(mail.subject, "Demande de devis transmise, Damax");
assert.match(mail.body, /^Bonjour Paul,/);
assert.match(mail.body, /3 x Rayonnage \(Hauteur : 2 m\)/);
assert.match(mail.body, /E-mail : marie@damax\.be/);
assert.doesNotMatch(mail.body, /Téléphone|FICHIERS/);
console.log("transfer-email ok");
