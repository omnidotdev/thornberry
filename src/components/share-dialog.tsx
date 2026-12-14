"use client";

import { useState } from "react";

import { Button } from "@/registry/thornberry/components/button";
import {
  ShareDialog,
  ShareError,
} from "@/registry/thornberry/components/share-dialog";

import type {
  ShareGrant,
  ShareInvite,
  SharePerson,
  ShareRole,
} from "@/registry/thornberry/components/share-dialog";

type Role = "viewer" | "editor" | "admin";

const ROLES: ShareRole<Role>[] = [
  { value: "viewer", label: "Viewer", description: "Can view the site" },
  { value: "editor", label: "Editor", description: "Can edit pages" },
  {
    value: "admin",
    label: "Admin",
    description: "Can edit, publish, and share",
  },
];

const DAY = 24 * 60 * 60 * 1000;

const PEOPLE: SharePerson[] = [
  { id: "u-ada", name: "Ada Lovelace", handle: "ada" },
  { id: "u-grace", name: "Grace Hopper", handle: "grace" },
  { id: "u-alan", name: "Alan Turing", handle: "alan" },
];

const wait = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 400));

/** Share dialog demo backed by in-memory state */
const ShareDialogExample = () => {
  const [open, setOpen] = useState(false);
  const [grants, setGrants] = useState<ShareGrant<Role>[]>([
    {
      id: "u-grace",
      name: "Grace Hopper",
      handle: "grace",
      role: "admin",
      readOnly: true,
      roleLabel: "Owner",
    },
    {
      id: "u-you",
      name: "You",
      handle: "you",
      email: "you@example.com",
      role: "admin",
    },
    {
      id: "u-ada",
      name: "Ada Lovelace",
      handle: "ada",
      role: "editor",
      expiresAt: new Date(Date.now() + 30 * DAY),
    },
  ]);
  const [invites, setInvites] = useState<ShareInvite<Role>[]>([
    {
      id: "inv-1",
      email: "charles@example.com",
      role: "viewer",
      sentAt: new Date(Date.now() - 2 * DAY),
      expiresAt: new Date(Date.now() + 5 * DAY),
    },
  ]);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Share</Button>

      <ShareDialog<Role>
        open={open}
        onOpenChange={setOpen}
        resourceName="Portfolio"
        roles={ROLES}
        grants={grants}
        invites={invites}
        currentUserId="u-you"
        inheritedAccess="Everyone in Analytical Engines can view"
        searchPeople={async (query) => {
          const term = query.replace(/^@/, "").toLowerCase();
          return PEOPLE.filter(
            (person) =>
              person.handle?.includes(term) ||
              person.name?.toLowerCase().includes(term),
          );
        }}
        onShare={async ({ identifier, kind, role, expiresAt, person }) => {
          await wait();
          if (kind === "handle" && !person) {
            const match = PEOPLE.find(
              (candidate) => `@${candidate.handle}` === identifier,
            );
            if (!match) {
              throw new ShareError(
                "No one has that handle. Check it, or share by email.",
              );
            }
            setGrants((prev) => [...prev, { ...match, role, expiresAt }]);
            return;
          }
          if (person) {
            setGrants((prev) => [...prev, { ...person, role, expiresAt }]);
            return;
          }
          setInvites((prev) => [
            ...prev,
            {
              id: `inv-${Date.now()}`,
              email: identifier,
              role,
              sentAt: new Date(),
              expiresAt: new Date(Date.now() + 7 * DAY),
            },
          ]);
        }}
        onChangeRole={async (grant, role) => {
          await wait();
          setGrants((prev) =>
            prev.map((item) =>
              item.id === grant.id ? { ...item, role } : item,
            ),
          );
        }}
        onRevoke={async (grant) => {
          await wait();
          setGrants((prev) => prev.filter((item) => item.id !== grant.id));
        }}
        onResendInvite={wait}
        onCancelInvite={async (invite) => {
          await wait();
          setInvites((prev) => prev.filter((item) => item.id !== invite.id));
        }}
      />
    </>
  );
};

export default ShareDialogExample;
