import Link from "next/link";
import { Disclaimer } from "@/components/Disclaimer";

const ITEMS = [
  { href: "/can-xuong", title: "Cân xương", desc: "Tính số lượng xương theo năm, tháng, ngày, giờ sinh" },
  { href: "/tarot", title: "Tarot", desc: "Rút bài và nghe luận giải" },
  { href: "/cung-hoang-dao", title: "Cung hoàng đạo", desc: "Vận trình theo ngày, tuần, tháng" },
];

export default function Home() {
  return (
    <main>
      <h1>Xem bói online</h1>
      <p>Chọn một hình thức để bắt đầu.</p>
      <div className="grid">
        {ITEMS.map((i) => (
          <Link key={i.href} href={i.href} className="card tile">
            <strong>{i.title}</strong>
            <span>{i.desc}</span>
          </Link>
        ))}
        <div className="card tile soon"><strong>Tử vi</strong><span>Sắp ra mắt</span></div>
        <div className="card tile soon"><strong>Bát tự</strong><span>Sắp ra mắt</span></div>
      </div>
      <Disclaimer />
    </main>
  );
}
