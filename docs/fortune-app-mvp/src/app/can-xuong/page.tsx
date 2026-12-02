import { ReadingClient } from "@/components/ReadingClient";
import Link from "next/link";

export const metadata = { title: "Cân xương" };

export default function Page() {
  return (
    <main>
      <Link href="/">← Trang chủ</Link>
      <h1>Cân xương</h1>
      <ReadingClient type="can-xuong" />
    </main>
  );
}
