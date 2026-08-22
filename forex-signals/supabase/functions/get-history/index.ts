import "jsr:@supabase/functions-js/edge-runtime.d.ts";

Deno.serve(async (req) => {
  try {
    const { symbol, interval = "1h", outputsize = 60 } = await req.json();

    if (!symbol) {
      return new Response(JSON.stringify({ error: "symbol is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const apiKey = Deno.env.get("TWELVE_DATA_API_KEY");
    const url = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(
      symbol
    )}&interval=${interval}&outputsize=${outputsize}&apikey=${apiKey}`;

    const res = await fetch(url);
    const data = await res.json();

    if (data.status === "error") {
      return new Response(JSON.stringify({ error: data.message }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Return closing prices oldest -> newest for easier indicator math
    const closes = (data.values ?? [])
      .map((v: any) => parseFloat(v.close))
      .reverse();

    return new Response(JSON.stringify({ symbol, interval, closes }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
