import messages from "@/messages/en.json";
import { SiteSearch } from "@/src/business/components/SiteSearch";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import type { AnchorHTMLAttributes } from "react";
import { vi } from "vitest";
import {
  beforeEach,
  describe,
  expect,
  fireEvent,
  it,
  render,
  screen,
  waitFor,
  within,
} from "../fixtures";
import {
  addCategory,
  addCategoryGroup,
  addDesigner,
  addModels,
  database,
  resetDatabase,
} from "../mocks/database";

const mocks = vi.hoisted(() => ({
  followed: vi.fn<(href: string) => void>(),
  push: vi.fn<(href: string) => void>(),
}));

vi.mock("@/src/business/utils/supabase/client", async () => ({
  createClient: (await import("../mocks/database")).createDatabaseClientMock,
}));

vi.mock("@/src/i18n/routing", () => ({
  Link: ({
    href,
    children,
    onClick,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a
      href={href}
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
        mocks.followed(href);
      }}
      {...props}
    >
      {children}
    </a>
  ),
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock("next/image", () => ({ default: () => <span /> }));

const texts = messages.Search;

function renderSearch() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <NextIntlClientProvider locale="en" messages={messages}>
        <SiteSearch />
        <input aria-label="A field" />
        <button type="button">A button</button>
        <div role="alertdialog">
          <button type="button">Inside a dialog</button>
        </div>
      </NextIntlClientProvider>
    </QueryClientProvider>,
  );
}

const trigger = () => screen.getByRole("button", { name: texts.title });
const field = () => screen.getByRole<HTMLInputElement>("combobox");
const isOpen = () =>
  screen.queryByRole("dialog", { name: texts.title }) !== null;

async function openSearch() {
  renderSearch();
  trigger().focus();
  fireEvent.click(trigger());
  await screen.findAllByRole("option");
}

/** Types and waits for the answer to exactly that. */
async function type(text: string, found: number) {
  fireEvent.change(field(), { target: { value: text } });
  await waitFor(() => {
    expect(screen.getByRole("status").textContent).toBe(
      `Models found: ${found}`,
    );
  });
}

const press = (key: string) => fireEvent.keyDown(field(), { key });
const submit = () => fireEvent.submit(field().closest("form")!);

const optionsOf = (group: string) =>
  within(screen.getByRole("group", { name: group }))
    .getAllByRole("option")
    .map((option) => option.textContent);

function activeOption() {
  const id = field().getAttribute("aria-activedescendant");
  const selected = screen
    .getAllByRole("option")
    .filter((option) => option.getAttribute("aria-selected") === "true");

  expect(selected.map((option) => option.id)).toEqual(id ? [id] : []);
  return selected[0]?.getAttribute("href") ?? null;
}

