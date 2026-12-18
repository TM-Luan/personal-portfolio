export interface ApiProblemResponse {
  title?: string;
  detail?: string;
  errors?: Record<string, string[]>;
}

export async function readApiError(response: Response, fallback: string): Promise<string> {
  try {
    const data = (await response.json()) as ApiProblemResponse;
    if (data.errors) {
      const firstField = Object.values(data.errors).find((msgs) => msgs.length > 0);
      if (firstField?.[0]) {
        return firstField[0];
      }
    }
    return data.detail || data.title || fallback;
  } catch {
    return fallback;
  }
}
