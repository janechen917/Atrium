import { getCurrentUser } from "@/core/auth/current-user";
import { getTheme, setTheme } from "@/core/db/theme";
import { isTheme } from "@/core/ui/themes";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new Response(null, { status: 401 });
  return Response.json({ theme: getTheme(user.id) }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response(null, { status: 401 });
  const data = await request.json().catch(() => null);
  if (!isTheme(data?.theme)) return new Response(null, { status: 400 });
  setTheme(user.id, data.theme);
  return Response.json({ theme: data.theme });
}
