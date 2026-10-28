import "server-only";

type ApiResponse<T> = { message: string; data: T };
type PageResponse<T> = { content: T[]; hasNext: boolean };

export type Professor = {
  id: string;
  name: string;
  priority: number;
  campus: string;
  labAddress: string;
  primaryMajor: string | null;
  secondaryMajor: string | null;
  contacts: {
    id: string;
    contactType: "PHONE" | "EMAIL" | "INSTAGRAM";
    contactValue: string;
  }[];
};

export type CommitteeTeam = {
  id: string;
  name: string;
  members: { id: string; name: string; type: "LEADER" | "MEMBER" }[];
};

async function getApiData<T>(path: string): Promise<T> {
  const baseUrl = process.env.API_BASE_URL?.trim().replace(/\/+$/, "");
  if (!baseUrl) throw new Error("API_BASE_URL is not configured");

  const response = await fetch(`${baseUrl}/api/v1${path}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`About API request failed: ${response.status}`);

  const body: ApiResponse<T> = await response.json();
  if (!body || body.data === undefined || body.data === null) {
    throw new Error("About API response is missing data");
  }
  return body.data;
}

export async function getProfessors(): Promise<Professor[]> {
  const professors: Professor[] = [];
  let page = 0;
  while (true) {
    const result = await getApiData<PageResponse<Professor>>(`/professors?page=${page}&size=100`);
    if (!Array.isArray(result.content) || typeof result.hasNext !== "boolean") {
      throw new Error("Invalid professors page response");
    }
    professors.push(...result.content);
    if (!result.hasNext) return professors;
    if (result.content.length === 0) throw new Error("Empty professors page with hasNext=true");
    page += 1;
  }
}

export async function getCommitteeTeams(): Promise<CommitteeTeam[]> {
  const teams = await getApiData<CommitteeTeam[]>("/committee-teams");
  if (!Array.isArray(teams)) throw new Error("Invalid committee teams response");
  return teams;
}
