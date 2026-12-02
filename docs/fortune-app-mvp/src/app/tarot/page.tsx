import { ReadingClient } from "@/components/ReadingClient";
import Link from "next/link";

export const metadata = { title: "Tarot" };

export default function Page() {
  return (
    <main>
      <Link href="/">← Trang chủ</Link>
      <h1>Tarot</h1>
      <ReadingClient type="tarot" />
    </main>
  );
}
