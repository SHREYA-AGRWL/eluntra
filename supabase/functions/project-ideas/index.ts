import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") ?? "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const schema = {
  type: "object",
  additionalProperties: false,
  properties: {
    ideas: {
      type: "array",
      minItems: 4,
      maxItems: 4,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          title: { type: "string" },
          pitch: { type: "string" },
          difficulty: { type: "string", enum: ["Beginner", "Intermediate", "Advanced"] },
          estimated_time: { type: "string" },
          why_it_fits: { type: "string" },
          skills_used: { type: "array", items: { type: "string" } },
          stretch_skills: { type: "array", items: { type: "string" } },
          key_features: { type: "array", items: { type: "string" } },
          first_steps: { type: "array", items: { type: "string" } },
        },
        required: ["title", "pitch", "difficulty", "estimated_time", "why_it_fits", "skills_used", "stretch_skills", "key_features", "first_steps"],
      },
    },
  },
  required: ["ideas"],
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const respond = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405);

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return respond({ error: "Please sign in to generate project ideas." }, 401);
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return respond({ error: "Your session is invalid. Please sign in again." }, 401);

    const input = await req.json();
    const skills = Array.isArray(input.skills) ? input.skills.slice(0, 15) : [];
    if (!skills.length) return respond({ error: "Add at least one skill before generating ideas." }, 400);
    const apiKey = Deno.env.get("OPENAI_API_KEY");
    if (!apiKey) return respond({ error: "Project Ideas is not configured. Add OPENAI_API_KEY to Supabase Edge Function secrets." }, 503);

    const aiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: Deno.env.get("OPENAI_MODEL") ?? "gpt-5-mini",
        instructions: "You are Eluntra's practical project ideation assistant for college students. Generate exactly four distinct, achievable project ideas based on the student's skill names and self-rated levels, goal, timeline, team size and interests. Be honest about skill fit. skills_used must be skills the student already listed. stretch_skills are new skills they could learn. Keep scope appropriate to timeline and team size. Return concrete features and first-week steps. Avoid inventing credentials, statistics or guaranteed outcomes.",
        input: JSON.stringify({
          skills,
          goal: String(input.goal ?? ""),
          timeline: String(input.timeline ?? ""),
          teamSize: String(input.teamSize ?? "1"),
          interests: String(input.interests ?? "").slice(0, 300),
        }),
        text: { format: { type: "json_schema", name: "eluntra_project_ideas", strict: true, schema } },
      }),
    });
    const payload = await aiResponse.json();
    if (!aiResponse.ok) return respond({ error: payload.error?.message ?? "The AI service could not generate project ideas." }, 502);
    const outputText = payload.output?.flatMap((item: any) => item.content ?? []).find((part: any) => part.type === "output_text")?.text;
    if (!outputText) return respond({ error: "The AI returned no project ideas. Please try again." }, 502);
    return respond(JSON.parse(outputText));
  } catch (error) {
    console.error("Project Ideas error:", error);
    return respond({ error: "Something went wrong while generating project ideas." }, 500);
  }
});
