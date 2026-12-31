"use client";

import { ChevronDownIcon } from "lucide-react";
import { NavigationMenu as NavigationMenuPrimitive } from "radix-ui";
import * as React from "react";
import { cn } from "../../utils/cn";

/** The pills of the top row: the triggers, and the links beside them. */
const navigationMenuTriggerStyle =
  "text-muted-foreground hover:bg-muted hover:text-foreground data-[state=open]:bg-muted data-[state=open]:text-foreground aria-[current]:bg-muted aria-[current]:text-foreground aria-[current]:inset-shadow-pressed focus-visible:ring-ring/50 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-medium pointer-coarse:h-11 whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-[3px]";

/**
 * A row of links whose panels open under the nearest `relative` ancestor, at
 * that ancestor's full width.
 */
function NavigationMenu({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Root>) {
  return (
    <NavigationMenuPrimitive.Root
      data-slot="navigation-menu"
      // Radix makes the list's wrapper `relative`, which would hold the panels.
      className={cn("flex items-center *:static!", className)}
      {...props}
    />
  );
}

function NavigationMenuList({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.List>) {
  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      className={cn("flex items-center gap-0.5", className)}
      {...props}
    />
  );
}

function NavigationMenuItem({
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Item>) {
  return (
    <NavigationMenuPrimitive.Item data-slot="navigation-menu-item" {...props} />
  );
}

function NavigationMenuTrigger({
  className,
  children,
  onClick,
  onPointerDown,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Trigger>) {
  const isMouseRef = React.useRef(false);

  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      // The strip below keeps the pointer on the trigger on its way down.
      className={cn(
        navigationMenuTriggerStyle,
        "group/trigger relative after:absolute after:inset-x-0 after:top-full after:h-3",
        className,
      )}
      onPointerDown={(event) => {
        isMouseRef.current = event.pointerType === "mouse";
        onPointerDown?.(event);
      }}
      onClick={(event) => {
        onClick?.(event);
        // Hovering has already opened the panel: a mouse click keeps it.
        const isOpen = event.currentTarget.dataset.state === "open";
        if (isOpen && isMouseRef.current && event.detail > 0) {
          event.preventDefault();
        }
      }}
      {...props}
    >
      {children}
      <ChevronDownIcon
        aria-hidden
        className="size-4 transition-transform duration-200 group-data-[state=open]/trigger:rotate-180"
      />
    </NavigationMenuPrimitive.Trigger>
  );
}

function NavigationMenuContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Content>) {
  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      // The gap above the panel belongs to it, so the pointer can cross it.
      className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 motion-safe:data-[state=closed]:zoom-out-98 motion-safe:data-[state=open]:zoom-in-98 absolute inset-x-0 top-full origin-top pt-2 duration-200 ease-out data-[state=closed]:duration-150"
      {...props}
    >
      <div
        className={cn(
          "bg-popover text-popover-foreground overflow-y-auto overscroll-contain rounded-3xl border shadow-xl",
          className,
        )}
      >
        {children}
      </div>
    </NavigationMenuPrimitive.Content>
  );
}

function NavigationMenuLink({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Link>) {
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      className={cn(
        "hover:bg-muted focus-visible:ring-ring/50 rounded-xl text-sm transition-colors duration-150 outline-none focus-visible:ring-[3px]",
        className,
      )}
      {...props}
    />
  );
}

export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
};
