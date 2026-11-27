import { Suspense } from "react";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";

import { signIn } from "@/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type LoginSearchParams = {
    error?: string;
    callbackUrl?: string;
};

const errorMessage = (code?: string) => {
    if (!code) return null;
    if (code === "CredentialsSignin") return "Email atau kata sandi tidak valid.";
    return "Gagal login. Silakan coba lagi.";
};

const getSafeCallbackUrl = (raw: unknown): string => {
    const value = String(raw || "/").trim();
    return value.startsWith("/") && !value.startsWith("//") ? value : "/";
};

async function loginAction(formData: FormData) {
    "use server";

    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");
    const callbackUrl = getSafeCallbackUrl(formData.get("callbackUrl"));

    if (!email || !password) {
        redirect("/login?error=CredentialsSignin");
    }

    try {
        await signIn("credentials", { email, password, redirectTo: callbackUrl });
    } catch (err) {
        if (err instanceof AuthError) {
            redirect(`/login?error=${encodeURIComponent(err.type)}&callbackUrl=${encodeURIComponent(callbackUrl)}`);
        }
        throw err;
    }
}

async function LoginCard({
    searchParams,
}: {
    searchParams?: Promise<LoginSearchParams>;
}) {
    const resolvedSearchParams = searchParams ? await searchParams : undefined;
    const message = errorMessage(resolvedSearchParams?.error);
    const safeCallbackUrl = getSafeCallbackUrl(resolvedSearchParams?.callbackUrl);

    return (
        <Card>
            <CardHeader className="space-y-2">
                <CardTitle>Masuk</CardTitle>
                <CardDescription>Masuk untuk mengakses fitur internal.</CardDescription>
                {message ? <p className="text-sm text-destructive">{message}</p> : null}
            </CardHeader>
            <CardContent>
                <form action={loginAction} className="space-y-4">
                    <input type="hidden" name="callbackUrl" value={safeCallbackUrl} />
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="nama@domain.com"
                            autoComplete="email"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Kata Sandi</Label>
                        <Input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required
                        />
                    </div>
                    <Button type="submit" className="w-full">
                        Masuk
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}

export default function LoginPage({
    searchParams,
}: {
    searchParams?: Promise<LoginSearchParams>;
}) {
    return (
        <div className="container mx-auto px-4 py-10">
            <div className="mx-auto w-full max-w-md">
                <Suspense
                    fallback={
                        <Card>
                            <CardHeader className="space-y-2">
                                <CardTitle>Masuk</CardTitle>
                                <CardDescription>Memuat formulir masuk...</CardDescription>
                            </CardHeader>
                        </Card>
                    }
                >
                    <LoginCard searchParams={searchParams} />
                </Suspense>
            </div>
        </div>
    );
}
