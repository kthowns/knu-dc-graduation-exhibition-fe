import { connection } from "next/server";
import { getProfessors, getCommitteeTeams, type Professor, type CommitteeTeam } from "../../lib/about-api";

export function SectionStatus({ children }: { children: React.ReactNode }) {
  return <p className="about-data-status" role="status">{children}</p>;
}

function ProfessorCard({ professor }: { professor: Professor }) {
  const isExternal = professor.labAddress.trim() === "없음";
  const majors = [professor.primaryMajor, professor.secondaryMajor].filter(Boolean).join(", ");

  return (
    <article className="about-professor">
      <h3>{professor.name} 교수님</h3>
      {majors && <p className="about-professor-field">{`// ${majors}`}</p>}
      {isExternal ? (
        <p className="about-professor-external">외래교수님</p>
      ) : (
        <div className="about-professor-contact">
          <p>{professor.campus}<br />{professor.labAddress}</p>
          {professor.contacts.map((contact) => {
            if (contact.contactType === "EMAIL") {
              return <a key={contact.id} href={`mailto:${contact.contactValue}`}>{contact.contactValue}</a>;
            }
            if (contact.contactType === "PHONE") {
              return <a key={contact.id} href={`tel:${contact.contactValue}`}>{contact.contactValue}</a>;
            }
            return <p key={contact.id}>{contact.contactValue}</p>;
          })}
        </div>
      )}
    </article>
  );
}

export async function FacultyContent() {
  // 빌드 시 백엔드 연결이나 환경변수 없이 정적 화면을 생성한다.
  await connection();
  let professors: Professor[];
  try {
    professors = await getProfessors();
  } catch (error) {
    console.error("Failed to load About professors", error);
    return <SectionStatus>지도교수 정보를 불러오지 못했습니다. 잠시 후 다시 방문해 주세요.</SectionStatus>;
  }
  if (professors.length === 0) return <SectionStatus>등록된 지도교수가 없습니다.</SectionStatus>;

  const sortedProfessors = [...professors].sort((first, second) => first.priority - second.priority);
  return (
    <div className="about-faculty-grid">
      {sortedProfessors.map((professor) => <ProfessorCard key={professor.id} professor={professor} />)}
    </div>
  );
}

export async function CommitteeContent() {
  await connection();
  let teams: CommitteeTeam[];
  try {
    teams = await getCommitteeTeams();
  } catch (error) {
    console.error("Failed to load About committee teams", error);
    return <SectionStatus>졸업준비위원회 정보를 불러오지 못했습니다. 잠시 후 다시 방문해 주세요.</SectionStatus>;
  }
  if (teams.length === 0) return <SectionStatus>등록된 졸업준비위원회가 없습니다.</SectionStatus>;
  return (
    <div className="about-teams">
      {teams.map((team) => (
        <section className="about-team" key={team.id} aria-label={team.name}>
          <h3>{team.name}</h3>
          {team.members.length === 0 ? <p>등록된 팀원이 없습니다.</p> : (
            <ul>{team.members.map((member) => <li key={member.id}>{member.name}</li>)}</ul>
          )}
        </section>
      ))}
    </div>
  );
}
