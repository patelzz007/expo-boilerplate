import { fireEvent, render, screen } from "@testing-library/react-native";
import * as React from "react";
import type * as Reanimated from "react-native-reanimated";
import { getAnimatedStyle, makeMutable } from "react-native-reanimated";
import { z } from "zod";

import { PAGE_HEADER_ROW_HEIGHT, PageHeader, type PageHeaderProps } from "../page-header";

let mockReducedMotion = false;

jest.mock("react-native-reanimated", () => ({
  ...jest.requireActual<typeof Reanimated>("react-native-reanimated"),
  __esModule: true,
  useReducedMotion: (): boolean => mockReducedMotion,
}));

afterEach(() => {
  mockReducedMotion = false;
});

/** The subtitle line's height: how far the header collapses. */
const COLLAPSE_DISTANCE = 36;
const COLLAPSED = 1;
const HALF_COLLAPSED = 0.5;
const HALF_FADED = 0.5;
/** A tenth of the collapse (under 4 pt of scrolling): the subtitle should still be all but fully there. */
const BARELY_SCROLLED = 0.1;
const MOSTLY_VISIBLE = 0.95;

/** Tailwind's spacing unit: `h-14` is 14 of these. */
const SPACING_UNIT = 4;
const ROW_HEIGHT_CLASS = /\bh-(?<steps>\d+)\b/;

