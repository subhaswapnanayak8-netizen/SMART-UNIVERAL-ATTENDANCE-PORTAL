import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error("Server configuration error: missing credentials");
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No auth header");

    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY") || req.headers.get("apikey") || "", {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user: caller } } = await anonClient.auth.getUser();
    if (!caller) throw new Error("Unauthorized");

    const { email, password, role, metadata } = await req.json();

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Try to create user, if email exists, find existing user
    let userId: string;
    const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError) {
      if (authError.message.includes("already been registered")) {
        // Find existing user by email
        const { data: { users }, error: listError } = await adminClient.auth.admin.listUsers();
        if (listError) throw listError;
        const existingUser = users.find((u: any) => u.email === email);
        if (!existingUser) throw new Error("User exists but could not be found");
        userId = existingUser.id;
      } else {
        throw authError;
      }
    } else {
      userId = authData.user!.id;
    }

    // Upsert role (ignore if exists)
    await adminClient.from("user_roles").upsert(
      { user_id: userId, role },
      { onConflict: "user_id,role" }
    );

    // Insert into the appropriate table (check if already exists first)
    if (role === "teacher" && metadata) {
      const { data: existing } = await adminClient.from("teachers").select("id").eq("user_id", userId).eq("hod_id", metadata.hod_id).maybeSingle();
      if (!existing) {
        await adminClient.from("teachers").insert({
          user_id: userId,
          hod_id: metadata.hod_id,
          name: metadata.name,
          email: metadata.email,
          password_text: metadata.password_text,
        });
      }
    } else if (role === "student" && metadata) {
      const { data: existing } = await adminClient.from("students").select("id").eq("user_id", userId).eq("hod_id", metadata.hod_id).maybeSingle();
      if (!existing) {
        await adminClient.from("students").insert({
          user_id: userId,
          hod_id: metadata.hod_id,
          name: metadata.name,
          roll_number: metadata.roll_number,
          class_level: metadata.class_level,
          password_text: metadata.password_text,
        });
      }
    }

    return new Response(JSON.stringify({ user_id: userId }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
