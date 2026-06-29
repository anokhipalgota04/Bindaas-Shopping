import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ success: true });
  
  // Clear the admin_token cookie by setting maxAge to 0
  response.cookies.set("admin_token", "", {
    path: "/",
    maxAge: 0,
  });
  
  return response;
}
