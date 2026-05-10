// src/app/api/auth/logout/route.js
import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json(
    { message: 'Logout berhasil!' },
    { status: 200 }
  );

  // Buang token dengan cara set masa berlakunya ke masa lalu (expired)
  response.cookies.set('token', '', {
    httpOnly: true,
    expires: new Date(0), // Langsung hangus detik ini juga
    path: '/',
  });

  return response;
}