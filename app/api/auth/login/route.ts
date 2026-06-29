import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    if (username === "admin" && password === "admin123") {
      const response = NextResponse.json({ success: true });
      
      // Set the admin_token cookie
      response.cookies.set("admin_token", "true", {
        path: "/",
        maxAge: 86400, // 24 hours
        sameSite: "strict",
      });
      
      return response;
    }

    return NextResponse.json(
      { error: "Invalid username or password" },
      { status: 401 }
    );
  } catch (error) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
