jest.mock("axios", () => ({ get: jest.fn() }));
import { stateOf } from "./NewsnEvents";

const at = (iso) => jest.useFakeTimers().setSystemTime(new Date(iso));
const item = (type, startDate, endDate) => ({ type, startDate, endDate });
afterEach(() => jest.useRealTimers());

test("events: upcoming, today, happening now, ended", () => {
  at("2026-09-29T10:00:00");
  expect(stateOf(item("event", "2026-09-30T00:00:00Z"))[0]).toBe("Upcoming");
  at("2026-09-30T23:30:00");
  expect(stateOf(item("event", "2026-09-30T00:00:00Z"))[0]).toBe("Today");
  expect(stateOf(item("event", "2026-09-29T00:00:00Z", "2026-10-01T00:00:00Z"))[0]).toBe("Happening now");
  at("2026-10-01T08:00:00");
  expect(stateOf(item("event", "2026-09-30T00:00:00Z"))[0]).toBe("Ended");
});

test("periods: opens, open until, closed; a one-day announcement has no label", () => {
  const registration = item("announcement", "2026-09-01T00:00:00Z", "2026-10-31T00:00:00Z");
  at("2026-08-20T12:00:00");
  expect(stateOf(registration)[0]).toBe("Opens 1 Sept 2026");
  at("2026-10-31T12:00:00");
  expect(stateOf(registration)[0]).toBe("Open until 31 Oct 2026");
  at("2026-11-01T12:00:00");
  expect(stateOf(registration)[0]).toBe("Closed");
  expect(stateOf(item("announcement", "2026-11-01T00:00:00Z"))).toBeNull();
});
