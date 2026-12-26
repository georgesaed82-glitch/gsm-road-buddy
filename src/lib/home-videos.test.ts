import { describe, expect, it } from "vitest";
import { HOME_VIDEO_SLOTS, selectHomeVideoSlots } from "./home-videos";
import { MINOR_MAJOR_VIDEO } from "./gsm-videos";

const ids = (slots: ReturnType<typeof selectHomeVideoSlots>) => slots.map((s) => s.kind === "video" ? s.video.id : null);
describe("Home final video selection", () => {
  it("shows the three highest-viewed screenshot-matched originals, not the older corridor preview", () => {
    expect(ids(HOME_VIDEO_SLOTS)).toEqual(["7720677467043679510", "7721363804575091971", "7721497493439040790"]);
  });
  it("ranks only the owner's six, ignoring a more popular unrelated account post", () => {
    expect(ids(selectHomeVideoSlots({ "7696620494983826710": 9999999 }))).toEqual(ids(HOME_VIDEO_SLOTS));
  });
  it("accepts newer verified figures and updates the top three, including decreases", () => {
    expect(ids(selectHomeVideoSlots({ "7723253166040419617": 12000, "7720677467043679510": 100 }))).toEqual(["7723253166040419617", "7721363804575091971", "7721497493439040790"]);
  });
  it("lets only the confirmed minor-to-major-road post displace the close third-place film on fresh views", () => {
    expect(MINOR_MAJOR_VIDEO.id).toBe("7721101729579715862");
    expect(ids(selectHomeVideoSlots({ "7721101729579715862": 3522 }))).toEqual(["7720677467043679510", "7721363804575091971", "7721101729579715862"]);
  });
  it("ignores invalid unverified counts instead of promoting them", () => {
    expect(ids(selectHomeVideoSlots({ "7723253166040419617": Number.NaN, "7723734854558420263": -1 }))).toEqual(ids(HOME_VIDEO_SLOTS));
  });
});
