const MANUS_API_BASE = "https://api.manus.im/v1";

export async function startManusTask(
  apiKey: string,
  prompt: string,
): Promise<string> {
  const res = await fetch(`${MANUS_API_BASE}/tasks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      API_KEY: apiKey,
    },
    body: JSON.stringify({ prompt }),
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => "");
    throw new Error(
      `Manus API Fehler (${res.status}): ${errorText || "Unbekannter Fehler"}`,
    );
  }

  const data = await res.json();
  return data.task_id;
}

export async function getManusTaskStatus(
  apiKey: string,
  taskId: string,
): Promise<{ status: string; output?: string }> {
  const res = await fetch(`${MANUS_API_BASE}/tasks/${taskId}`, {
    headers: {
      API_KEY: apiKey,
    },
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => "");
    throw new Error(
      `Manus Polling Fehler (${res.status}): ${errorText || "Unbekannter Fehler"}`,
    );
  }

  return res.json();
}
