export async function GET() {
  // GitHub profile calendars can contain anonymized private activity.
  return Response.json({ days: [] }, { status: 410, headers: { "Cache-Control": "no-store" } });
}
