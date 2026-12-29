import messages from "@/messages/en.json";
import ModelNotFound from "@/src/app/[locale]/(main-pages)/catalog/[slug]/not-found";
import DesignerNotFound from "@/src/app/[locale]/(main-pages)/designers/[username]/not-found";
import MainPagesError from "@/src/app/[locale]/(main-pages)/error";
import { NextIntlClientProvider } from "next-intl";
import type { AnchorHTMLAttributes } from "react";
import { vi } from "vitest";
import { describe, expect, fireEvent, it, render, screen } from "../fixtures";

vi.mock("@/src/i18n/routing", () => ({
  Link: ({
    href,
    children,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("Error page", () => {
  it("says that a page failed, logs why and loads it again on request", () => {
    const error = new Error("The database is asleep");
    const retry = vi.fn();
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <MainPagesError error={error} retry={retry} />
      </NextIntlClientProvider>,
    );

    expect(screen.getByRole("alert").textContent).toContain(
      "Something went wrong",
    );
    expect(logged).toHaveBeenCalledWith(error);
    expect(retry).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it.each([
    ["model", ModelNotFound, "/catalog"],
    ["designer", DesignerNotFound, "/designers"],
  ])(
    "sends from a missing %s to the others first",
    (what, NotFound, theOthers) => {
      render(
        <NextIntlClientProvider locale="en" messages={messages}>
          <NotFound />
        </NextIntlClientProvider>,
      );

      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
        `There is no such ${what}`,
      );
      expect(
        screen.getAllByRole("link").map((link) => link.getAttribute("href")),
      ).toEqual([theOthers, "/"]);
    },
  );
});
