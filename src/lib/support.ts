export const SUPPORT_URL = "https://buymeamalt.com/@protosan";
export const SUPPORT_STORAGE_KEY = "kks:support-card-shown";

export type SupportStorage = Pick<Storage, "getItem" | "setItem">;

const BOT_UA =
  /bot|crawler|spider|crawling|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|pinterest|vkshare|w3c_validator|lighthouse|pagespeed|headless/i;

/**
 * The card is a user-action reward, so automation must never see it. Googlebot
 * renders the page without clicking, but this also covers scripted browsers.
 */
export function isAutomation(): boolean {
  if (typeof navigator === "undefined") return true;
  return navigator.webdriver === true || BOT_UA.test(navigator.userAgent);
}

/** Do not interrupt someone typing a clue or a digit, including mobile keyboards. */
export function isTypingTarget(target: Element | null): boolean {
  if (!target) return false;
  const element = target as HTMLElement;
  return (
    element.tagName === "INPUT" ||
    element.tagName === "TEXTAREA" ||
    element.tagName === "SELECT" ||
    element.isContentEditable === true
  );
}

/**
 * One-per-session gate. Session storage is the only persistence: no cookies,
 * no localStorage. A storage failure degrades to an in-memory flag, so the
 * card is still shown at most once per page life.
 */
export class SupportGate {
  private shown = false;

  constructor(private readonly storage: SupportStorage | null) {}

  static fromWindow(): SupportGate {
    if (typeof window === "undefined") return new SupportGate(null);
    try {
      return new SupportGate(window.sessionStorage);
    } catch {
      return new SupportGate(null);
    }
  }

  private persisted(): boolean {
    try {
      return this.storage?.getItem(SUPPORT_STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  }

  private persist(): void {
    try {
      this.storage?.setItem(SUPPORT_STORAGE_KEY, "1");
    } catch {
      // Private mode: the in-memory flag still enforces once per page.
    }
  }

  /** True only for the first request in this session. */
  request(): boolean {
    if (this.shown || this.persisted()) return false;
    this.shown = true;
    this.persist();
    return true;
  }

  dismiss(): void {
    this.shown = true;
    this.persist();
  }
}
