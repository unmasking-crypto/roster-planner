import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { generateRoster } from "@/application/generate-roster";
import type { Reason } from "@/domain/rules";
import { filterRoster } from "@/application/filter-roster";
import { roleCoverage, type RoleCoverage } from "@/application/role-coverage";
import {
  staffUtilisation,
  type StaffUtilisation,
} from "@/application/staff-utilisation";
import { weekColumns, type DayKey } from "@/application/week-columns";
import type { Assignment, Candidate, UnfilledShift } from "@/domain/scheduler";
import { getPrisma } from "@/infrastructure/db/client";
import { prismaRosterRepository } from "@/infrastructure/db/prisma-roster-repository";
import {
  AppShell,
  Badge,
  Card,
  DataTable,
  formatWeekMinute,
  Meter,
  PageHeader,
  ShiftBlock,
  StatTile,
  WeekGrid,
} from "@ui/index";
import { parseFilters, type FilterName } from "./filters";
import styles from "./page.module.css";

const DAY_NAME: Record<DayKey, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

const RESET_TEXT = (reset: FilterName[]) =>
  `Ignored an unrecognised ${reset.join(" and ")} filter; showing ${reset.length > 1 ? "all days and roles" : reset[0] === "day" ? "all days" : "all roles"}.`;

const NAV = [
  { href: "#week", label: "Week" },
  { href: "#unfilled", label: "Unfilled" },
  { href: "#staff", label: "Staff" },
  { href: "#coverage", label: "Coverage" },
  { href: "#assigned", label: "Assigned" },
];

const hours = (minutes: number) => `${Math.round((minutes / 60) * 10) / 10}h`;

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <AppShell product="Roster Planner" nav={NAV}>
      <main className={styles.main}>
        <PageHeader
          eyebrow="Roster planner · Mon–Sun"
          title="Weekly roster"
          subtitle="A shift is assigned only when every rule holds: availability, role, 10 hours' rest and weekly hours. Otherwise it is listed as unfilled with the reasons, never guessed."
          meta="Seeded sample data · built per request"
        />
        <Suspense fallback={<p className={styles.loading}>Building roster…</p>}>
          <Roster searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}

