import { describe, expect, it } from "vitest";
import { buildWeek, getBusinessWeek } from "./kitchenCar";

// 日本時間で日時を作る（UTC+9）
const jst = (iso: string) => new Date(`${iso}+09:00`);

describe("getBusinessWeek", () => {
  it("平日はその週の月〜金と、今日の位置を返す", () => {
    expect(getBusinessWeek(jst("2026-12-16T12:00:00"))).toEqual({
      dates: [
        "2026-12-14",
        "2026-12-15",
        "2026-12-16",
        "2026-12-17",
        "2026-12-18",
      ],
      todayIndex: 2,
    });
  });

  it("日本時間の月曜0時台（UTCではまだ日曜）でも月曜として扱う", () => {
    const r = getBusinessWeek(jst("2026-12-14T00:30:00"));
    expect(r.todayIndex).toBe(0);
    expect(r.dates[0]).toBe("2026-12-14");
  });

  it("土日は次の週の月〜金を返し、今日の位置は null", () => {
    for (const day of ["2026-12-19T10:00:00", "2026-12-20T23:59:00"]) {
      const r = getBusinessWeek(jst(day));
      expect(r.dates[0]).toBe("2026-12-21");
      expect(r.dates[4]).toBe("2026-12-25");
      expect(r.todayIndex).toBeNull();
    }
  });

  it("月をまたぐ週も正しく並べる", () => {
    expect(getBusinessWeek(jst("2026-12-31T09:00:00")).dates).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
    ]);
  });
});

describe("buildWeek", () => {
  it("日付とスポットごとに出店を振り分け、ない日は null にする", () => {
    const week = buildWeek(
      jst("2026-12-15T12:00:00"),
      [{ id: "A", name: "広場", lat: 1, lng: 2 }],
      [
        {
          id: 1,
          date: "2026-12-14",
          spotId: "A",
          menu: "タコライス",
          carName: "ワゴン",
          price: "900円",
          hours: null,
          photoUrl: "javascript:alert(1)",
        },
        {
          id: 2,
          date: "2026-12-15",
          spotId: "B",
          menu: "ガパオ",
          carName: "屋台",
          price: null,
          hours: null,
          photoUrl: null,
        },
      ],
    );
    expect(week.todayIndex).toBe(1);
    expect(week.spots).toEqual([
      { id: "A", name: "広場", lat: 1, lng: 2 },
      { id: "B", name: "場所は準備中", lat: null, lng: null },
    ]);
    expect(week.days[0].entries.A?.menu).toBe("タコライス");
    expect(week.days[0].entries.A?.photoUrl).toBeNull();
    expect(week.days[0].entries.B).toBeNull();
    expect(week.days[1]).toMatchObject({ weekday: "火", isToday: true });
    expect(week.days[1].entries.B?.menu).toBe("ガパオ");
  });
});
