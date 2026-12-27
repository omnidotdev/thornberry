import { afterEach, describe, expect, mock, test } from "bun:test";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import {
  ContentCheckNotice,
  contentCheckCodeOf,
  contentCheckMessage,
} from "@/registry/thornberry/components/content-check-notice";

afterEach(cleanup);

describe("ContentCheckNotice", () => {
  test("says the image didn't pass Omni's content check, with a next step and a support link", () => {
    render(<ContentCheckNotice code="content_refused" kind="image" />);

    const alert = screen.getByRole("alert");

    expect(alert.textContent).toContain(
      "This image didn't pass Omni's content check. Try a different image.",
    );
    expect(alert.textContent).toContain(
      "If you think this is a mistake, contact support@omni.dev.",
    );

    const link = screen.getByRole("link", { name: "support@omni.dev" });

    expect(link.getAttribute("href")).toBe("mailto:support@omni.dev");
  });

  test("says an unavailable check apart from a refusal, with no support link", () => {
    render(<ContentCheckNotice code="screening_unavailable" kind="image" />);

    const alert = screen.getByRole("alert");

    expect(alert.textContent).toContain(
      "This image couldn't be checked right now. Try again in a moment.",
    );
    expect(alert.textContent).not.toContain("didn't pass");
    expect(screen.queryByRole("link")).toBeNull();
    expect(alert.getAttribute("data-content-check")).toBe(
      "screening_unavailable",
    );
  });

  test("says held content is under review, without alarm or a support link", () => {
    render(<ContentCheckNotice code="under_review" kind="image" />);

    const status = screen.getByRole("status");

    expect(status.textContent).toContain(
      "Your image is under review. It will be added once it's approved, and we'll let you know.",
    );
    expect(status.className).not.toContain("destructive");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });

  test("stays until dismissed, and offers actions", () => {
    const onDismiss = mock(() => {});

    render(
      <ContentCheckNotice code="content_refused" onDismiss={onDismiss}>
        <button type="button">Choose a different image</button>
      </ContentCheckNotice>,
    );

    expect(
      screen.getByRole("button", { name: "Choose a different image" }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  test("has no dismiss button without onDismiss", () => {
    render(<ContentCheckNotice code="content_refused" />);

    expect(screen.queryByRole("button", { name: "Dismiss" })).toBeNull();
  });

  test("says nothing was charged when asked", () => {
    render(
      <ContentCheckNotice
        code="content_refused"
        kind="attached-image"
        nothingCharged
      />,
    );

    expect(screen.getByRole("alert").textContent).toContain(
      "Nothing was charged.",
    );
  });

  test("reads the code off a failed call, older codes included", () => {
    expect(
      contentCheckCodeOf(
        Object.assign(new Error("x"), { code: "image_refused" }),
      ),
    ).toBe("content_refused");
    expect(contentCheckCodeOf(new Error("x"))).toBeNull();
  });

  test("hands hosts the shared plain-text message", () => {
    expect(
      contentCheckMessage("screening_unavailable", { kind: "image" }),
    ).toBe("This image couldn't be checked right now. Try again in a moment.");
  });
});
