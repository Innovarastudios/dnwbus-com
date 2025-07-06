// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { Webhook } from "https://esm.sh/standardwebhooks@1.0.0";
import { renderAsync } from "npm:@react-email/components@0.0.22";
import React from "npm:react@18.3.1";
import { Resend } from "npm:resend@4.0.0";
import WelcomeEmail from "./_templates/welcome.tsx";
import MagicLinkEmail from "./_templates/magic-link.tsx";
import ResetPasswordEmail from "./_templates/reset-password.tsx";

const resend = new Resend(Deno.env.get("RESEND_API_KEY") as string);
const hookSecretRaw = Deno.env.get("SEND_EMAIL_HOOK_SECRET") as string;
// Handle Supabase's webhook secret format: "v1,whsec_..."
const hookSecret = hookSecretRaw.includes(",") 
  ? hookSecretRaw.split(",")[1] 
  : hookSecretRaw;

// Define email subjects and content based on action type
const emailConfig = {
  signup: {
    subject: "Welcome to the DNW Family!",
  },
  magiclink: {
    subject: "Sign in to DNW",
  },
  invite: {
    subject: "You've been invited to DNW",
  },
  recovery: {
    subject: "Reset your DNW password",
  },
  email_change: {
    subject: "Confirm your new email address",
  },
  reauthenticate: {
    subject: "Confirm your DNW account",
  },
};

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("not allowed", { status: 400 });
  }

  const payload = await req.text();
  const headers = Object.fromEntries(req.headers);
  const wh = new Webhook(hookSecret);
  try {
    const {
      user,
      email_data: { token_hash, email_action_type, site_url },
    } = wh.verify(payload, headers) as {
      user: {
        email: string;
      };
      email_data: {
        token: string;
        token_hash: string;
        redirect_to: string;
        email_action_type: string;
        site_url: string;
        token_new: string;
        token_hash_new: string;
      };
    };

    // Get email configuration based on action type
    const config =
      emailConfig[email_action_type as keyof typeof emailConfig] ||
      emailConfig.signup;

    // Select the appropriate template based on email action type
    let EmailTemplate = WelcomeEmail;
    if (email_action_type === "magiclink") {
      EmailTemplate = MagicLinkEmail;
    } else if (email_action_type === "recovery") {
      EmailTemplate = ResetPasswordEmail;
    }

    // Override site_url to use custom domain
    const customSiteUrl = "https://dnwbus.com";
    
    const html = await renderAsync(
      React.createElement(EmailTemplate, {
        site_url: customSiteUrl,
        token_hash,
        email_action_type,
      })
    );

    const { error } = await resend.emails.send({
      from: "Darchei Noam Ways <office@dnwbus.com>",
      to: [user.email],
      subject: config.subject,
      html,
    });
    if (error) {
      throw error;
    }
  } catch (error) {
    console.log(error);
    return new Response(
      JSON.stringify({
        error: {
          http_code: error.code,
          message: error.message,
        },
      }),
      {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const responseHeaders = new Headers();
  responseHeaders.set("Content-Type", "application/json");
  return new Response(JSON.stringify({}), {
    status: 200,
    headers: responseHeaders,
  });
});
