import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { createErrorResponse } from "@/lib/api-response";

const ALLOWED_MUTATION_ROLES = new Set(["ADMIN", "STAFF"]);

/**
 * Require an authenticated ADMIN or STAFF session on state-changing API handlers.
 * Returns null when authorized, or an error NextResponse (401/403) otherwise.
 */
export async function requireStaffSession(): Promise<NextResponse | null> {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Autentikasi diperlukan"), { status: 401 });
    }

    const role = (session.user as { role?: string }).role;
    if (!role || !ALLOWED_MUTATION_ROLES.has(role)) {
        return NextResponse.json(createErrorResponse("FORBIDDEN", "Akses ditolak"), { status: 403 });
    }

    return null;
}
