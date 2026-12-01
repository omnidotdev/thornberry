import { afterEach, describe, expect, test } from "bun:test";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

import {
  Sidebar,
  SidebarContent,
  SidebarProvider,
} from "@/registry/thornberry/components/sidebar";

afterEach(() => {
  cleanup();
});

describe("Sidebar", () => {
  test("hides the desktop panel below md until hydration picks a layout", () => {
    const { container } = render(
      <SidebarProvider>
        <Sidebar>Nav</Sidebar>
      </SidebarProvider>,
    );

    const panel = container.querySelector("[data-slot=sidebar]");
    expect(panel?.className).toContain("hidden");
    expect(panel?.className).toContain("md:block");
  });

  test("a non-collapsible sidebar uses the sidebar background", () => {
    const { container } = render(
      <SidebarProvider>
        <Sidebar collapsible="none">Nav</Sidebar>
      </SidebarProvider>,
    );

    const panel = container.querySelector("[data-slot=sidebar]");
    expect(panel?.className).toContain("bg-sidebar");
    expect(panel?.className).not.toContain("bg-red-500");
  });

  test("the content area scrolls itself without chaining to the page", () => {
    const { container } = render(
      <SidebarProvider>
        <Sidebar collapsible="none">
          <SidebarContent>Nav</SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );

    const content = container.querySelector("[data-slot=sidebar-content]");
    expect(content?.className).toContain("min-h-0");
    expect(content?.className).toContain("overflow-auto");
    expect(content?.className).toContain("overscroll-contain");
  });

  test("the phone drawer portals out of the app shell and scrolls itself", async () => {
    const width = window.innerWidth;
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 375,
    });
    try {
      // a transformed shell would capture a fixed panel left in place
      const { container } = render(
        <div className="translate-x-0">
          <SidebarProvider>
            <Sidebar>
              <SidebarContent>Nav</SidebarContent>
            </Sidebar>
          </SidebarProvider>
        </div>,
      );
      await act(async () => {});
      // named, so assistive tech (and role queries) can find it
      const trigger = screen.getByRole("button", { name: "Open sidebar" });
      expect(container.contains(trigger)).toBe(true);
      await act(async () => {
        fireEvent.click(trigger as HTMLButtonElement);
      });

      const drawer = document.querySelector("[data-mobile=true]");
      expect(drawer).not.toBeNull();
      expect(container.contains(drawer)).toBe(false);
      expect(drawer?.className).toContain("overflow-y-auto");
      expect(drawer?.className).toContain("overscroll-contain");
      expect(drawer?.className).toContain("h-dvh");
    } finally {
      Object.defineProperty(window, "innerWidth", {
        configurable: true,
        value: width,
      });
    }
  });
});
