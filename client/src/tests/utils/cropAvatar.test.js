import { afterEach, describe, expect, it, vi } from "vitest";
import { createCroppedAvatar } from "../../utils/cropAvatar";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("createCroppedAvatar", () => {
  it("renders the selected square area into a 512px JPEG avatar", async () => {
    const context = {
      fillRect: vi.fn(),
      drawImage: vi.fn(),
    };
    const blob = new Blob(["cropped"], { type: "image/jpeg" });
    const canvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => context),
      toBlob: vi.fn((callback) => callback(blob)),
    };
    const createElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tagName, options) =>
      tagName === "canvas" ? canvas : createElement(tagName, options)
    );

    class MockImage {
      set src(value) {
        this.url = value;
        this.onload();
      }
    }

    vi.stubGlobal("Image", MockImage);
    const crop = { x: 10, y: 20, width: 300, height: 300 };

    await expect(createCroppedAvatar("blob:profile", crop)).resolves.toBe(blob);

    expect(canvas.width).toBe(512);
    expect(canvas.height).toBe(512);
    expect(context.drawImage).toHaveBeenCalledWith(
      expect.objectContaining({ url: "blob:profile" }),
      10,
      20,
      300,
      300,
      0,
      0,
      512,
      512
    );
    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), "image/jpeg", 0.9);
  });
});
