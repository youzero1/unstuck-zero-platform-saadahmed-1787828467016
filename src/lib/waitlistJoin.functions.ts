import { createServerFn } from "@tanstack/react-start";
import { EMAIL_RE } from "./validation.server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const InputSchema = z.object({
  email: z.string().optional(),
  referral_code: z.string().optional(),
  ref: z.string().optional(),
  referredBy: z.string().optional(),
  action: z.string().optional(),
  audience_segment: z.string().optional(),
  segment: z.string().optional(),
  full_name: z.string().optional(),
  company: z.string().optional(),
  role: z.string().optional(),
  use_case: z.string().optional(),
  useCase: z.string().optional(),
  location: z.string().optional(),
  country: z.string().optional(),
  state_region: z.string().optional(),
  city: z.string().optional(),
  source: z.string().optional(),
  email_consent: z.boolean().optional(),
  email_consent_at: z.string().optional(),
}).passthrough();



export const waitlistJoin = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data: body }) => {
    const {
      email,
      referral_code,
      ref,
      referredBy,
      action,
      audience_segment,
      segment,
      full_name,
      company,
      role,
      use_case,
      useCase,
      location,
      country,
      state_region,
      city,
      source,
      email_consent,
      email_consent_at,
    } = body;

    const supabase = createClient(process.env['SUPABASE_URL']!, process.env['SUPABASE_SERVICE_ROLE_KEY']!);

    // Stats endpoint
    if (action === "stats") {
      const { count } = await supabase
        .from("waitlist")
        .select("*", { count: "exact", head: true });

      const { data: top } = await supabase
        .from("waitlist")
        .select("email, referral_count")
        .gt("referral_count", 0)
        .order("referral_count", { ascending: false })
        .limit(10);

      return {
        total: count ?? 0,
        leaderboard: (top || []).map((r) => ({
          email: r.email.replace(/(.{2}).*(@.*)/, "$1***$2"),
          referrals: r.referral_count,
        })),
      };
    }

    // Accept referral code from multiple field names
    const refCode = referral_code || ref || referredBy || null;

    if (!email || !EMAIL_RE.test(email)) {
      throw new Error("Invalid email address");
    }

    if (email_consent !== true) {
      throw new Error("Email consent is required");
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check for existing entry
    const { data: existing } = await supabase
      .from("waitlist")
      .select("position, referral_code, referral_count")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (existing) {
      const { count } = await supabase
        .from("waitlist")
        .select("*", { count: "exact", head: true });

      return {
        position: existing.position,
        referral_code: existing.referral_code,
        referral_count: existing.referral_count,
        total_signups: count ?? 0,
        already_registered: true,
      };
    }

    // Validate referral code exists if provided
    const normalizedSegment = String(audience_segment || segment || "build-on-summon").toLowerCase();
    const allowedSegments = new Set(["build-on-summon", "existing-platforms", "developer", "builder", "plugin", "agency", "founder"]);
    const selectedSegments = normalizedSegment
      .split(",")
      .map((item) => item.trim())
      .filter((item) => allowedSegments.has(item));
    const insertData: Record<string, unknown> = {
      email: normalizedEmail,
      audience_segment: selectedSegments.length ? selectedSegments.join(",") : "build-on-summon",
    };

    if (full_name && String(full_name).trim()) insertData["full_name"] = String(full_name).trim().slice(0, 160);
    if (company && String(company).trim()) insertData["company"] = String(company).trim().slice(0, 160);
    if (role && String(role).trim()) insertData["role"] = String(role).trim().slice(0, 120);
    if (country && String(country).trim()) insertData["country"] = String(country).trim().slice(0, 80);
    if (state_region && String(state_region).trim()) insertData["state_region"] = String(state_region).trim().slice(0, 120);
    if (city && String(city).trim()) insertData["city"] = String(city).trim().slice(0, 120);
    if (location && String(location).trim()) insertData["location"] = String(location).trim().slice(0, 160);
    insertData["email_consent"] = true;
    insertData["email_consent_at"] = String(email_consent_at || new Date().toISOString());
    const normalizedUseCase = String(use_case || useCase || "").trim();
    if (normalizedUseCase && !normalizedUseCase.startsWith("location:")) insertData["use_case"] = normalizedUseCase.slice(0, 500);
    if (source && String(source).trim()) insertData["source"] = String(source).trim().slice(0, 120);
    if (refCode) {
      const { data: referrer } = await supabase
        .from("waitlist")
        .select("referral_code")
        .eq("referral_code", refCode)
        .maybeSingle();

      if (referrer) {
        insertData["referred_by"] = refCode;
      }
    }

    let { data: newEntry, error } = await supabase
      .from("waitlist")
      .insert(insertData)
      .select("position, referral_code")
      .single();

    if (error) {
      if (/full_name|role|country|state_region|city|location|email_consent/i.test(error.message || "")) {
        const fallbackData = { ...insertData };
        delete fallbackData["full_name"];
        delete fallbackData["role"];
        delete fallbackData["country"];
        delete fallbackData["state_region"];
        delete fallbackData["city"];
        delete fallbackData["email_consent"];
        delete fallbackData["email_consent_at"];
        if (!fallbackData["location"]) {
          const fallbackLocation = [city, state_region, country].map((part) => String(part || "").trim()).filter(Boolean).join(", ");
          if (fallbackLocation) fallbackData["location"] = fallbackLocation.slice(0, 160);
        }
        const fallbackResult = await supabase
          .from("waitlist")
          .insert(fallbackData)
          .select("position, referral_code")
          .single();
        newEntry = fallbackResult.data;
        error = fallbackResult.error;
      }

      if (!error && newEntry) {
        // Continue with the normal success response below.
      } else {
        console.error("Insert error:", error);
        throw new Error("Failed to join waitlist");
      }
    }

    if (!newEntry) throw new Error("Failed to join waitlist");

    const { count } = await supabase
      .from("waitlist")
      .select("*", { count: "exact", head: true });

    return {
      position: newEntry.position,
      referral_code: newEntry.referral_code,
      referral_count: 0,
      total_signups: count ?? 0,
      already_registered: false,
    };
  });
