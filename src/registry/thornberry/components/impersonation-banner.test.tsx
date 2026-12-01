import { afterEach, describe, expect, test } from "bun:test";

import { cleanup, render, screen } from "@testing-library/react";

import {
  ImpersonationBanner,
  impersonatorId,
} from "@/registry/thornberry/components/impersonation-banner";

afterEach(() => {
  cleanup();
});

describe("impersonatorId", () => {
  test("reads the actor from an RFC 8693 act claim", () => {
    expect(impersonatorId({ sub: "u1", act: { sub: "admin-1" } })).toBe(
      "admin-1",
    );
  });

  test("is null without a well-formed actor", () => {
    for (const claims of [
      null,
      undefined,
      "token",
      { sub: "u1" },
      { act: null },
      { act: "admin-1" },
      { act: { sub: "" } },
      { act: { sub: 42 } },
    ]) {
      expect(impersonatorId(claims)).toBeNull();
    }
  });
});

describe("ImpersonationBanner", () => {
  test("renders nothing without an impersonator", () => {
    const { container } = render(
      <ImpersonationBanner impersonator={null} subject="Ada" />,
    );
    expect(container.innerHTML).toBe("");
  });

  test("names the account and links to stop", () => {
    render(
      <ImpersonationBanner
        impersonator="admin-1"
        subject="ada@example.com"
        stopHref="https://identity.example.com/dashboard/admin"
      />,
    );

    expect(screen.getByRole("status").textContent).toContain(
      "You are impersonating ada@example.com",
    );
    const link = screen.getByRole("link", { name: "Stop impersonating" });
    expect(link.getAttribute("href")).toBe(
      "https://identity.example.com/dashboard/admin",
    );
  });

  test("falls back to a generic subject and shows no link without stopHref", () => {
    render(<ImpersonationBanner impersonator="admin-1" />);
    expect(screen.getByRole("status").textContent).toContain(
      "impersonating this account",
    );
    expect(screen.queryByRole("link")).toBeNull();
  });
});
