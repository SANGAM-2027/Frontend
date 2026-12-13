import { apiRequest } from "@/lib/api";

export interface ScheduleItem {
    scheduleId: string;
    editionId: string;
    eventId: string;
    eventKey: string;
    sportKey: string;
    scheduleKey: string;
    title: string;
    startsAt: string;
    endsAt: string;
    status: string;
    notes: string | null;
    version: number;
    venue: { venueId: string; displayName: string; kind: string } | null;
}

export interface FixtureItem {
    fixtureId: string;
    editionId: string;
    eventId: string;
    eventKey: string;
    sportKey: string;
    scheduleId: string | null;
    venueId: string | null;
    fixtureKey: string;
    roundLabel: string;
    matchNumber: number;
    sideAName: string;
    sideBName: string;
    sideAInstitution: string;
    sideBInstitution: string;
    startsAt: string | null;
    status: string;
    version: number;
    scoreA: number | null;
    scoreB: number | null;
    outcome: string | null;
    finalizedAt: string | null;
}

export interface RankedStanding {
    rank: number;
    institutionKey: string;
    institutionName: string;
    played: number;
    wins: number;
    draws: number;
    losses: number;
    points: number;
    scoreFor: number;
    scoreAgainst: number;
    scoreDifference: number;
}

export interface PublishedEvent {
    id: string;
    editionId: string;
    key: string;
    sportKey: string;
    displayName: string;
    registrationOpensAt: string | null;
    registrationClosesAt: string | null;
}

/** Published events only; the API never returns draft events. */
export async function fetchPublishedEvents(editionId: string): Promise<PublishedEvent[]> {
    const rows: PublishedEvent[] = [];
    let cursor: string | null = null;
    do {
        const body: { data: PublishedEvent[]; page: { nextCursor: string | null } } = await apiRequest("/api/v1/events", {
            query: { editionId, limit: 100, cursor },
        });
        rows.push(...body.data);
        cursor = body.page.nextCursor;
    } while (cursor);
    return rows;
}

export async function fetchPublicSchedules(editionId: string, eventId?: string) {
    const body = await apiRequest<{ data: { editionId: string; schedules: ScheduleItem[] } }>(
        `/api/v1/editions/${editionId}/schedules`,
        { query: { eventId } },
    );
    return body.data.schedules;
}

export async function fetchPublicFixtures(editionId: string, eventId?: string) {
    const body = await apiRequest<{ data: { editionId: string; fixtures: FixtureItem[] } }>(
        `/api/v1/editions/${editionId}/fixtures`,
        { query: { eventId } },
    );
    return body.data.fixtures;
}

export async function fetchEditionLeaderboard(editionId: string) {
    const body = await apiRequest<{ data: { editionId: string; rankings: RankedStanding[] } }>(
        `/api/v1/editions/${editionId}/leaderboards`,
    );
    return body.data.rankings;
}

export async function fetchEventLeaderboard(editionId: string, eventId: string) {
    const body = await apiRequest<{
        data: { editionId: string; eventId: string; eventKey: string; sportKey: string; rankings: RankedStanding[] };
    }>(`/api/v1/editions/${editionId}/leaderboards/events/${eventId}`);
    return body.data;
}

export async function fetchSportLeaderboard(editionId: string, sportKey: string) {
    const body = await apiRequest<{ data: { editionId: string; sportKey: string; rankings: RankedStanding[] } }>(
        `/api/v1/editions/${editionId}/leaderboards/sports/${sportKey}`,
    );
    return body.data;
}
