import { NotFoundPage } from "@/src/business/components/ErrorPage";

/** Outside the main pages' layout, which has the header and `main`. */
export default function LocaleNotFound() {
  return (
    <main>
      <NotFoundPage />
    </main>
  );
}