function layout(height: number): {
  readonly nativeEvent: {
    readonly layout: { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
  };
} {
  return { nativeEvent: { layout: { x: 0, y: 0, width: 390, height } } };
}

function headerElement(props: Partial<PageHeaderProps> = {}): React.JSX.Element {
  return (
    <PageHeader
      title="Home"
      subtitle="Your account at a glance"
      titleKey="/"
      titleDrift={0}
      leading="menu"
      onMenu={jest.fn<undefined, []>()}
      onBack={jest.fn<undefined, []>()}
      onNotifications={jest.fn<undefined, []>()}
      onSearch={jest.fn<undefined, []>()}
      topInset={0}
      progress={makeMutable(0)}
      collapseDistance={makeMutable(0)}
      testID="header"
      {...props}
    />
  );
}

async function renderHeader(props: Partial<PageHeaderProps> = {}): Promise<void> {
  await render(headerElement(props));
}

describe("PageHeader", () => {
  it("reports its full height rounded up, and its subtitle line's height (how far it collapses) rounded down", async () => {
    const onHeightChange = jest.fn<undefined, [number]>();
    const onCollapseDistanceChange = jest.fn<undefined, [number]>();
    await renderHeader({ onHeightChange, onCollapseDistanceChange });

    await fireEvent(screen.getByTestId("header"), "layout", layout(138.4));
    await fireEvent(screen.getByTestId("header-subtitle-clip"), "layout", layout(35.2));

    expect(onHeightChange).toHaveBeenCalledWith(139);
    // Rounded down: the bar's edge never rises above the pinned row, so no sliver of the page shows under it.
    expect(onCollapseDistanceChange).toHaveBeenCalledWith(35);
  });

  it("shows the title and subtitle between the menu and notifications", async () => {
    await renderHeader();

    expect(screen.getByRole("header", { name: "Home" })).toBeOnTheScreen();
    expect(screen.getByText("Your account at a glance")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Open menu" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Notifications" })).toBeOnTheScreen();
  });

  it("opens notifications from the bell", async () => {
    const onNotifications = jest.fn<undefined, []>();
    await renderHeader({ onNotifications });

    await fireEvent.press(screen.getByRole("button", { name: "Notifications" }));

    expect(onNotifications).toHaveBeenCalledTimes(1);
  });

  it("puts the unread count on the bell's corner and in its name, and nothing at zero", async () => {
    await renderHeader({ notificationCount: 3 });

    expect(screen.getByRole("button", { name: "Notifications, 3 unread" })).toBeOnTheScreen();
    expect(screen.getByText("3", { includeHiddenElements: true })).toBeOnTheScreen();

    await renderHeader({ notificationCount: 0 });
    expect(screen.getByRole("button", { name: "Notifications" })).toBeOnTheScreen();
    expect(screen.queryByTestId("header-notification-count", { includeHiddenElements: true })).toBeNull();
  });

  it("draws the controls row exactly PAGE_HEADER_ROW_HEIGHT tall, where the toasts are anchored", async () => {
    await renderHeader();

    const className = z.string().parse(screen.getByTestId("header-controls").props.className);
    const steps = ROW_HEIGHT_CLASS.exec(className)?.groups?.steps;

    expect(Number(steps) * SPACING_UNIT).toBe(PAGE_HEADER_ROW_HEIGHT);
  });

  it("shrinks in place: only the background lifts, the controls stay and the subtitle fades where it is", async () => {
    await renderHeader({ progress: makeMutable(COLLAPSED), collapseDistance: makeMutable(COLLAPSE_DISTANCE) });

    expect(getAnimatedStyle(screen.getByTestId("header-background"))).toMatchObject({
      transform: [{ translateY: -COLLAPSE_DISTANCE }],
    });
    // The subtitle's frame rises with the edge and clips it; the text itself is held where it was.
    expect(getAnimatedStyle(screen.getByTestId("header-subtitle-clip"))).toMatchObject({
      transform: [{ translateY: -COLLAPSE_DISTANCE }],
    });
    expect(getAnimatedStyle(screen.getByTestId("header-subtitle"))).toMatchObject({
      opacity: 0,
      transform: [{ translateY: COLLAPSE_DISTANCE }],
    });
    // Nothing that holds the controls moves.
    expect(screen.getByTestId("header")).toHaveStyle({ paddingTop: 0 });
    expect(screen.getByTestId("header-controls").props.style).toBeUndefined();
  });

  it("fades the subtitle on an ease: half collapsed is half faded, and the first points of a scroll barely touch it", async () => {
    await renderHeader({ progress: makeMutable(HALF_COLLAPSED), collapseDistance: makeMutable(COLLAPSE_DISTANCE) });
    expect(getAnimatedStyle(screen.getByTestId("header-subtitle"))).toMatchObject({ opacity: HALF_FADED });

    await renderHeader({ progress: makeMutable(BARELY_SCROLLED), collapseDistance: makeMutable(COLLAPSE_DISTANCE) });
    const { opacity } = z
      .object({ opacity: z.number() })
      .parse(getAnimatedStyle(screen.getByTestId("header-subtitle")));
    expect(opacity).toBeGreaterThan(MOSTLY_VISIBLE);
  });

  it("stays the page's own colour as it collapses, with no line along its edge (the content sits on the same colour)", async () => {
    await renderHeader({ progress: makeMutable(COLLAPSED), collapseDistance: makeMutable(COLLAPSE_DISTANCE) });

    expect(screen.getByTestId("header-background")).toHaveProp("className", expect.stringContaining("bg-background"));
    expect(screen.queryByTestId("header-hairline")).toBeNull();
  });

  it("shrinks a long title to fit its one line instead of cutting it off", async () => {
    await renderHeader({ title: "Notification settings" });

    expect(screen.getByTestId("header-title")).toHaveProp("numberOfLines", 1);
    expect(screen.getByTestId("header-title")).toHaveProp("adjustsFontSizeToFit", true);
    expect(screen.getByTestId("header-title")).toHaveProp("minimumFontScale", 0.5);
  });

  it("centres the title, set as the page's heading, with the subtitle centred under it", async () => {
    await renderHeader();

    const titleClasses = String(screen.getByRole("header", { name: "Home" }).props.className).split(" ");
    expect(titleClasses).toEqual(expect.arrayContaining(["font-sans-bold", "text-h2", "text-center"]));
    expect(screen.getByText("Your account at a glance")).toHaveProp(
      "className",
      expect.stringContaining("text-center")
    );
  });

  it("opens the command palette from the search button, left of the notifications button", async () => {
    const onSearch = jest.fn<undefined, []>();
    await renderHeader({ onSearch, testID: "header" });

    await fireEvent.press(screen.getByRole("button", { name: "Search" }));
    expect(onSearch).toHaveBeenCalledTimes(1);
    const controls = screen.getByTestId("header-controls").children;
    expect(controls.indexOf(screen.getByTestId("header-search"))).toBeLessThan(
      controls.indexOf(screen.getByTestId("header-notifications"))
    );
  });

  it("brings a new page's header in with an entrance when motion is on", async () => {
    const view = await render(headerElement());

    await view.rerender(
      headerElement({
        title: "Profile",
        subtitle: "Your personal details",
        titleKey: "/profile",
        titleDrift: 16,
        leading: "back",
      })
    );

    expect(screen.container.queryAll((element) => element.props.entering !== undefined).length).toBeGreaterThan(0);
  });

  it("shows a new page's header at once under Reduce Motion, with no entrance that could leave it invisible", async () => {
    mockReducedMotion = true;
    const view = await render(headerElement());

    await view.rerender(
      headerElement({
        title: "Profile",
        subtitle: "Your personal details",
        titleKey: "/profile",
        titleDrift: 16,
        leading: "back",
      })
    );

    expect(screen.container.queryAll((element) => element.props.entering !== undefined)).toHaveLength(0);
    expect(screen.getByRole("header", { name: "Profile" })).toBeOnTheScreen();
    expect(screen.queryByText("Home", { includeHiddenElements: true })).toBeNull();
  });

  it("shows the whole header at the top of the page", async () => {
    await renderHeader({ collapseDistance: makeMutable(COLLAPSE_DISTANCE) });

    expect(getAnimatedStyle(screen.getByTestId("header-background"))).toMatchObject({
      transform: [{ translateY: -0 }],
    });
    expect(getAnimatedStyle(screen.getByTestId("header-subtitle"))).toMatchObject({ opacity: 1 });
  });
});