async function Roster({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  await connection(); // the roster is computed per request from live data (ADR 0004)
  const full = await generateRoster(prismaRosterRepository(getPrisma()));
  const { filter, reset } = parseFilters(
    await searchParams,
    full.roles.map((r) => r.id),
  );
  // Lists and KPIs follow the filter; staff and coverage stay whole-week so capacity isn't misread.
  const roster = filterRoster(full, filter);
  const staffName = new Map(full.staff.map((s) => [s.id, s.name]));
  const roleName = new Map(full.roles.map((r) => [r.id, r.name]));
  const shiftById = new Map(full.shifts.map((s) => [s.id, s]));
  const shiftOf = (row: { shiftId: string }) => shiftById.get(row.shiftId)!;
  const byStart = (a: { shiftId: string }, b: { shiftId: string }) =>
    shiftOf(a).startMinute - shiftOf(b).startMinute;
  const day = (row: { shiftId: string }) =>
    formatWeekMinute(shiftOf(row).startMinute).slice(0, 3);
  const time = (row: { shiftId: string }) =>
    `${formatWeekMinute(shiftOf(row).startMinute).slice(4)}–${formatWeekMinute(shiftOf(row).endMinute).slice(4)}`;
  const role = (row: { shiftId: string }) => roleName.get(shiftOf(row).roleId);

  const span = (s: { startMinute: number; endMinute: number }) =>
    `${formatWeekMinute(s.startMinute)}–${formatWeekMinute(s.endMinute).slice(4)}`;
  const maxMinutes = new Map(
    roster.staff.map((s) => [s.id, s.maxWeeklyMinutes]),
  );

  /** Plain-language blocker for one candidate, e.g. "on Tue 15:00–23:00, needs 10h rest". */
  const blocker = (u: UnfilledShift, c: Candidate, reason: Reason): string => {
    if (reason === "NOT_AVAILABLE") return "not available then";
    if (reason === "INSUFFICIENT_REST")
      return `working ${span(shiftById.get(c.restConflictShiftId!)!)}, needs 10h rest`;
    if (reason === "WEEKLY_HOURS_EXCEEDED")
      return `${hours(c.assignedMinutes)} of ${hours(maxMinutes.get(c.staffId)!)} used, shift adds ${hours(shiftOf(u).endMinute - shiftOf(u).startMinute)}`;
    return "missing role";
  };

  const total = roster.shifts.length;
  const filled = roster.assignments.length;
  const fillRate = total === 0 ? 100 : Math.round((filled / total) * 100);

  return (
    <>
      <form className={styles.filters} method="get" aria-label="Filter shifts">
        <label className={styles.field}>
          <span>Day</span>
          <select name="day" defaultValue={filter.day ?? ""}>
            <option value="">All days</option>
            {(Object.keys(DAY_NAME) as DayKey[]).map((d) => (
              <option key={d} value={d}>
                {DAY_NAME[d]}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span>Role</span>
          <select name="role" defaultValue={filter.roleId ?? ""}>
            <option value="">All roles</option>
            {full.roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
        <button className={styles.apply} type="submit">
          Apply
        </button>
        {(filter.day || filter.roleId) && (
          <Link className={styles.clear} href="/">
            Clear filters
          </Link>
        )}
      </form>
      {reset.length > 0 && (
        <p className={styles.notice} role="status">
          {RESET_TEXT(reset)}
        </p>
      )}

      <dl className={styles.stats} aria-label="Roster summary">
        <StatTile
          label="Shifts"
          value={total}
          hint="this week"
          tone="primary"
        />
        <StatTile
          label="Filled"
          value={filled}
          hint={`${fillRate}% fill rate`}
          tone="success"
        />
        <StatTile
          label="Unfilled"
          value={roster.unfilled.length}
          hint="need attention"
          tone="danger"
        />
        <StatTile
          label="Staff"
          value={full.staff.length}
          hint={`${full.roles.length} roles`}
        />
      </dl>

      <Card
        id="week"
        title="Week at a glance"
        description="Every shift by day. Green is filled; red is unfilled. Select a red shift to see why."
      >
        <WeekGrid
          label="Shifts by day"
          columns={weekColumns(roster).map((col) => ({
            key: col.day,
            heading: DAY_NAME[col.day],
            children:
              col.blocks.length === 0 ? (
                <span className={styles.muted}>No shifts</span>
              ) : (
                col.blocks.map((b) => {
                  const t = `${formatWeekMinute(b.startMinute).slice(4)}–${formatWeekMinute(b.endMinute).slice(4)}`;
                  return b.staffName ? (
                    <ShiftBlock
                      key={b.shiftId}
                      tone="success"
                      time={t}
                      title={b.staffName}
                      detail={b.roleName}
                    />
                  ) : (
                    <ShiftBlock
                      key={b.shiftId}
                      tone="danger"
                      time={t}
                      title={b.roleName}
                      detail="Unfilled"
                      href={`#shift-${b.shiftId}`}
                    />
                  );
                })
              ),
          }))}
        />
      </Card>

      <Card
        id="unfilled"
        title="Unfilled shifts"
        description="For each shift: the staff who hold the role, and exactly what stopped each of them."
        actions={
          <Badge tone={roster.unfilled.length ? "danger" : "success"}>
            {roster.unfilled.length} unfilled
          </Badge>
        }
      >
        <DataTable<UnfilledShift>
          caption="Unfilled shifts with reasons"
          rows={[...roster.unfilled].sort(byStart)}
          rowKey={(u) => u.shiftId}
          rowId={(u) => `shift-${u.shiftId}`}
          empty="Every shift is filled."
          columns={[
            {
              header: "Day",
              cell: (u) => <span className={styles.day}>{day(u)}</span>,
            },
            { header: "Time", cell: time, numeric: true },
            { header: "Role", cell: role },
            {
              header: "Who could have taken it, and why not",
              cell: (u) =>
                u.candidates.length === 0 ? (
                  <Badge tone="danger">No staff hold the {role(u)} role</Badge>
                ) : (
                  <ul className={styles.candidates}>
                    {u.candidates.map((c) => (
                      <li key={c.staffId}>
                        <strong>{staffName.get(c.staffId)}</strong>{" "}
                        <span className={styles.muted}>
                          {c.reasons.map((r) => blocker(u, c, r)).join("; ")}
                        </span>
                      </li>
                    ))}
                  </ul>
                ),
            },
          ]}
        />
      </Card>

      <Card
        id="staff"
        title="Staff"
        description="Hours assigned against each person's weekly cap; spare capacity shows who could absorb more."
      >
        <DataTable<StaffUtilisation>
          caption="Staff utilisation"
          rows={staffUtilisation(full)}
          rowKey={(p) => p.staffId}
          empty="No staff."
          columns={[
            {
              header: "Name",
              cell: (p) => <span className={styles.day}>{p.name}</span>,
            },
            {
              header: "Roles",
              cell: (p) => (
                <span className={styles.muted}>{p.roles.join(", ")}</span>
              ),
            },
            { header: "Shifts", cell: (p) => p.shifts, numeric: true },
            {
              header: "Hours vs cap",
              cell: (p) => (
                <Meter
                  label={`${p.name} hours`}
                  value={p.assignedMinutes}
                  max={p.maxMinutes}
                  valueText={`${hours(p.assignedMinutes)} / ${hours(p.maxMinutes)}`}
                  tone={
                    p.assignedMinutes >= p.maxMinutes ? "danger" : "success"
                  }
                />
              ),
            },
          ]}
        />
      </Card>

      <Card
        id="coverage"
        title="Coverage by role"
        description="Where demand outruns the staff who can cover it."
      >
        <DataTable<RoleCoverage>
          caption="Coverage by role"
          rows={roleCoverage(full)}
          rowKey={(r) => r.roleId}
          empty="No roles."
          columns={[
            {
              header: "Role",
              cell: (r) => <span className={styles.day}>{r.name}</span>,
            },
            { header: "Staff with role", cell: (r) => r.staff, numeric: true },
            {
              header: "Filled of shifts",
              cell: (r) => (
                <Meter
                  label={`${r.name} shifts filled`}
                  value={r.filled}
                  max={r.shifts}
                  valueText={`${r.filled} / ${r.shifts}`}
                  tone={r.filled === r.shifts ? "success" : "danger"}
                />
              ),
            },
            {
              header: "Status",
              cell: (r) =>
                r.filled === r.shifts ? (
                  <Badge tone="success">Covered</Badge>
                ) : (
                  <Badge tone="danger">{r.shifts - r.filled} short</Badge>
                ),
            },
          ]}
        />
      </Card>

      <Card
        id="assigned"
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
            {
              header: "Day",
              cell: (a) => <span className={styles.day}>{day(a)}</span>,
            },
            { header: "Time", cell: time, numeric: true },
            {
              header: "Role",
              cell: (a) => <span className={styles.muted}>{role(a)}</span>,
            },
            { header: "Staff", cell: (a) => staffName.get(a.staffId) },
          ]}
        />
      </Card>
    </>
  );
}
