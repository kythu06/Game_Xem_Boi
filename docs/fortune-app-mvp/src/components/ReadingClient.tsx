"use client";
import { useEffect, useState, type FormEvent } from "react";
import { useReadingStream } from "@/hooks/useReadingStream";
import { useSpeech } from "@/hooks/useSpeech";
import { Disclaimer } from "./Disclaimer";
import type { FortuneType } from "@/types";

const HOURS = [
  "Tý (23h–1h)", "Sửu (1h–3h)", "Dần (3h–5h)", "Mão (5h–7h)", "Thìn (7h–9h)", "Tỵ (9h–11h)",
  "Ngọ (11h–13h)", "Mùi (13h–15h)", "Thân (15h–17h)", "Dậu (17h–19h)", "Tuất (19h–21h)", "Hợi (21h–23h)",
];
// Giờ đại diện cho mỗi canh giờ (0–23)
const HOUR_VALUE = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];

/* eslint-disable @typescript-eslint/no-explicit-any */
function Result({ type, data }: { type: FortuneType; data: any }) {
  if (!data) return null;
  if (type === "can-xuong") {
    const p = data.parts;
    const fmt = (n: number | null) => (n === null ? "không rõ" : `${n / 10} lượng`);
    return (
      <div className="card">
        <p>Âm lịch: {data.lunar.day}/{data.lunar.month}{data.lunar.leap ? " (nhuận)" : ""}/{data.lunar.year} ({data.lunar.yearCanChi})</p>
        <table>
          <tbody>
            <tr><td>Năm</td><td>{fmt(p.year)}</td></tr>
            <tr><td>Tháng</td><td>{fmt(p.month)}</td></tr>
            <tr><td>Ngày</td><td>{fmt(p.day)}</td></tr>
            <tr><td>Giờ{data.hourChi ? ` (${data.hourChi})` : ""}</td><td>{fmt(p.hour)}</td></tr>
          </tbody>
        </table>
        <p><strong>Tổng: {data.label}</strong></p>
        {!data.hourKnown && <p className="note">Không biết giờ sinh nên độ chính xác bị giảm.</p>}
      </div>
    );
  }
  if (type === "zodiac") {
    return <div className="card"><strong>{data.sign}</strong> ({data.english})</div>;
  }
  return (
    <div className="cards">
      {data.cards.map((c: any) => (
        <div className="tarot" key={c.position}>
          <small>{c.position}</small>
          <strong>{c.name}</strong>
          <span>{c.reversed ? "Ngược" : "Xuôi"}</span>
        </div>
      ))}
    </div>
  );
}

export function ReadingClient({ type }: { type: FortuneType }) {
  const { text, computed, status, error, start } = useReadingStream();
  const speech = useSpeech();
  const [date, setDate] = useState("");
  const [hourIdx, setHourIdx] = useState("unknown");
  const [period, setPeriod] = useState("day");
  const [spread, setSpread] = useState("three");
  const [question, setQuestion] = useState("");

  // Đưa từng câu hoàn chỉnh vào hàng đợi TTS khi text tăng (BR-23, BR-24)
  useEffect(() => {
    if (status === "streaming" || status === "done") speech.feed(text, status === "done");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, status]);

  function submit(e: FormEvent) {
    e.preventDefault();
    speech.reset();
    const [y, m, d] = date.split("-").map(Number);
    let input: Record<string, unknown> = {};
    if (type === "can-xuong") input = { y, m, d, hour: hourIdx === "unknown" ? null : HOUR_VALUE[Number(hourIdx)] };
    if (type === "zodiac") input = { m, d, period };
    if (type === "tarot") input = { spread };
    start({ type, input, question: question || undefined });
  }

  const busy = status === "loading" || status === "streaming";
  const needsDate = type !== "tarot";

  return (
    <div>
      <form onSubmit={submit} className="card form">
        {needsDate && (
          <label>Ngày sinh (dương lịch)
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
        )}
        {type === "can-xuong" && (
          <label>Giờ sinh
            <select value={hourIdx} onChange={(e) => setHourIdx(e.target.value)}>
              <option value="unknown">Không biết</option>
              {HOURS.map((h, i) => <option key={h} value={i}>{h}</option>)}
            </select>
          </label>
        )}
        {type === "zodiac" && (
          <label>Xem theo
            <select value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="day">Hôm nay</option>
              <option value="week">Tuần này</option>
              <option value="month">Tháng này</option>
            </select>
          </label>
        )}
        {type === "tarot" && (
          <label>Kiểu trải bài
            <select value={spread} onChange={(e) => setSpread(e.target.value)}>
              <option value="single">1 lá</option>
              <option value="three">3 lá: quá khứ, hiện tại, tương lai</option>
            </select>
          </label>
        )}
        <label>Câu hỏi (không bắt buộc)
          <input type="text" maxLength={300} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ví dụ: Công việc sắp tới của tôi thế nào?" />
        </label>
        <button type="submit" disabled={busy}>{busy ? "Đang xem…" : "Xem ngay"}</button>
      </form>

      <Result type={type} data={computed} />

      {status === "error" && (
        <div className="card error">
          <p>{error}</p>
          <p className="note">Bạn bấm “Xem ngay” để thử lại.</p>
        </div>
      )}

      {text && (
        <div className="card reading">
          <div className="player">
            {speech.supported ? (
              speech.enabled ? (
                <>
                  <button onClick={speech.togglePause}>{speech.paused ? "Tiếp tục" : "Tạm dừng"}</button>
                  <button onClick={speech.stop}>Dừng đọc</button>
                  <select value={speech.rate} onChange={(e) => speech.setRate(Number(e.target.value))} aria-label="Tốc độ đọc">
                    <option value={0.8}>Chậm</option>
                    <option value={1}>Vừa</option>
                    <option value={1.25}>Nhanh</option>
                  </select>
                </>
              ) : (
                <button onClick={() => speech.start(text, status === "done")}>🔊 Nghe đọc</button>
              )
            ) : (
              <small>Trình duyệt chưa hỗ trợ đọc thành tiếng.</small>
            )}
          </div>
          <p className="text">{text}</p>
        </div>
      )}
      <Disclaimer />
    </div>
  );
}
