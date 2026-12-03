import { neon } from "@neondatabase/serverless";
import { Webhook } from "svix";

async function getRawBody(req) {
  if (Buffer.isBuffer(req.body)) {
    return req.body.toString("utf8");
  }
  if (typeof req.body === "string") {
    return req.body;
  }
  if (typeof req[Symbol.asyncIterator] !== "function") {
    return "";
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function handleClerkWebhook(req, res) {
  if (req.method && req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const databaseUrl = process.env.DATABASE_URL;
  const signingSecret = process.env.CLERK_WEBHOOK_SIGNING_SECRET;
  if (!databaseUrl || !signingSecret) {
    return res.status(503).json({ error: "User profile sync is not configured." });
  }

  const rawBody = await getRawBody(req);
  if (!rawBody) {
    return res.status(400).json({ error: "A raw webhook request body is required." });
  }

  const webhook = new Webhook(signingSecret);
  let event;
  try {
    event = webhook.verify(rawBody, {
      "svix-id": req.headers["svix-id"],
      "svix-timestamp": req.headers["svix-timestamp"],
      "svix-signature": req.headers["svix-signature"],
    });
  } catch {
    return res.status(400).json({ error: "Webhook signature verification failed." });
  }

  const eventData = event?.data;
  if (!eventData || typeof eventData !== "object") {
    return res.status(400).json({ error: "Invalid Clerk webhook payload." });
  }

  const sql = neon(databaseUrl);
  try {
    if (event.type === "user.deleted") {
      if (typeof eventData.id !== "string") {
        return res.status(400).json({ error: "Deleted user event is missing its user ID." });
      }

      await sql`DELETE FROM clerk_users WHERE clerk_user_id = ${eventData.id}`;
      return res.status(200).json({ received: true });
    }

    if (event.type !== "user.created" && event.type !== "user.updated") {
      return res.status(200).json({ received: true, ignored: true });
    }

    if (typeof eventData.id !== "string") {
      return res.status(400).json({ error: "User event is missing its user ID." });
    }

    const primaryEmail = Array.isArray(eventData.email_addresses)
      ? eventData.email_addresses.find(
          (address) => address.id === eventData.primary_email_address_id,
        )
      : undefined;
    const primaryPhone = Array.isArray(eventData.phone_numbers)
      ? eventData.phone_numbers.find(
          (number) => number.id === eventData.primary_phone_number_id,
        )
      : undefined;

    await sql`
      INSERT INTO clerk_users (
        clerk_user_id,
        first_name,
        last_name,
        email,
        phone,
        image_url,
        synced_at
      )
      VALUES (
        ${eventData.id},
        ${typeof eventData.first_name === "string" ? eventData.first_name : null},
        ${typeof eventData.last_name === "string" ? eventData.last_name : null},
        ${typeof primaryEmail?.email_address === "string" ? primaryEmail.email_address : null},
        ${typeof primaryPhone?.phone_number === "string" ? primaryPhone.phone_number : null},
        ${typeof eventData.image_url === "string" ? eventData.image_url : null},
        NOW()
      )
      ON CONFLICT (clerk_user_id) DO UPDATE SET
        first_name = EXCLUDED.first_name,
        last_name = EXCLUDED.last_name,
        email = EXCLUDED.email,
        phone = EXCLUDED.phone,
        image_url = EXCLUDED.image_url,
        synced_at = NOW()
    `;

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Clerk profile sync failed:", error);
    return res.status(500).json({ error: "Failed to sync user profile." });
  }
}
