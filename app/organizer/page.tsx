"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import OpsShell, { OpsAlert, OpsPanel } from "@/components/ops/OpsShell";
import { PrimaryButton, SecondaryButton, SelectField, TextField } from "@/components/register/FormFields";
import { editionIdsFor } from "@/lib/auth";
import type { FixtureItem, ScheduleItem } from "@/lib/competition";
import {
    createAssignment,
    createFixture,
    createMealService,
    createSchedule,
    createStation,
    createVenue,
    inviteStaff,
    issueEntitlements,
    listMealServices,
    listOrganizerFixtures,
    listOrganizerSchedules,
    listStations,
    listVolunteers,
    publishSchedule,
    readEdition,
    recordResult,
    updateEdition,
    updateEventStatus,
    updateMealService,
    type Edition,
    type MealService,
    type Station,
    type VolunteerListItem,
} from "@/lib/staff";

export default function OrganizerPage() {
    return (
        <OpsShell title="Organizer" allowedRoles={["organizer"]}>
            <OrganizerConsole />
        </OpsShell>
    );
}

function toIso(localValue: string): string {
    return new Date(localValue).toISOString();
}

function OrganizerConsole() {
    const { account } = useAuth();
    const editionChoices = useMemo(() => (account ? editionIdsFor(account, "organizer") : []), [account]);
    const [editionId, setEditionId] = useState(editionChoices[0] ?? "");
    const [edition, setEdition] = useState<Edition | null>(null);
    const [opensAt, setOpensAt] = useState("");
    const [closesAt, setClosesAt] = useState("");
    const [meals, setMeals] = useState<MealService[]>([]);
    const [mealPeriod, setMealPeriod] = useState<"breakfast" | "lunch" | "dinner">("lunch");
    const [serviceDate, setServiceDate] = useState("");
    const [serviceKey, setServiceKey] = useState("lunch-day-1");
    const [stationName, setStationName] = useState("Counter 1");
    const [stationCode, setStationCode] = useState("C-1");
    const [stations, setStations] = useState<Station[]>([]);
    const [volunteers, setVolunteers] = useState<VolunteerListItem[]>([]);
    const [volunteerId, setVolunteerId] = useState("");
    const [assignmentStationId, setAssignmentStationId] = useState("");
    const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
    const [fixtures, setFixtures] = useState<FixtureItem[]>([]);
    const [eventId, setEventId] = useState("");
    const [venueName, setVenueName] = useState("Main ground");
    const [venueKey, setVenueKey] = useState("main-ground");
    const [scheduleTitle, setScheduleTitle] = useState("Opening session");
    const [scheduleKey, setScheduleKey] = useState("opening-session");
    const [startsAt, setStartsAt] = useState("");
    const [endsAt, setEndsAt] = useState("");
    const [sideAName, setSideAName] = useState("Team A");
    const [sideBName, setSideBName] = useState("Team B");
    const [sideAInstitution, setSideAInstitution] = useState("IIT Delhi");
    const [sideBInstitution, setSideBInstitution] = useState("IIT Bombay");
    const [inviteEmail, setInviteEmail] = useState("");
    const [inviteLink, setInviteLink] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!editionId && editionChoices[0]) setEditionId(editionChoices[0]);
    }, [editionChoices, editionId]);

    useEffect(() => {
        if (!editionId) return;
        let cancelled = false;
        (async () => {
            try {
                const nextMeals = await listMealServices(editionId);
                const nextStations = (await Promise.all(nextMeals.map((meal) => listStations(meal.mealServiceId)))).flat();
                if (cancelled) return;
                setMeals(nextMeals);
                setStations(nextStations);
                setAssignmentStationId(nextStations.find((station) => station.status === "active")?.stationId ?? "");
            } catch (err) {
                if (!cancelled) setError(err instanceof Error ? err.message : "Meal services could not be loaded.");
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [editionId]);

    async function run(action: () => Promise<void>) {
        setBusy(true);
        setError(null);
        try {
            await action();
        } catch (err) {
            setError(err instanceof Error ? err.message : "The request failed.");
        } finally {
            setBusy(false);
        }
    }

    async function loadEdition() {
        await run(async () => {
            const next = await readEdition(editionId);
            setEdition(next);
            setEventId(next.events.find((event) => event.status === "published")?.id ?? next.events[0]?.id ?? "");
            const [nextSchedules, nextFixtures] = await Promise.all([
                listOrganizerSchedules(editionId),
                listOrganizerFixtures(editionId),
            ]);
            setSchedules(nextSchedules);
            setFixtures(nextFixtures);
            setStatus(`Loaded ${next.displayName}.`);
        });
    }

    return (
        <>
            {error && <OpsAlert tone="error">{error}</OpsAlert>}
            {status && <OpsAlert tone="status">{status}</OpsAlert>}

            <OpsPanel title="Edition and events">
                {editionChoices.length > 1 ? (
                    <SelectField
                        id="organizer-edition"
                        label="Edition"
                        value={editionId}
                        onChange={setEditionId}
                        options={editionChoices.map((id) => ({ value: id, label: id }))}
                    />
                ) : (
                    <TextField id="organizer-edition" label="Edition ID" value={editionId} onChange={setEditionId} />
                )}
                <div className="mt-4">
                    <PrimaryButton type="button" disabled={busy || !editionId} onClick={() => void loadEdition()}>
                        Load edition
                    </PrimaryButton>
                </div>
                {edition && (
                    <div className="mt-6 space-y-4">
                        <p>
                            {edition.displayName} · {edition.status} · version {edition.version}
                        </p>
                        <div className="grid gap-4 md:grid-cols-2">
                            <TextField id="opens-at" label="Registration opens" type="text" value={opensAt} onChange={setOpensAt} hint="Local date and time, for example 2026-12-20T09:00" />
                            <TextField id="closes-at" label="Registration closes" type="text" value={closesAt} onChange={setClosesAt} hint="Local date and time, for example 2027-01-10T18:00" />
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <PrimaryButton
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                    void run(async () => {
                                        const next = await updateEdition(edition.id, {
                                            version: edition.version,
                                            status: "active",
                                            registrationOpensAt: toIso(opensAt),
                                            registrationClosesAt: toIso(closesAt),
                                        });
                                        setEdition({ ...edition, ...next, events: edition.events });
                                        setStatus("Registration window saved and edition activated.");
                                    })
                                }
                            >
                                Open registration
                            </PrimaryButton>
                            <SecondaryButton
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                    void run(async () => {
                                        const next = await updateEdition(edition.id, {
                                            version: edition.version,
                                            registrationClosesAt: new Date().toISOString(),
                                        });
                                        setEdition({ ...edition, ...next, events: edition.events });
                                        setStatus("Registration closed.");
                                    })
                                }
                            >
                                Close registration now
                            </SecondaryButton>
                        </div>
                        <ul className="space-y-3">
                            {edition.events.map((event) => (
                                <li key={event.id} className="flex flex-col gap-3 rounded-xl border border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="font-semibold">{event.displayName}</p>
                                        <p className="text-sm text-gray-300">
                                            {event.key} · {event.status}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <PrimaryButton
                                            type="button"
                                            disabled={busy || event.status === "published"}
                                            onClick={() =>
                                                void run(async () => {
                                                    await updateEventStatus(event.id, "published", event.status);
                                                    await loadEdition();
                                                })
                                            }
                                        >
                                            Publish
                                        </PrimaryButton>
                                        <SecondaryButton
                                            type="button"
                                            disabled={busy || event.status !== "published"}
                                            onClick={() =>
                                                void run(async () => {
                                                    await updateEventStatus(event.id, "closed", event.status);
                                                    await loadEdition();
                                                })
                                            }
                                        >
                                            Close
                                        </SecondaryButton>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </OpsPanel>

            <OpsPanel title="Meal services and entitlements">
                <div className="grid gap-4 md:grid-cols-3">
                    <TextField id="service-key" label="Service key" value={serviceKey} onChange={setServiceKey} />
                    <SelectField
                        id="meal-period"
                        label="Meal"
                        value={mealPeriod}
                        onChange={(value) => setMealPeriod(value as typeof mealPeriod)}
                        options={[
                            { value: "breakfast", label: "Breakfast" },
                            { value: "lunch", label: "Lunch" },
                            { value: "dinner", label: "Dinner" },
                        ]}
                    />
                    <TextField id="service-date" label="Service date" value={serviceDate} onChange={setServiceDate} hint="YYYY-MM-DD" />
                    <TextField id="station-name" label="Counter name" value={stationName} onChange={setStationName} />
                    <TextField id="station-code" label="Counter code" value={stationCode} onChange={setStationCode} />
                </div>
                <div className="mt-4">
                    <PrimaryButton
                        type="button"
                        disabled={busy || !editionId || !serviceDate}
                        onClick={() =>
                            void run(async () => {
                                const created = await createMealService({
                                    editionId,
                                    serviceKey,
                                    mealPeriod,
                                    serviceDate,
                                });
                                setMeals((current) => [created, ...current.filter((item) => item.mealServiceId !== created.mealServiceId)]);
                                setStatus(`Created ${created.mealPeriod} on ${created.serviceDate}.`);
                            })
                        }
                    >
                        Create meal service
                    </PrimaryButton>
                </div>
                <ul className="mt-6 space-y-4">
                    {meals.map((meal) => (
                        <li key={meal.mealServiceId} className="rounded-xl border border-white/10 p-4">
                            <p className="font-semibold">
                                {meal.mealPeriod} · {meal.serviceDate} · {meal.status}
                            </p>
                            <p className="font-mono text-sm text-gray-300">{meal.mealServiceId}</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                                <PrimaryButton
                                    type="button"
                                    disabled={busy || meal.status !== "draft"}
                                    onClick={() =>
                                        void run(async () => {
                                            const next = await updateMealService(meal.mealServiceId, "open", meal.status);
                                            setMeals((current) => current.map((item) => (item.mealServiceId === next.mealServiceId ? next : item)));
                                        })
                                    }
                                >
                                    Open
                                </PrimaryButton>
                                <SecondaryButton
                                    type="button"
                                    disabled={busy || meal.status !== "open"}
                                    onClick={() =>
                                        void run(async () => {
                                            const next = await updateMealService(meal.mealServiceId, "closed", meal.status);
                                            setMeals((current) => current.map((item) => (item.mealServiceId === next.mealServiceId ? next : item)));
                                        })
                                    }
                                >
                                    Close
                                </SecondaryButton>
                                <SecondaryButton
                                    type="button"
                                    disabled={busy || !stationName || !stationCode}
                                    onClick={() =>
                                        void run(async () => {
                                            const created = await createStation(meal.mealServiceId, { stationCode, displayName: stationName });
                                            setStations((current) => [...current, created]);
                                            setAssignmentStationId(created.stationId);
                                            setStatus(`${created.displayName} created.`);
                                        })
                                    }
                                >
                                    Add counter
                                </SecondaryButton>
                                <PrimaryButton
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                        void run(async () => {
                                            const result = await issueEntitlements(meal.mealServiceId, {
                                                rule: { allEligible: true, registrationTypes: ["individual"] },
                                            });
                                            setStatus(`Issued ${result.data.createdCount}, skipped ${result.data.skippedCount}.`);
                                        })
                                    }
                                >
                                    Issue to eligible athletes
                                </PrimaryButton>
                            </div>
                        </li>
                    ))}
                </ul>
            </OpsPanel>

            <OpsPanel title="Schedules, fixtures, and scores">
                <div className="grid gap-4 md:grid-cols-2">
                    <SelectField
                        id="competition-event"
                        label="Event"
                        value={eventId}
                        onChange={setEventId}
                        options={(edition?.events ?? []).map((event) => ({
                            value: event.id,
                            label: `${event.displayName} (${event.status})`,
                        }))}
                    />
                    <TextField id="venue-name" label="Venue name" value={venueName} onChange={setVenueName} />
                    <TextField id="venue-key" label="Venue key" value={venueKey} onChange={setVenueKey} />
                    <TextField id="schedule-title" label="Schedule title" value={scheduleTitle} onChange={setScheduleTitle} />
                    <TextField id="schedule-key" label="Schedule key" value={scheduleKey} onChange={setScheduleKey} />
                    <TextField id="starts-at" label="Starts at" value={startsAt} onChange={setStartsAt} hint="Local date and time" />
                    <TextField id="ends-at" label="Ends at" value={endsAt} onChange={setEndsAt} hint="Local date and time" />
                    <TextField id="side-a" label="Side A" value={sideAName} onChange={setSideAName} />
                    <TextField id="side-b" label="Side B" value={sideBName} onChange={setSideBName} />
                    <TextField id="inst-a" label="Side A institution" value={sideAInstitution} onChange={setSideAInstitution} />
                    <TextField id="inst-b" label="Side B institution" value={sideBInstitution} onChange={setSideBInstitution} />
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                    <SecondaryButton
                        type="button"
                        disabled={busy || !editionId}
                        onClick={() =>
                            void run(async () => {
                                await createVenue({ editionId, venueKey, displayName: venueName, kind: "venue" });
                                setStatus("Venue created.");
                            })
                        }
                    >
                        Create venue
                    </SecondaryButton>
                    <PrimaryButton
                        type="button"
                        disabled={busy || !eventId || !startsAt || !endsAt}
                        onClick={() =>
                            void run(async () => {
                                await createSchedule(eventId, {
                                    scheduleKey,
                                    title: scheduleTitle,
                                    startsAt: toIso(startsAt),
                                    endsAt: toIso(endsAt),
                                    status: "draft",
                                });
                                setSchedules(await listOrganizerSchedules(editionId));
                                setStatus("Draft schedule created.");
                            })
                        }
                    >
                        Create schedule
                    </PrimaryButton>
                    <PrimaryButton
                        type="button"
                        disabled={busy || !eventId}
                        onClick={() =>
                            void run(async () => {
                                await createFixture(eventId, {
                                    fixtureKey: `match-${fixtures.length + 1}`,
                                    roundLabel: "Group",
                                    matchNumber: fixtures.length + 1,
                                    sideAName,
                                    sideBName,
                                    sideAInstitution,
                                    sideBInstitution,
                                });
                                setFixtures(await listOrganizerFixtures(editionId));
                                setStatus("Fixture created.");
                            })
                        }
                    >
                        Create fixture
                    </PrimaryButton>
                </div>
                <ul className="mt-6 space-y-3">
                    {schedules.map((item) => (
                        <li key={item.scheduleId} className="flex flex-col gap-2 rounded-xl border border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                            <span>
                                {item.title} · {item.status}
                            </span>
                            <SecondaryButton
                                type="button"
                                disabled={busy || item.status !== "draft"}
                                onClick={() =>
                                    void run(async () => {
                                        await publishSchedule(item.scheduleId, item.version);
                                        setSchedules(await listOrganizerSchedules(editionId));
                                    })
                                }
                            >
                                Publish schedule
                            </SecondaryButton>
                        </li>
                    ))}
                </ul>
                <ul className="mt-6 space-y-3">
                    {fixtures.map((item) => (
                        <li key={item.fixtureId} className="rounded-xl border border-white/10 p-4">
                            <p className="font-semibold">
                                {item.sideAName} vs {item.sideBName} · {item.status}
                            </p>
                            <ScoreForm
                                fixture={item}
                                disabled={busy}
                                onSave={(scoreA, scoreB, finalize) =>
                                    void run(async () => {
                                        await recordResult(item.fixtureId, {
                                            expectedVersion: item.version,
                                            scoreA,
                                            scoreB,
                                            finalize,
                                        });
                                        setFixtures(await listOrganizerFixtures(editionId));
                                        setStatus(finalize ? "Result finalized." : "Provisional score saved.");
                                    })
                                }
                            />
                        </li>
                    ))}
                </ul>
            </OpsPanel>

            <OpsPanel title="Invite volunteer">
                <TextField id="volunteer-email" label="Volunteer Google email" type="email" value={inviteEmail} onChange={setInviteEmail} />
                <div className="mt-4">
                    <PrimaryButton
                        type="button"
                        disabled={busy || !editionId || !inviteEmail}
                        onClick={() =>
                            void run(async () => {
                                const result = await inviteStaff({ email: inviteEmail, role: "volunteer", editionId });
                                setInviteLink(`${window.location.origin}/sign-in#invitation=${encodeURIComponent(result.data.invitationToken)}`);
                                setStatus("Volunteer invitation created. Copy the link once.");
                            })
                        }
                    >
                        Create volunteer invitation
                    </PrimaryButton>
                </div>
                {inviteLink && <p className="mt-4 break-all font-mono text-sm">{inviteLink}</p>}
            </OpsPanel>

            <OpsPanel title="Volunteer assignments">
                <p className="text-sm text-gray-300">Volunteers appear here after they accept their invitation.</p>
                <div className="mt-4">
                    <SecondaryButton
                        type="button"
                        disabled={busy || !editionId}
                        onClick={() =>
                            void run(async () => {
                                const rows = await listVolunteers(editionId);
                                setVolunteers(rows);
                                setVolunteerId((current) => current || rows[0]?.volunteerId || "");
                                setStatus(`${rows.length} volunteer${rows.length === 1 ? "" : "s"} loaded.`);
                            })
                        }
                    >
                        Load volunteers
                    </SecondaryButton>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <SelectField
                        id="assignment-volunteer"
                        label="Volunteer"
                        value={volunteerId}
                        onChange={setVolunteerId}
                        options={volunteers.map((row) => ({
                            value: row.volunteerId,
                            label: `${row.displayName} (${row.activeAssignmentCount} active)`,
                        }))}
                    />
                    <SelectField
                        id="assignment-station"
                        label="Meal counter"
                        value={assignmentStationId}
                        onChange={setAssignmentStationId}
                        options={stations.filter((station) => station.status === "active").map((station) => {
                            const meal = meals.find((item) => item.mealServiceId === station.mealServiceId);
                            return {
                                value: station.stationId,
                                label: meal ? `${station.displayName} · ${meal.mealPeriod} ${meal.serviceDate}` : station.displayName,
                            };
                        })}
                    />
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                    <PrimaryButton
                        type="button"
                        disabled={busy || !volunteerId || !assignmentStationId}
                        onClick={() =>
                            void run(async () => {
                                const station = stations.find((item) => item.stationId === assignmentStationId);
                                if (!station) return;
                                await createAssignment(volunteerId, {
                                    editionId,
                                    assignmentType: "food_distribution",
                                    mealServiceId: station.mealServiceId,
                                    stationId: station.stationId,
                                });
                                setVolunteers(await listVolunteers(editionId));
                                setStatus(`Volunteer assigned to ${station.displayName}.`);
                            })
                        }
                    >
                        Assign to counter
                    </PrimaryButton>
                    <SecondaryButton
                        type="button"
                        disabled={busy || !volunteerId}
                        onClick={() =>
                            void run(async () => {
                                await createAssignment(volunteerId, { editionId, assignmentType: "identity_verify" });
                                setVolunteers(await listVolunteers(editionId));
                                setStatus("Volunteer assigned to identity checks.");
                            })
                        }
                    >
                        Assign identity checks
                    </SecondaryButton>
                </div>
            </OpsPanel>
        </>
    );
}

function ScoreForm({
    fixture,
    disabled,
    onSave,
}: {
    fixture: FixtureItem;
    disabled: boolean;
    onSave: (scoreA: number, scoreB: number, finalize: boolean) => void;
}) {
    const [scoreA, setScoreA] = useState(String(fixture.scoreA ?? 0));
    const [scoreB, setScoreB] = useState(String(fixture.scoreB ?? 0));
    return (
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
            <TextField id={`score-a-${fixture.fixtureId}`} label="Score A" type="number" value={scoreA} onChange={setScoreA} />
            <TextField id={`score-b-${fixture.fixtureId}`} label="Score B" type="number" value={scoreB} onChange={setScoreB} />
            <SecondaryButton type="button" disabled={disabled || fixture.status === "finalized"} onClick={() => onSave(Number(scoreA), Number(scoreB), false)}>
                Save score
            </SecondaryButton>
            <PrimaryButton type="button" disabled={disabled || fixture.status === "finalized"} onClick={() => onSave(Number(scoreA), Number(scoreB), true)}>
                Finalize
            </PrimaryButton>
        </div>
    );
}
