import { connection } from "next/server";
import { Suspense } from "react";
import { generateRoster } from "@/application/generate-roster";
import type { Reason } from "@/domain/rules";
import { getPrisma } from "@/infrastructure/db/client";
import { prismaRosterRepository } from "@/infrastructure/db/prisma-roster-repository";
import { Badge, formatWeekMinute } from "@ui/index";
import styles from "./page.module.css";

const REASON_LABEL: Record<Reason, string> = {
  NOT_AVAILABLE: "Not available",
  MISSING_ROLE: "Missing role",
  INSUFFICIENT_REST: "Under 10h rest",
  WEEKLY_HOURS_EXCEEDED: "Over weekly hours",
};

export default function Home() {
  return (
    <main className={styles.main}>
      <h1>Weekly roster</h1>
      <p className={styles.lead}>
        Seeded fake staff and shifts. A shift is only assigned when every rule holds; otherwise it is listed as unfilled
        with how many staff failed each rule.
      </p>
      <Suspense fallback={<p>Building roster…</p>}>
        <Roster />
      </Suspense>
    </main>
  );
}

async function Roster() {
  await connection(); // the roster is computed per request from live data (ADR 0004)
  const roster = await generateRoster(prismaRosterRepository(getPrisma()));
  const staffName = new Map(roster.staff.map((s) => [s.id, s.name]));
  const roleName = new Map(roster.roles.map((r) => [r.id, r.name]));
  const shift = new Map(roster.shifts.map((s) => [s.id, s]));
  const byStart = (a: { shiftId: string }, b: { shiftId: string }) =>
    shift.get(a.shiftId)!.startMinute - shift.get(b.shiftId)!.startMinute;
  const when = (id: string) => `${formatWeekMinute(shift.get(id)!.startMinute)}–${formatWeekMinute(shift.get(id)!.endMinute).slice(4)}`;
  const role = (id: string) => roleName.get(shift.get(id)!.roleId);

  return (
    <>
      <p>
        <Badge tone="success">{roster.assignments.length} filled</Badge>{" "}
        <Badge tone="danger">{roster.unfilled.length} unfilled</Badge> of {roster.shifts.length} shifts
      </p>

      <section className={styles.section} aria-labelledby="unfilled">
        <h2 id="unfilled">Unfilled shifts</h2>
        {roster.unfilled.length === 0 ? (
          <p>Every shift is filled.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Shift</th>
                <th scope="col">Role</th>
                <th scope="col">Why nobody qualified (staff failing each rule)</th>
              </tr>
            </thead>
            <tbody>
              {[...roster.unfilled].sort(byStart).map((u) => (
                <tr key={u.shiftId}>
                  <td>{when(u.shiftId)}</td>
                  <td>{role(u.shiftId)}</td>
                  <td className={styles.reasons}>
                    {(Object.entries(u.reasons) as [Reason, number][])
                      .filter(([, count]) => count > 0)
                      .map(([reason, count]) => (
                        <Badge key={reason} tone="danger">
                          {REASON_LABEL[reason]}: {count}
                        </Badge>
                      ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className={styles.section} aria-labelledby="assigned">
        <h2 id="assigned">Assigned shifts</h2>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Shift</th>
              <th scope="col">Role</th>
              <th scope="col">Staff</th>
            </tr>
          </thead>
          <tbody>
            {[...roster.assignments].sort(byStart).map((a) => (
              <tr key={a.shiftId}>
                <td>{when(a.shiftId)}</td>
                <td>{role(a.shiftId)}</td>
                <td>{staffName.get(a.staffId)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
