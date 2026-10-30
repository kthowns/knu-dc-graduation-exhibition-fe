import "server-only";
import { fetchCommitteeTeams } from "@/data/datasources/committees";
import type { CommitteeTeam } from "@/types/about";

export async function getCommitteeTeams(): Promise<CommitteeTeam[]> {
  const teams = await fetchCommitteeTeams();
  if (!Array.isArray(teams)) throw new Error("Invalid committee teams response");
  return teams.map((team) => ({
    id: team.id,
    name: team.name,
    members: team.members.map((member) => ({
      id: member.id,
      name: member.name,
      type: member.type,
    })),
  }));
}
