export type Professor = {
  id: string;
  name: string;
  priority: number;
  campus: string;
  labAddress: string;
  majors: string;
  isExternal: boolean;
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
