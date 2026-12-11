import { describe, expect, it } from "vitest";
import {
  SUPPORT_STORAGE_KEY,
  SUPPORT_URL,
  SupportGate,
  isTypingTarget,
  type SupportStorage,
} from "@/lib/support";

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    dump: () => Object.fromEntries(values),
  } satisfies SupportStorage & { dump: () => Record<string, string> };
}

describe("support gate", () => {
  it("points at the configured support URL", () => {
    expect(SUPPORT_URL).toBe("https://buymeamalt.com/@protosan");
  });

  it("shows once and never again in the session", () => {
    const storage = memoryStorage();
    const gate = new SupportGate(storage);

    expect(gate.request()).toBe(true);
    expect(gate.request()).toBe(false);
    expect(storage.dump()[SUPPORT_STORAGE_KEY]).toBe("1");
  });

  it("respects a card already shown by an earlier page", () => {
    const gate = new SupportGate(memoryStorage({ [SUPPORT_STORAGE_KEY]: "1" }));
    expect(gate.request()).toBe(false);
  });

  it("keeps the card dismissed for the rest of the session", () => {
    const storage = memoryStorage();
    const gate = new SupportGate(storage);

    expect(gate.request()).toBe(true);
    gate.dismiss();
    expect(gate.request()).toBe(false);
    expect(storage.dump()[SUPPORT_STORAGE_KEY]).toBe("1");
  });

  it("still shows at most once when sessionStorage throws", () => {
    const throwing: SupportStorage = {
      getItem() {
        throw new Error("blocked");
      },
      setItem() {
        throw new Error("blocked");
      },
    };
    const gate = new SupportGate(throwing);

    expect(gate.request()).toBe(true);
    expect(gate.request()).toBe(false);
    expect(() => gate.dismiss()).not.toThrow();
    expect(gate.request()).toBe(false);
  });
});

describe("support typing guard", () => {
  it("recognises inputs, textareas, selects and contenteditable", () => {
    for (const tagName of ["INPUT", "TEXTAREA", "SELECT"]) {
      expect(isTypingTarget({ tagName } as unknown as Element)).toBe(true);
    }
    expect(isTypingTarget({ tagName: "DIV", isContentEditable: true } as unknown as Element)).toBe(
      true,
    );
    expect(isTypingTarget({ tagName: "BUTTON", isContentEditable: false } as unknown as Element)).toBe(
      false,
    );
    expect(isTypingTarget(null)).toBe(false);
  });
});
