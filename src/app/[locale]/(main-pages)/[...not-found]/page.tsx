import { notFound } from "next/navigation";

/** Every unknown address: a 404 page between the header and the footer. */
export default function MainPagesCatchAll() {
  notFound();
}
