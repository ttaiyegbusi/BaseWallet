"use client";

import {
  FileText,
  LifeBuoy,
  LogOut,
  type LucideIcon,
  PlaneTakeoff,
  Shield,
  Smartphone,
  TicketsPlane,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dropdown } from "./dropdown";

// Replace with the signed-in user when accounts exist.
const SAMPLE_USER = {
  name: "Arthur Favour",
  email: "arthur.favour@email.com",
  picture: "/sample-avatar.png",
};

interface MenuItem {
  name: string;
  Icon: LucideIcon;
  /** Missing until the page exists. */
  href?: string;
  isDanger?: boolean;
}

const MENU_GROUPS: MenuItem[][] = [
  [
    { name: "Bookings", Icon: TicketsPlane, href: "/bookings" },
    { name: "Track flights", Icon: PlaneTakeoff, href: "/flight-tracker" },
    { name: "Profile", Icon: UserRound },
    { name: "Get the app", Icon: Smartphone },
  ],
  [
    { name: "Help centre", Icon: LifeBuoy },
    { name: "Privacy policy", Icon: Shield },
    { name: "Terms of service", Icon: FileText },
  ],
  [{ name: "Sign out", Icon: LogOut, isDanger: true }],
];

const ITEM = "flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2";

function MenuPanel({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();
  return (
    <>
      <div className="flex items-center gap-3 px-4 pt-3 pb-2.5">
        <Image
          src={SAMPLE_USER.picture}
          alt=""
          width={40}
          height={40}
          className="rounded-full"
        />
        <div className="min-w-0">
          <p className="text-ink">{SAMPLE_USER.name}</p>
          <p className="mt-0.5 truncate text-xs font-normal">
            {SAMPLE_USER.email}
          </p>
        </div>
      </div>
      <nav aria-label="Account" className="font-normal">
        {MENU_GROUPS.map((items) => (
          <ul key={items[0].name} className="border-t border-line p-2">
            {items.map(({ name, Icon, href, isDanger }) => {
              const content = (
                <>
                  <Icon aria-hidden="true" className="size-5" />
                  {name}
                </>
              );
              return (
                <li key={name}>
                  {href ? (
                    <Link
                      href={href}
                      aria-current={pathname === href ? "page" : undefined}
                      onClick={onClose}
                      className={`${ITEM} transition-colors hover:bg-canvas aria-[current=page]:bg-canvas`}
                    >
                      {content}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled
                      title={`${name} isn't built yet`}
                      className={`${ITEM} ${isDanger ? "text-danger" : ""}`}
                    >
                      {content}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        ))}
      </nav>
    </>
  );
}

/** The profile picture in the header and the menu it opens. */
export function AccountMenu() {
  return (
    <Dropdown
      label="Your account"
      trigger={
        <Image src={SAMPLE_USER.picture} alt="" width={33} height={33} />
      }
      triggerClassName="block overflow-hidden rounded-full"
      panelClassName="w-[222px]"
    >
      {(close) => <MenuPanel onClose={close} />}
    </Dropdown>
  );
}
