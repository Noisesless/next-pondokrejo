import { NextRequest, NextResponse, connection } from "next/server";
import { env } from "process";

export async function GET(request: NextRequest) {
    void request.url;
    await connection();
    const lastModified = parseInt(env.LAST_MODIFIED || "1731110400", 10);
    return NextResponse.json({
        cacheVersion: lastModified.toString(),
        lastModified,
        timestamp: new Date().toISOString(),
        build: env.BUILD_ID || env.NODE_ENV || "production",
        active: true,
    });
}
