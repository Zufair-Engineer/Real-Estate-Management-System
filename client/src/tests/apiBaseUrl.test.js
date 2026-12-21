import { describe, expect, it } from "vitest";
import { getApiBaseUrl } from "../api/apiBaseUrl";

describe("getApiBaseUrl", () => {
  it("adds the API prefix to a backend origin", () => {
    expect(getApiBaseUrl("https://api.example.com/"))
      .toBe("https://api.example.com/api/v1");
  });

  it("does not duplicate an existing API prefix", () => {
    expect(getApiBaseUrl("https://api.example.com/api/v1/"))
      .toBe("https://api.example.com/api/v1");
  });
});
