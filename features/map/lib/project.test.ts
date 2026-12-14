import { describe, expect, it } from "vitest";
import { createProjector, PIN_AREA } from "./project";

describe("createProjector", () => {
  const project = createProjector([
    { lat: 35.68, lng: 139.7 },
    { lat: 35.66, lng: 139.72 },
  ]);

  it("北西の端は左上、南東の端は右下に来る", () => {
    expect(project({ lat: 35.68, lng: 139.7 })).toMatchObject({
      x: PIN_AREA.left,
      y: PIN_AREA.top,
    });
    const se = project({ lat: 35.66, lng: 139.72 });
    expect(se.x).toBeCloseTo(PIN_AREA.right);
    expect(se.y).toBeCloseTo(PIN_AREA.bottom);
  });

  it("右側の点は名札を左に出す", () => {
    expect(project({ lat: 35.66, lng: 139.72 }).side).toBe("left");
    expect(project({ lat: 35.68, lng: 139.7 }).side).toBe("right");
  });

  it("点が1つでも割り算で壊れない", () => {
    const one = createProjector([{ lat: 35.67, lng: 139.7 }]);
    const p = one({ lat: 35.67, lng: 139.7 });
    expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
  });
});
