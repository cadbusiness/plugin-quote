import assert from "node:assert/strict";
import { trackCorsHeaders } from "./track-cors";

const load = async () => [{ store_domain: "https://shop.example.com/boutique", allowed_origins: ["https://www.shop.example.com"] }];

async function main() {
  for (const origin of ["https://shop.example.com", "https://www.shop.example.com"]) {
    const headers = await trackCorsHeaders(origin, load);
    assert.equal(headers["Access-Control-Allow-Origin"], origin);
    assert.equal(headers["Access-Control-Allow-Credentials"], "true");
  }
  for (const origin of [null, "null", "https://evil.example.com", "http://shop.example.com", "https://shop.example.com.evil.io"]) {
    const headers = await trackCorsHeaders(origin, load);
    assert.equal(headers["Access-Control-Allow-Origin"], "*");
    assert.equal(headers["Access-Control-Allow-Credentials"], undefined);
  }
  console.log("track-cors ok");
}

void main();
