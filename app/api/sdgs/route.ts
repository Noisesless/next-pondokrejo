import { NextRequest, NextResponse } from "next/server";
import { fetchSDGSData, createApiRouteHandler } from "@/lib/api-helpers";

export const { GET, OPTIONS } = createApiRouteHandler(async (request: NextRequest) => {
    const { searchParams } = new URL(request.url);
    const locationCode = searchParams.get("location_code") || "3404140004";

    if (!/^\d+$/.test(locationCode)) {
        return NextResponse.json({ error: "Parameter location_code tidak valid. Gunakan digit saja." }, { status: 400 });
    }

    const response = await fetchSDGSData(locationCode);
    if (!response.success || !response.data) {
        return NextResponse.json(
            { error: response.error || "Failed to fetch SDGs data", message: response.message },
            { status: response.status || 502 }
        );
    }

    return NextResponse.json(response.data);
});
