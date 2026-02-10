export default async (req) => {
  try {
    if (req.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const { person_name, date_text, time_text, place_text } = await req.json();

    // Validación básica
    for (const [k, v] of Object.entries({ person_name, date_text, time_text, place_text })) {
      if (!v || String(v).trim().length < 1) {
        return new Response(JSON.stringify({ error: `Campo inválido: ${k}` }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

    const insertRes = await fetch(`${url}/rest/v1/invites`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": key,
        "Authorization": `Bearer ${key}`,
        "Prefer": "return=representation",
      },
      body: JSON.stringify([{ person_name, date_text, time_text, place_text }]),
    });

    if (!insertRes.ok) {
      const t = await insertRes.text();
      return new Response(JSON.stringify({ error: "DB insert failed", detail: t }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const [row] = await insertRes.json();

    // Netlify inyecta URL del sitio en producción vía URL/DEPLOY_PRIME_URL
    const siteUrl = process.env.URL || process.env.DEPLOY_PRIME_URL || "";
    const shareUrl = `${siteUrl}/invite.html?id=${row.id}`;

    return new Response(JSON.stringify({ id: row.id, shareUrl }), {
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