describe("The search of the whole site", () => {
  beforeEach(() => {
    resetDatabase();
    mocks.followed.mockReset();
    mocks.push.mockReset();
    // jsdom has none.
    Element.prototype.scrollIntoView = vi.fn();

    addCategoryGroup("furniture", "Меблі", "Furniture");
    addCategory("sofas", "Дивани", "Sofas");
    addCategory("tables", "Столи", "Tables");
    addCategory("beds", "Ліжка", "Beds");
    addModels(1, { category_id: "tables", title_en: "Oak Table" });
    addModels(7, { category_id: "sofas", download_count: 10 });
    addModels(1, {
      category_id: "sofas",
      download_count: 90,
      minimum_plan: "pro",
      slug: "cloud-sofa",
      title_en: "Cloud Sofa",
    });
    addDesigner("anna_sofas", { bio: "Soft things only." });
    addDesigner("oleg_sofas", { can_upload: false });
  });

  describe("opens", () => {
    it.each([
      ["Ctrl+K", { key: "k", ctrlKey: true }],
      ["⌘K", { key: "k", metaKey: true }],
      [
        "Ctrl+K on a Ukrainian keyboard",
        { key: "л", code: "KeyK", ctrlKey: true },
      ],
      ["/", { key: "/" }],
    ])("with %s", async (_name, keys) => {
      renderSearch();
      const button = screen.getByRole("button", { name: "A button" });
      button.focus();
      fireEvent.keyDown(button, keys);

      await screen.findAllByRole("option");
      expect(document.activeElement).toBe(field());

      fireEvent.keyDown(field(), { key: "Escape" });
      await waitFor(() => expect(isOpen()).toBe(false));
      expect(document.activeElement).toBe(button);
    });

    it("and closes with the same keys", async () => {
      await openSearch();
      fireEvent.keyDown(field(), { key: "/" });
      expect(isOpen()).toBe(true);

      fireEvent.keyDown(field(), { key: "k", ctrlKey: true });
      await waitFor(() => expect(isOpen()).toBe(false));
    });

    it("but does not take a slash from someone who types", () => {
      renderSearch();
      const input = screen.getByLabelText("A field");
      fireEvent.keyDown(input, { key: "/" });
      expect(isOpen()).toBe(false);

      fireEvent.keyDown(input, { key: "k", ctrlKey: true });
      expect(isOpen()).toBe(true);
    });

    it.each([
      [
        "another dialog waits for an answer",
        "Inside a dialog",
        { key: "k", ctrlKey: true },
      ],
      [
        "the keys mean something else",
        "A button",
        { key: "k", ctrlKey: true, shiftKey: true },
      ],
      ["it is only a letter", "A button", { key: "k" }],
    ])("but not when %s", (_reason, name, keys) => {
      renderSearch();
      fireEvent.keyDown(screen.getByRole("button", { name }), keys);

      expect(isOpen()).toBe(false);
    });
  });

  it("offers the fullest categories and the most downloaded models at first", async () => {
    await openSearch();

    expect(optionsOf(texts.categories)).toEqual([
      "Sofas8 models",
      "Tables1 model",
    ]);
    const popular = optionsOf(texts.popular);
    expect(popular).toHaveLength(6);
    expect(popular[0]).toBe("Cloud SofaSofasPro");
    expect(screen.queryByRole("group", { name: texts.designers })).toBeNull();
    expect(screen.queryByRole("option", { name: /^All results/ })).toBeNull();
  });

  it("finds categories, models and designers", async () => {
    await openSearch();
    await type("sofas", 8);

    expect(optionsOf(texts.categories)).toEqual(["Sofas8 models"]);
    expect(optionsOf(texts.models)).toHaveLength(6);
    expect(optionsOf(texts.designers)).toEqual([
      "AS@anna_sofasSoft things only.",
    ]);
    const all = screen.getByRole("option", { name: /^All results/ });
    expect(all.textContent).toBe("All results8 models");
    expect(all.getAttribute("href")).toBe("/catalog?q=sofas");
  });

  it("finds a designer by a name as it is shown", async () => {
    await openSearch();
    await type("@anna_", 0);

    expect(optionsOf(texts.designers)).toEqual([
      "AS@anna_sofasSoft things only.",
    ]);
    expect(screen.queryByText(/^Nothing matches/)).toBeNull();
  });

  it("waits for the second letter", async () => {
    await openSearch();
    fireEvent.change(field(), { target: { value: "o" } });
    submit();
    await new Promise((resolve) => setTimeout(resolve, 300));

    expect(mocks.push).not.toHaveBeenCalled();
    expect(screen.queryByRole("group", { name: texts.popular })).not.toBeNull();
  });

  it("walks through the results with the arrows and opens the chosen one", async () => {
    await openSearch();
    await type("cloud", 1);
    expect(activeOption()).toBeNull();

    press("ArrowDown");
    expect(activeOption()).toBe("/catalog/cloud-sofa");
    press("ArrowDown");
    expect(activeOption()).toBe("/catalog?q=cloud");
    // Past the end is the field again.
    press("ArrowDown");
    expect(activeOption()).toBeNull();
    press("ArrowUp");
    expect(activeOption()).toBe("/catalog?q=cloud");
    press("ArrowUp");

    submit();
    expect(mocks.followed).toHaveBeenCalledExactlyOnceWith(
      "/catalog/cloud-sofa",
    );
    expect(mocks.push).not.toHaveBeenCalled();
    await waitFor(() => expect(isOpen()).toBe(false));
  });

  it("does not choose from an old answer", async () => {
    await openSearch();
    fireEvent.change(field(), { target: { value: "cloud" } });
    press("ArrowDown");
    expect(activeOption()).toBeNull();

    await type("cloud", 1);
    press("ArrowDown");
    expect(activeOption()).toBe("/catalog/cloud-sofa");
  });

  it("opens everything in the catalog without a choice, even before the answer", async () => {
    await openSearch();
    fireEvent.change(field(), { target: { value: " oak & ash " } });
    submit();

    expect(mocks.push).toHaveBeenCalledExactlyOnceWith(
      "/catalog?q=oak%20%26%20ash",
    );
    await waitFor(() => expect(isOpen()).toBe(false));
  });

  it("forgets the choice when the text changes, and the text when it closes", async () => {
    await openSearch();
    await type("cloud", 1);
    press("ArrowDown");
    fireEvent.change(field(), { target: { value: "cloud s" } });
    expect(activeOption()).toBeNull();

    fireEvent.keyDown(field(), { key: "Escape" });
    await waitFor(() => expect(isOpen()).toBe(false));
    fireEvent.click(trigger());
    expect(field().value).toBe("");
  });

  it("clears the field and stays in it", async () => {
    await openSearch();
    await type("cloud", 1);
    fireEvent.click(
      screen.getByRole("button", { name: messages.List.clearSearch }),
    );

    expect(field().value).toBe("");
    expect(document.activeElement).toBe(field());
    await screen.findByRole("group", { name: texts.popular });
  });

  it("shows a way on where nothing is found", async () => {
    await openSearch();
    await type("hippo", 0);

    expect(screen.getByText("Nothing matches “hippo”")).not.toBeNull();
    expect(optionsOf(texts.categories)).toEqual([
      "Sofas8 models",
      "Tables1 model",
    ]);
    expect(screen.queryByRole("group", { name: texts.models })).toBeNull();
    expect(screen.queryByRole("option", { name: /^All results/ })).toBeNull();
  });

  it("keeps an old answer from taking the place of a new one", async () => {
    await openSearch();
    let answer = () => {};
    database.gate = new Promise((resolve) => (answer = resolve));
    fireEvent.change(field(), { target: { value: "sofas" } });
    await new Promise((resolve) => setTimeout(resolve, 300));
    // The popular ones stay meanwhile.
    expect(optionsOf(texts.popular)).toHaveLength(6);

    database.gate = null;
    await type("oak", 1);
    answer();
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(optionsOf(texts.models)).toEqual(["Oak TableTablesFree"]);
  });

  it("says when it does not work, and tries again", async () => {
    database.broken.add("models");
    renderSearch();
    fireEvent.click(trigger());
    const alert = await screen.findByRole("alert", {}, { timeout: 3000 });
    expect(alert.textContent).toContain(texts.error);

    database.broken.clear();
    fireEvent.click(
      within(alert).getByRole("button", { name: messages.List.error.retry }),
    );

    expect(document.activeElement).toBe(field());
    await screen.findByRole("group", { name: texts.popular });
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
