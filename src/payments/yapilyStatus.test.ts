import { describe, expect, test } from "vitest";
import { mapYapilyStatus } from "./yapilyStatus";

const inProgress = ["ACCP", "ACFC", "ACSP", "ACTC", "ACWC", "ACWP", "PATC", "PDNG", "RCVD"];

describe("before there is a payment", () => {
  test.each([
    ["AWAITING_AUTHORIZATION", "created"],
    ["REJECTED", "cancelled"],
    ["FAILED", "declined"],
    ["EXPIRED", "expired"],
  ])("consent %s is %s", (consentStatus, expected) => {
    expect(mapYapilyStatus({ consentStatus })).toBe(expected);
  });

  // For the first two the customer has approved, so money may be on its way.
  test.each([
    "AUTHORIZED",
    "CONSUMED",
    "REVOKED",
    "INVALID",
    "UNKNOWN",
    "AWAITING_FURTHER_AUTHORIZATION",
    "AWAITING_RE_AUTHORIZATION",
    "AWAITING_SCA_CODE",
  ])("consent %s is checking", (consentStatus) => {
    expect(mapYapilyStatus({ consentStatus })).toBe("checking");
  });
});

describe("once there is a payment", () => {
  test("PENDING is pending", () => {
    expect(mapYapilyStatus({ paymentStatus: "PENDING" })).toBe("pending");
  });

  test("COMPLETED without a settlement code is pending, not paid", () => {
    expect(mapYapilyStatus({ paymentStatus: "COMPLETED" })).toBe("pending");
  });

  test("FAILED is declined", () => {
    expect(mapYapilyStatus({ paymentStatus: "FAILED" })).toBe("declined");
  });

  describe.each(["PENDING", "COMPLETED"])("%s", (paymentStatus) => {
    test.each([
      ["ACSC", "paid"],
      ["ACCC", "paid"],
      ["RJCT", "declined"],
      ["CANC", "cancelled"],
      ...inProgress.map((isoStatus) => [isoStatus, "pending"]),
    ])("with %s is %s", (isoStatus, expected) => {
      expect(mapYapilyStatus({ paymentStatus, isoStatus })).toBe(expected);
    });
  });

  test.each([
    ["RJCT", "declined"],
    ["CANC", "cancelled"],
    // The bank may stop updating this code after an earlier step.
    ["ACTC", "declined"],
  ])("FAILED with %s is %s", (isoStatus, expected) => {
    expect(mapYapilyStatus({ paymentStatus: "FAILED", isoStatus })).toBe(expected);
  });

  test("the consent no longer matters", () => {
    const answer = { consentStatus: "EXPIRED", paymentStatus: "COMPLETED", isoStatus: "ACCC" };
    expect(mapYapilyStatus(answer)).toBe("paid");
  });
});

describe("when we are not sure", () => {
  test("no answer at all is checking", () => {
    expect(mapYapilyStatus({})).toBe("checking");
  });

  test.each(["ACSC", "ACCC"])("FAILED with %s is checking, because they disagree", (isoStatus) => {
    expect(mapYapilyStatus({ paymentStatus: "FAILED", isoStatus })).toBe("checking");
  });

  // Yapily's API lists the first six, but its docs do not explain them.
  test.each([
    "DECLINED",
    "EXPIRED",
    "COMPLETED_SETTLEMENT_IN_PROCESS",
    "ACTIVE",
    "INACTIVE",
    "UNKNOWN",
    "completed",
    "SOMETHING_NEW",
  ])("payment %s is checking", (paymentStatus) => {
    expect(mapYapilyStatus({ paymentStatus })).toBe("checking");
    // Not even a settlement code makes it safe to guess.
    expect(mapYapilyStatus({ paymentStatus, isoStatus: "ACCC" })).toBe("checking");
  });

  // PART is only for bulk payments. ACCO is listed but not explained.
  test.each(["PART", "ACCO", "acsc", "NEW1"])("COMPLETED with %s is checking", (isoStatus) => {
    expect(mapYapilyStatus({ paymentStatus: "COMPLETED", isoStatus })).toBe("checking");
  });

  test("a settlement code without a payment status is checking", () => {
    expect(mapYapilyStatus({ isoStatus: "ACCC" })).toBe("checking");
    // Saying "Time ran out" would be wrong, because the money may have moved.
    expect(mapYapilyStatus({ consentStatus: "EXPIRED", isoStatus: "ACCC" })).toBe("checking");
  });

  test.each(["", "SOMETHING_NEW", "toString"])("consent %o is checking", (consentStatus) => {
    expect(mapYapilyStatus({ consentStatus })).toBe("checking");
  });
});
