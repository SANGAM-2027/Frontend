import { apiRequest, newIdempotencyKey } from "@/lib/api";

export interface EditionEvent {
    id: string;
    editionId: string;
    key: string;
    sportKey: string;
    displayName: string;
    status: string;
    updatedAt: string;
}

export interface Edition {
    id: string;
    editionKey: string;
    displayName: string;
    status: string;
    timeZone: string;
    registrationOpensAt: string | null;
    registrationClosesAt: string | null;
    startsAt: string | null;
    endsAt: string | null;
    version: number;
    createdAt: string;
    updatedAt: string;
    events: EditionEvent[];
}

export interface EligibilityRow {
    registrationId: string;
    registrationReference: string;
    registrationType: string;
    participantId: string;
    displayName: string;
    sangamId: string | null;
    eligibility: string;
    qrCredentialStatus: string;
    submittedAt: string | null;
    decidedAt: string | null;
}

export interface PageInfo {
    limit: number;
    nextCursor: string | null;
    hasMore: boolean;
}

export interface MealService {
    mealServiceId: string;
    editionId: string;
    serviceKey: string;
    mealPeriod: string;
    serviceDate: string;
    startsAt: string | null;
    endsAt: string | null;
    locationName: string | null;
    status: string;
    createdAt: string;
    updatedAt: string;
}

export interface Station {
    stationId: string;
    mealServiceId: string;
    stationCode: string;
    displayName: string;
    status: string;
}

export async function createEdition(body: {
    editionKey: string;
    displayName: string;
    timeZone: string;
    startsAt?: string | null;
    endsAt?: string | null;
}): Promise<Edition> {
    const result = await apiRequest<{ data: Edition }>("/api/v1/admin/editions", {
        method: "POST",
        body,
        idempotencyKey: newIdempotencyKey(),
    });
    return result.data;
}

export async function readEdition(editionId: string): Promise<Edition> {
    const result = await apiRequest<{ data: Edition }>(`/api/v1/organizer/editions/${editionId}`);
    return result.data;
}

export async function updateEdition(
    editionId: string,
    body: {
        version: number;
        status?: "active" | "closed";
        registrationOpensAt?: string | null;
        registrationClosesAt?: string | null;
        startsAt?: string | null;
        endsAt?: string | null;
    },
): Promise<Edition> {
    const result = await apiRequest<{ data: Edition }>(`/api/v1/organizer/editions/${editionId}`, {
        method: "PATCH",
        body,
    });
    return result.data;
}

export async function updateEventStatus(
    eventId: string,
    status: "published" | "closed" | "cancelled",
    expectedStatus: string,
): Promise<EditionEvent> {
    const result = await apiRequest<{ data: EditionEvent }>(`/api/v1/organizer/events/${eventId}`, {
        method: "PATCH",
        body: { status, expectedStatus },
    });
    return result.data;
}

export async function listEligibilityQueue(
    editionId: string,
    query?: { eligibility?: string; registrationType?: string; limit?: number; cursor?: string },
): Promise<{ data: EligibilityRow[]; page: PageInfo }> {
    return apiRequest(`/api/v1/organizer/editions/${editionId}/registrations`, { query });
}

/** Every registration row for the edition, following cursors until the API reports no more pages. */
export async function listAllEligibility(
    editionId: string,
    query?: { eligibility?: string; registrationType?: string },
): Promise<EligibilityRow[]> {
    const rows: EligibilityRow[] = [];
    const seen = new Set<string>();
    let cursor: string | null = null;
    do {
        const result: { data: EligibilityRow[]; page: PageInfo } = await listEligibilityQueue(editionId, {
            ...query,
            limit: 100,
            cursor: cursor ?? undefined,
        });
        rows.push(...result.data);
        if (!result.page.hasMore || !result.page.nextCursor || seen.has(result.page.nextCursor)) break;
        seen.add(result.page.nextCursor);
        cursor = result.page.nextCursor;
    } while (cursor);
    return rows;
}

export async function decideEligibility(
    registrationId: string,
    participantId: string,
    body: { decision: "eligible" | "denied" | "pending"; expectedStatus: string; reasonCode?: string | null },
) {
    return apiRequest<{
        data: {
            registrationId: string;
            participantId: string;
            eligibility: string;
            sangamId: string | null;
            qrCredentialStatus: string;
            decidedAt: string;
        };
    }>(`/api/v1/organizer/registrations/${registrationId}/participants/${participantId}/eligibility-decisions`, {
        method: "POST",
        body,
        idempotencyKey: newIdempotencyKey(),
    });
}

export async function createMealService(body: {
    editionId: string;
    serviceKey: string;
    mealPeriod: "breakfast" | "lunch" | "dinner";
    serviceDate: string;
    locationName?: string | null;
}): Promise<MealService> {
    const result = await apiRequest<{ data: MealService }>("/api/v1/organizer/meal-services", {
        method: "POST",
        body,
    });
    return result.data;
}

export async function listMealServices(editionId: string): Promise<MealService[]> {
    const rows: MealService[] = [];
    let cursor: string | null = null;
    do {
        const result: { data: MealService[]; page: PageInfo } = await apiRequest("/api/v1/organizer/meal-services", {
            query: { editionId, limit: 100, cursor },
        });
        rows.push(...result.data);
        cursor = result.page.nextCursor;
    } while (cursor);
    return rows;
}

