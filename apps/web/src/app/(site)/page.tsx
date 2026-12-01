import { redirect } from "next/navigation";

/** The app is the product: the root opens straight on Today. */
export default function Home() {
  redirect("/today");
}
