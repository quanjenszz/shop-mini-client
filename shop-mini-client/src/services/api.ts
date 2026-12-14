export type ApiIssue = {
  field: string;
  message: string;
};

export class ApiError extends Error {
  readonly status: number;
  readonly issues: readonly ApiIssue[];

  constructor(status: number, message: string, issues: readonly ApiIssue[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.issues = issues;
  }
}

function isApiIssue(value: unknown): value is ApiIssue {
  return (
    typeof value === "object" &&
    value !== null &&
    "field" in value &&
    typeof value.field === "string" &&
    "message" in value &&
    typeof value.message === "string"
  );
}

export async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, options);
  } catch (error) {
    if (options?.signal?.aborted) throw error;
    throw new Error("Không kết nối được API ShopMini. Vui lòng kiểm tra máy chủ.", { cause: error });
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    if (options?.signal?.aborted) throw error;
    if (response.ok) {
      throw new Error("API ShopMini trả về dữ liệu không đúng định dạng.", { cause: error });
    }
  }

  if (!response.ok) {
    let message = `Yêu cầu thất bại (mã ${response.status}).`;
    let issues: ApiIssue[] = [];
    if (typeof body === "object" && body !== null) {
      if ("message" in body && typeof body.message === "string" && body.message.trim()) {
        message = body.message;
      }
      if ("errors" in body && Array.isArray(body.errors)) {
        issues = body.errors.filter(isApiIssue);
      }
    }
    throw new ApiError(response.status, message, issues);
  }

  return body as T;
}
