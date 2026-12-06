import { connection } from "next/server";
import { Suspense } from "react";
import { generateRoster } from "@/application/generate-roster";
import type { Reason } from "@/domain/rules";
import type { Assignment, UnfilledShift } from "@/domain/scheduler";
import { getPrisma } from "@/infrastructure/db/client";
import { prismaRosterRepository } from "@/infrastructure/db/prisma-roster-repository";
import { Badge, Card, DataTable, formatWeekMinute, PageHeader, StatTile } from "@ui/index";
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
      <PageHeader
        eyebrow="Roster planner · Mon–Sun"
        title="Weekly roster"
        subtitle="A shift is assigned only when every rule holds: availability, role, 10 hours' rest and weekly hours. Otherwise it is listed as unfilled with the reasons, never guessed."
        meta="Seeded sample data · built per request"
      />
      <Suspense fallback={<p className={styles.loading}>Building roster…</p>}>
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
  const shiftById = new Map(roster.shifts.map((s) => [s.id, s]));
  const shiftOf = (row: { shiftId: string }) => shiftById.get(row.shiftId)!;
  const byStart = (a: { shiftId: string }, b: { shiftId: string }) => shiftOf(a).startMinute - shiftOf(b).startMinute;
  const day = (row: { shiftId: string }) => formatWeekMinute(shiftOf(row).startMinute).slice(0, 3);
  const time = (row: { shiftId: string }) =>
    `${formatWeekMinute(shiftOf(row).startMinute).slice(4)}–${formatWeekMinute(shiftOf(row).endMinute).slice(4)}`;
  const role = (row: { shiftId: string }) => roleName.get(shiftOf(row).roleId);

  const total = roster.shifts.length;
  const filled = roster.assignments.length;
  const fillRate = total === 0 ? 100 : Math.round((filled / total) * 100);

  return (
    <>
      <dl className={styles.stats} aria-label="Roster summary">
        <StatTile label="Shifts" value={total} hint="this week" tone="primary" />
        <StatTile label="Filled" value={filled} hint={`${fillRate}% fill rate`} tone="success" />
        <StatTile label="Unfilled" value={roster.unfilled.length} hint="need attention" tone="danger" />
        <StatTile label="Staff" value={roster.staff.length} hint={`${roster.roles.length} roles`} />
      </dl>

      <Card
        title="Unfilled shifts"
        description={`Nobody met every rule. Counts show how many of the ${roster.staff.length} staff failed each rule.`}
        actions={<Badge tone={roster.unfilled.length ? "danger" : "success"}>{roster.unfilled.length} unfilled</Badge>}
      >
        <DataTable<UnfilledShift>
          caption="Unfilled shifts with reasons"
          rows={[...roster.unfilled].sort(byStart)}
          rowKey={(u) => u.shiftId}
          empty="Every shift is filled."
          columns={[
            { header: "Day", cell: (u) => <span className={styles.day}>{day(u)}</span> },
            { header: "Time", cell: time, numeric: true },
            { header: "Role", cell: role },
            {
              header: "Why nobody qualified",
              cell: (u) => (
                <span className={styles.reasons}>
                  {(Object.entries(u.reasons) as [Reason, number][])
                    .filter(([, count]) => count > 0)
                    .map(([reason, count]) => (
                      <Badge key={reason} tone="danger">
                        {REASON_LABEL[reason]} · {count}
                      </Badge>
                    ))}
                </span>
              ),
            },
          ]}
        />
      </Card>

      <Card
        title="Assigned shifts"
        description="Each assignment passed all four rules."
        actions={<Badge tone="success">{filled} assigned</Badge>}
      >
        <DataTable<Assignment>
          caption="Assigned shifts"
          rows={[...roster.assignments].sort(byStart)}
          rowKey={(a) => a.shiftId}
          empty="No shifts could be assigned."
          columns={[
            { header: "Day", cell: (a) => <span className={styles.day}>{day(a)}</span> },
            { header: "Time", cell: time, numeric: true },
            { header: "Role", cell: (a) => <span className={styles.muted}>{role(a)}</span> },
            { header: "Staff", cell: (a) => staffName.get(a.staffId) },
          ]}
        />
      </Card>
    </>
  );
}
