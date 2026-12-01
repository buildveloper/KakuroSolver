declare global {
  interface Window {
    Paddle?: {
      Environment: { set: (env: "sandbox" | "production") => void };
      Initialize: (config: {
        token: string;
        eventCallback?: (event: unknown) => void;
      }) => void;
      Checkout: {
        open: (options: {
          items: { priceId: string; quantity: number }[];
          customer?: { email?: string };
          settings?: Record<string, unknown>;
          customData?: Record<string, string>;
        }) => void;
      };
    };
  }
}

const PADDLE_SRC = "https://cdn.paddle.com/paddle/v2/paddle.js";
let loading: Promise<void> | null = null;

/**
 * Paddle.js is loaded on demand — never on first paint — so the solver page
 * stays fast for users who never open checkout.
 */
export function loadPaddle(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.Paddle) return Promise.resolve();
  if (loading) return loading;

  const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;
  if (!token) return Promise.reject(new Error("PADDLE_NOT_CONFIGURED"));

  loading = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${PADDLE_SRC}"]`,
    );

    const init = () => {
      if (!window.Paddle) {
        reject(new Error("PADDLE_UNAVAILABLE"));
        return;
      }
      // Production is Paddle.js's default. Calling Environment.set("production")
      // is not supported, so only switch when explicitly in sandbox.
      if (process.env.NEXT_PUBLIC_PADDLE_ENV !== "production") {
        window.Paddle.Environment.set("sandbox");
      }
      window.Paddle.Initialize({ token });
      resolve();
    };

    if (existing) {
      existing.addEventListener("load", init);
      return;
    }

    const script = document.createElement("script");
    script.src = PADDLE_SRC;
    script.async = true;
    script.onload = init;
    script.onerror = () => reject(new Error("PADDLE_LOAD_FAILED"));
    document.head.appendChild(script);
  });

  return loading;
}

export async function openCheckout(
  interval: "monthly" | "yearly",
  options: { email?: string; authUserId?: string; locale?: string } = {},
): Promise<void> {
  await loadPaddle();

  const priceId =
    interval === "monthly"
      ? process.env.NEXT_PUBLIC_PADDLE_PRICE_MONTHLY
      : process.env.NEXT_PUBLIC_PADDLE_PRICE_YEARLY;

  if (!priceId) throw new Error("PRICE_NOT_CONFIGURED");
  if (!window.Paddle) throw new Error("PADDLE_UNAVAILABLE");

  window.Paddle.Checkout.open({
    items: [{ priceId, quantity: 1 }],
    ...(options.email ? { customer: { email: options.email } } : {}),
    ...(options.authUserId
      ? { customData: { authUserId: options.authUserId } }
      : {}),
    ...(options.locale ? { settings: { locale: options.locale } } : {}),
  });
}

export {};