export async function listStations(mealServiceId: string): Promise<Station[]> {
    const rows: Station[] = [];
    let cursor: string | null = null;
    do {
        const result: { data: Station[]; page: PageInfo } = await apiRequest(
            `/api/v1/organizer/meal-services/${mealServiceId}/stations`,
            { query: { limit: 100, cursor } },
        );
        rows.push(...result.data);
        cursor = result.page.nextCursor;
    } while (cursor);
    return rows;
}

export async function updateMealService(
    mealServiceId: string,
    status: "open" | "closed" | "cancelled",
    expectedStatus: string,
): Promise<MealService> {
    const result = await apiRequest<{ data: MealService }>(`/api/v1/organizer/meal-services/${mealServiceId}`, {
        method: "PATCH",
        body: { status, expectedStatus },
    });
    return result.data;
}

export async function createStation(
    mealServiceId: string,
    body: { stationCode: string; displayName: string },
): Promise<Station> {
    const result = await apiRequest<{ data: Station }>(`/api/v1/organizer/meal-services/${mealServiceId}/stations`, {
        method: "POST",
        body,
    });
    return result.data;
}

export async function issueEntitlements(
    mealServiceId: string,
    body:
        | { rule: { allEligible: true; registrationTypes?: string[] } }
        | { participants: { participantId: string; quantity: number }[] },
) {
    return apiRequest<{
        data: {
            createdCount: number;
            skippedCount: number;
        };
    }>(`/api/v1/organizer/meal-services/${mealServiceId}/entitlements`, {
        method: "POST",
        body,
        idempotencyKey: newIdempotencyKey(),
    });
}

export async function createVenue(body: {
    editionId: string;
    venueKey: string;
    displayName: string;
    kind: "venue" | "court";
    parentVenueId?: string | null;
}) {
    return apiRequest<{ data: { venueId: string; displayName: string; kind: string; status: string } }>(
        "/api/v1/organizer/venues",
        { method: "POST", body },
    );
}

export async function createSchedule(
    eventId: string,
    body: {
        scheduleKey: string;
        title: string;
        startsAt: string;
        endsAt: string;
        venueId?: string | null;
        status?: "draft" | "published";
    },
) {
    return apiRequest(`/api/v1/organizer/events/${eventId}/schedules`, { method: "POST", body });
}

export async function publishSchedule(scheduleId: string, expectedVersion: number) {
    return apiRequest(`/api/v1/organizer/schedules/${scheduleId}`, {
        method: "PATCH",
        body: { expectedVersion, status: "published" },
    });
}

export async function createFixture(
    eventId: string,
    body: {
        fixtureKey: string;
        roundLabel: string;
        matchNumber: number;
        sideAName: string;
        sideBName: string;
        sideAInstitution: string;
        sideBInstitution: string;
        scheduleId?: string | null;
        venueId?: string | null;
        startsAt?: string | null;
    },
) {
    return apiRequest(`/api/v1/organizer/events/${eventId}/fixtures`, { method: "POST", body });
}

export async function recordResult(
    fixtureId: string,
    body: { expectedVersion: number; scoreA: number; scoreB: number; finalize: boolean },
) {
    return apiRequest(`/api/v1/organizer/fixtures/${fixtureId}/results`, { method: "POST", body });
}

export async function listOrganizerSchedules(editionId: string, eventId?: string) {
    const result = await apiRequest<{ data: { schedules: import("@/lib/competition").ScheduleItem[] } }>(
        `/api/v1/organizer/editions/${editionId}/schedules`,
        { query: { eventId } },
    );
    return result.data.schedules;
}

export async function listOrganizerFixtures(editionId: string, eventId?: string) {
    const result = await apiRequest<{ data: { fixtures: import("@/lib/competition").FixtureItem[] } }>(
        `/api/v1/organizer/editions/${editionId}/fixtures`,
        { query: { eventId } },
    );
    return result.data.fixtures;
}

export interface VolunteerListItem {
    volunteerId: string;
    displayName: string;
    status: string;
    activeAssignmentCount: number;
}

export async function listVolunteers(editionId: string): Promise<VolunteerListItem[]> {
    const result = await apiRequest<{ data: VolunteerListItem[]; page: PageInfo }>("/api/v1/organizer/volunteers", {
        query: { editionId, limit: 100 },
    });
    return result.data;
}

export async function createAssignment(
    volunteerId: string,
    body:
        | { editionId: string; assignmentType: "food_distribution"; mealServiceId: string; stationId: string }
        | { editionId: string; assignmentType: "identity_verify" },
) {
    return apiRequest<{ data: { assignmentId: string; assignmentType: string } }>(
        `/api/v1/organizer/volunteers/${volunteerId}/assignments`,
        { method: "POST", body },
    );
}

export async function inviteStaff(body: {
    email: string;
    role: "organizer" | "volunteer";
    editionId: string;
    stationId?: string | null;
}) {
    return apiRequest<{
        data: { invitationId: string; invitationToken: string; expiresAt: string; role: string };
    }>("/api/v1/organizer/invitations", { method: "POST", body });
}
