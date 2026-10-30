import "server-only";
import { getApiData } from "@/data/http/client";

export type CommitteeTeamDto = {
  id: string;
  name: string;
  members: { id: string; name: string; type: "LEADER" | "MEMBER" }[];
};

export function fetchCommitteeTeams() {
  return getApiData<CommitteeTeamDto[]>("/committee-teams");
}
