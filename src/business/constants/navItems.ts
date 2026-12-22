type NavItem = {
  name: string;
  /** Left out for the categories, which open a menu instead. */
  link?: string;
};

export const navItems: NavItem[] = [
  {
    name: "nav.catalog",
    link: "/catalog",
  },
  {
    name: "nav.categories",
  },
  {
    name: "nav.designers",
    link: "/designers",
  },
  {
    name: "nav.pricing",
    link: "/pricing",
  },
];
