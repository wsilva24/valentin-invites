export default async (req) => {
  try {
    const u = new URL(req.url);
    const id = u.searchParams.get("id");
    if (!id) {
      return new Response(JSON.stringify({ error: "Missing id" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

    const q = `${url}/rest/v1/invites?id=eq.${encodeURIComponent(id)}&select=person_name,date_text,time_text,place_text`;
    const r = await fetch(q, {
      headers: {
        "apikey": key,
        "Authorization": `Bearer ${key}`,
      },
    });

    if (!r.ok) {
      return new Response(JSON.stringify({ error: "DB read failed" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const rows = await r.json();
    if (!rows.length) {
      return new Response(JSON.stringify({ error: "Not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify(rows[0]), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "Server error", detail: String(e?.message || e) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
