import { NextResponse } from "next/server";

export async function POST(req) {
  const body = await req.json();
  const username = body?.username?.trim();
  const password = body?.password;

  if (username === "admin" && password === "1234") {
    const response = NextResponse.json({
      success: true,
      message: "Login successful",
    });

    response.cookies.set("auth", "true", {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
    });

    return response;
  }

  return NextResponse.json(
    {
      success: false,
      message: "Invalid username or password",
    },
    { status: 401 }
  );
}
