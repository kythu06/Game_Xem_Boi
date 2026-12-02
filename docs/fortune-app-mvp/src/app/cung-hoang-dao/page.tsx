import { ReadingClient } from "@/components/ReadingClient";
import Link from "next/link";

export const metadata = { title: "Cung hoàng đạo" };

export default function Page() {
  return (
    <main>
      <Link href="/">← Trang chủ</Link>
      <h1>Cung hoàng đạo</h1>
      <ReadingClient type="zodiac" />
    </main>
  );
}
