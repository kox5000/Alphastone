import nodemailer from "nodemailer";

export const runtime = "nodejs";

const limits = { name: 100, email: 254, company: 150, message: 3000 };
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const fail = (message: string, status: number) => Response.json({ message }, { status });
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return fail("Please submit the contact form.", 415);
  }

  let data: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) return fail("Please enter your project details.", 400);
    const decoder = new TextDecoder();
    let bytes = 0;
    let raw = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 32_768) {
        await reader.cancel();
        return fail("Your message is too long.", 413);
      }
      raw += decoder.decode(value, { stream: true });
    }
    data = JSON.parse(raw + decoder.decode());
  } catch {
    return fail("Please enter your project details.", 400);
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return fail("Please enter your project details.", 400);
  }
  const body = data as Record<string, unknown>;
  if (typeof body.website === "string" && body.website.trim()) {
    return Response.json({ message: "Thanks! Your message is on its way." });
  }
  const read = (key: keyof typeof limits) => {
    const value = body[key];
    return typeof value === "string" ? value.trim() : "";
  };
  const { name, email, company, message } = {
    name: read("name"), email: read("email"), company: read("company"), message: read("message"),
  };
  if (!name || !emailPattern.test(email) || message.length < 10 ||
      Object.keys(limits).some((key) => read(key as keyof typeof limits).length > limits[key as keyof typeof limits])) {
    return fail("Enter your name, a valid email, and a message of at least 10 characters.", 400);
  }

  const { SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM, CONTACT_TO } = process.env;
  const port = Number(process.env.SMTP_PORT || "465");
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !Number.isInteger(port) || port < 1 || port > 65535) {
    return fail("The contact form is offline. Please email alphastone365@gmail.com directly.", 503);
  }

  try {
    const transport = nodemailer.createTransport({
      host: SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 8_000, greetingTimeout: 8_000, socketTimeout: 10_000,
    });
    await transport.sendMail({
      from: SMTP_FROM || SMTP_USER,
      to: CONTACT_TO || "alphastone365@gmail.com",
      replyTo: { name: "Website visitor", address: email },
      subject: "New Alpha Stone website inquiry",
      text: ["Name: " + name, "Email: " + email, "Company: " + (company || "—"), "", message].join("\n"),
    });
    return Response.json({ message: "Thanks! Your message is on its way." });
  } catch (error) {
    console.error("Contact email delivery failed", error instanceof Error ? error.name : "Unknown error");
    return fail("We couldn't send your message. Please try again or email us directly.", 502);
  }
}
