const STATUS_DEFAULTS: Record<number, { type: string; title: string }> = {
  400: { type: "/problems/bad-request", title: "Bad Request" },
  401: { type: "/problems/unauthorized", title: "Unauthorized" },
  403: { type: "/problems/forbidden", title: "Forbidden" },
  404: { type: "/problems/not-found", title: "Not Found" },
  409: { type: "/problems/conflict", title: "Conflict" },
  422: { type: "/problems/unprocessable-entity", title: "Unprocessable Entity" },
  429: { type: "/problems/too-many-requests", title: "Too Many Requests" },
  500: { type: "/problems/internal-error", title: "Internal Server Error" },
  503: { type: "/problems/service-unavailable", title: "Service Unavailable" },
};

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly type: string;
  public readonly title: string;

  constructor(message: string, statusCode: number, type?: string, title?: string) {
    super(message);
    this.statusCode = statusCode;
    const defaults = STATUS_DEFAULTS[statusCode] ?? {
      type: "/problems/internal-error",
      title: "Internal Server Error",
    };
    this.type = type ?? defaults.type;
    this.title = title ?? defaults.title;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
