import { afterEach, describe, expect, mock, test } from "bun:test";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useEffect, useRef } from "react";

import type { AccountContextValue } from "@/registry/thornberry/components/account-provider";

// happy-dom cannot lay out or measure, so stub the cropper to report a crop
// area on mount and the crop helper to hand back a known blob, so the upload
// step can be reached
mock.module("react-easy-crop", () => ({
  default: ({
    onCropComplete,
  }: {
    onCropComplete?: (a: unknown, b: unknown) => void;
  }) => {
    const cb = useRef(onCropComplete);
    cb.current = onCropComplete;
    useEffect(() => {
      const area = { x: 0, y: 0, width: 10, height: 10 };
      cb.current?.(area, area);
    }, []);
    return <div data-testid="stub-cropper" />;
  },
}));

// keep the real constants: bun's module mocks are process wide, so a partial
// stub would change them for every other test file
const realCrop = await import("@/registry/thornberry/lib/crop");

mock.module("@/registry/thornberry/lib/crop", () => ({
  ...realCrop,
  getCroppedImg: async () => new Blob(["cropped"], { type: "image/jpeg" }),
}));

const { AvatarUpload } = await import(
  "@/registry/thornberry/components/account-avatar-upload"
);
const { BannerUpload } = await import(
  "@/registry/thornberry/components/account-banner-upload"
);
const { AccountProvider } = await import(
  "@/registry/thornberry/components/account-provider"
);

afterEach(() => cleanup());

const client = {
  useSession: () => ({
    data: { user: { id: "u1", name: "Viewer", image: null } },
    refetch: async () => {},
  }),
} as unknown as AccountContextValue["authClient"];

const makeToaster = () => {
  const errors: unknown[] = [];
  const toaster = {
    success: () => {},
    error: (toast: unknown) => errors.push(toast),
    info: () => {},
    warning: () => {},
    promise: async () => {},
  } as unknown as AccountContextValue["toaster"];
  return { toaster, errors };
};

const refusal = (code: string) => Object.assign(new Error("refused"), { code });

const pickImage = () => {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]');
  if (!input) throw new Error("no file input");
  const file = new File([new Uint8Array([1, 2, 3])], "me.png", {
    type: "image/png",
  });
  fireEvent.change(input, { target: { files: [file] } });
};

describe("account image uploads and the content check", () => {
  test("a refused avatar shows the content check notice in the dialog, not a passing toast", async () => {
    const { toaster, errors } = makeToaster();

    render(
      <AccountProvider
        authClient={client}
        toaster={toaster}
        brand={{ organizationName: "Test" }}
      >
        <AvatarUpload
          onUpload={async () => {
            throw refusal("content_refused");
          }}
        />
      </AccountProvider>,
    );

    fireEvent.click(screen.getByRole("button"));
    await screen.findByRole("button", { name: "Upload new photo" });
    pickImage();
    fireEvent.click(await screen.findByRole("button", { name: "Save" }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain(
      "This image didn't pass Omni's content check. Try a different image.",
    );
    expect(
      screen
        .getByRole("link", { name: "support@omni.dev" })
        .getAttribute("href"),
    ).toBe("mailto:support@omni.dev");
    expect(errors).toHaveLength(0);

    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  test("an unavailable check on a banner says to try again", async () => {
    const { toaster, errors } = makeToaster();

    render(
      <AccountProvider
        authClient={client}
        toaster={toaster}
        brand={{ organizationName: "Test" }}
      >
        <BannerUpload
          src={null}
          editable
          uploadEnabled
          onUpload={async () => {
            throw refusal("screening_unavailable");
          }}
        />
      </AccountProvider>,
    );

    fireEvent.click(screen.getAllByRole("button")[0] as HTMLElement);
    pickImage();
    fireEvent.click(await screen.findByRole("button", { name: "Save" }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain(
      "This image couldn't be checked right now. Try again in a moment.",
    );
    expect(alert.textContent).not.toContain("didn't pass");
    expect(errors).toHaveLength(0);
  });

  test("any other upload failure still toasts", async () => {
    const { toaster, errors } = makeToaster();

    render(
      <AccountProvider
        authClient={client}
        toaster={toaster}
        brand={{ organizationName: "Test" }}
      >
        <AvatarUpload
          onUpload={async () => {
            throw new Error("Storage is down");
          }}
        />
      </AccountProvider>,
    );

    fireEvent.click(screen.getByRole("button"));
    await screen.findByRole("button", { name: "Upload new photo" });
    pickImage();
    fireEvent.click(await screen.findByRole("button", { name: "Save" }));

    await screen.findByRole("button", { name: "Save" });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(errors).toHaveLength(1);
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
