import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;

const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = rateBuckets.get(ip) ?? [];
  const recent = prev.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  return false;
}

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getTransporter() {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT?.trim() || 465);
  const secureEnv = process.env.SMTP_SECURE?.trim().toLowerCase();
  const secure = secureEnv ? secureEnv === "true" : port === 465;

  if (!host || !user || !pass) {
    return null;
  }

  return {
    transporter: nodemailer.createTransport({
      host,
      port: Number.isFinite(port) ? port : 465,
      secure,
      auth: { user, pass },
    }),
    from: process.env.SMTP_FROM?.trim() || user,
    adminTo: process.env.SMTP_TO?.trim() || user,
  };
}

function buildAdminHtml(email: string, note: string, locale: "en" | "hi", istTime: string) {
  const safeEmail = escapeHtml(email);
  const safeNote = note ? escapeHtml(note) : "—";
  const langLabel = locale === "hi" ? "Hindi (हिं)" : "English (EN)";

  return `
  <div style="margin:0;padding:32px 16px;background:#070605;font-family:Georgia,'Times New Roman',serif;color:#EDE6DA;">
    <div style="max-width:560px;margin:0 auto;border:1px solid rgba(217,164,65,0.38);background:#0F0C09;padding:32px 28px;">
      <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:#D9A441;">
        SAHASTRABAHU &middot; NEW WAITLIST SCROLL
      </p>
      <h1 style="margin:0 0 18px;font-size:22px;font-weight:normal;letter-spacing:1.5px;color:#EDE6DA;">
        New Visitor Registered
      </h1>
      <div style="height:1px;background:rgba(217,164,65,0.28);margin:0 0 20px;"></div>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr>
          <td style="padding:8px 0;color:#B8A68A;width:120px;vertical-align:top;font-family:Arial,sans-serif;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;">Email</td>
          <td style="padding:8px 0;color:#EDE6DA;">
            <a href="mailto:${safeEmail}" style="color:#F2C464;text-decoration:none;">${safeEmail}</a>
          </td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#B8A68A;vertical-align:top;font-family:Arial,sans-serif;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;">Message</td>
          <td style="padding:8px 0;color:#EDE6DA;line-height:1.6;">${safeNote}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#B8A68A;vertical-align:top;font-family:Arial,sans-serif;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;">Language</td>
          <td style="padding:8px 0;color:#D8CFC0;">${langLabel}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#B8A68A;vertical-align:top;font-family:Arial,sans-serif;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;">Time (IST)</td>
          <td style="padding:8px 0;color:#D8CFC0;">${escapeHtml(istTime)}</td>
        </tr>
      </table>
      <p style="margin:24px 0 0;font-family:Arial,sans-serif;font-size:10px;letter-spacing:1.5px;color:#8D7E68;">
        Sent from 1000bahu.com &middot; Kraft Creation Production
      </p>
    </div>
  </div>`;
}

function buildVisitorHtml(note: string, locale: "en" | "hi") {
  const isHi = locale === "hi";
  const safeNote = note ? escapeHtml(note) : "";

  const eyebrow = isHi ? "सहस्त्रबाहु · माहिष्मती" : "SAHASTRABAHU &middot; MAHISHMATI";
  const heading = isHi
    ? "आपका संदेश पहुँच चुका है"
    : "Your Scroll Has Reached Mahishmati";
  const body = isHi
    ? "हमारी आने वाली टीवी श्रृंखला <strong>सहस्त्रबाहु</strong> में आपकी रुचि के लिए धन्यवाद। जैसे ही पहली झलक या रिलीज़ की घोषणा होगी, हम आपको सबसे पहले सूचित करेंगे।"
    : "Thank you for joining the early circle for <strong>Sahastrabahu</strong> — a new epic TV series by Kraft Creation Production. When the first light breaks and the teaser releases, you will be the first to know.";
  const noteBlock = safeNote
    ? `<div style="margin:22px 0 0;padding:12px 16px;border-left:2px solid #D9A441;background:rgba(217,164,65,0.06);color:#EDE6DA;font-style:italic;font-size:15px;line-height:1.55;">&ldquo;${safeNote}&rdquo;</div>`
    : "";
  const blessing = isHi
    ? "एक हज़ार भुजाएँ शरीर में नहीं उगतीं — वे लोगों के दिल से जुड़ती हैं।"
    : "He was never just a man. He is a way of thinking.";
  const footer = isHi
    ? "क्राफ्ट क्रिएशन प्रोडक्शन · इंदौर, भारत · 1000bahu.com"
    : "Kraft Creation Production &middot; Indore, India &middot; 1000bahu.com";

  return `
  <div style="margin:0;padding:36px 16px;background:#070605;font-family:Georgia,'Times New Roman',serif;color:#EDE6DA;">
    <div style="max-width:560px;margin:0 auto;border:1px solid rgba(217,164,65,0.38);background:#0F0C09;padding:38px 30px;text-align:center;">
      <p style="margin:0 0 10px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3.2px;text-transform:uppercase;color:#D9A441;">
        ${eyebrow}
      </p>
      <h1 style="margin:0 0 18px;font-size:24px;font-weight:normal;letter-spacing:1px;color:#EDE6DA;line-height:1.3;">
        ${heading}
      </h1>
      <div style="width:64px;height:1px;background:#D9A441;margin:0 auto 22px;"></div>
      <p style="margin:0;font-size:15px;line-height:1.78;color:#D8CFC0;">
        ${body}
      </p>
      ${noteBlock}
      <p style="margin:26px 0 0;font-size:15px;font-style:italic;color:#D9A441;">
        ${blessing}
      </p>
      <div style="height:1px;background:rgba(217,164,65,0.2);margin:28px 0 16px;"></div>
      <p style="margin:0;font-family:Arial,sans-serif;font-size:10px;letter-spacing:1.5px;color:#8D7E68;">
        ${footer}
      </p>
    </div>
  </div>`;
}

export async function POST(request: Request) {
  try {
    const ipHeader = request.headers.get("x-forwarded-for") || "";
    const clientIp = ipHeader.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { ok: false, error: "Too many requests. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const rawEmail = typeof body?.email === "string" ? body.email.trim() : "";
    const rawNote = typeof body?.note === "string" ? body.note.trim().slice(0, 500) : "";
    const locale: "en" | "hi" = body?.locale === "hi" ? "hi" : "en";

    if (!rawEmail || rawEmail.length > 254 || !EMAIL_RE.test(rawEmail)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            locale === "hi"
              ? "कृपया एक सही ईमेल पता दर्ज करें।"
              : "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    const smtp = getTransporter();
    if (!smtp) {
      console.error("[/api/notify] SMTP environment variables are not configured.");
      return NextResponse.json(
        {
          ok: false,
          error:
            locale === "hi"
              ? "मेल सेवा अभी तैयार नहीं है। कृपया थोड़ी देर बाद प्रयास करें।"
              : "Mail service is not configured yet. Please try again later.",
        },
        { status: 500 }
      );
    }

    const istTime = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date());

    // 1. Send team notification email first (fail fast if SMTP credentials/host error)
    await smtp.transporter.sendMail({
      from: smtp.from,
      to: smtp.adminTo,
      replyTo: rawEmail,
      subject: `Sahastrabahu Waitlist: ${rawEmail}`,
      text: `New waitlist signup\nEmail: ${rawEmail}\nMessage: ${rawNote || "—"}\nLanguage: ${locale}\nTime (IST): ${istTime}`,
      html: buildAdminHtml(rawEmail, rawNote, locale, istTime),
    });

    // 2. Send confirmation scroll email to visitor (do not fail signup if visitor inbox rejects)
    try {
      await smtp.transporter.sendMail({
        from: smtp.from,
        to: rawEmail,
        subject:
          locale === "hi"
            ? "सहस्त्रबाहु — आपका संदेश पहुँच चुका है"
            : "Sahastrabahu — Your Scroll Has Reached Mahishmati",
        text:
          locale === "hi"
            ? "आपका संदेश माहिष्मती पहुँच चुका है। सहस्त्रबाहु टीवी श्रृंखला की पहली झलक आने पर हम आपको सबसे पहले सूचित करेंगे।"
            : "Your scroll has reached Mahishmati. You will be the first to know when Sahastrabahu releases.",
        html: buildVisitorHtml(rawNote, locale),
      });
    } catch (confirmErr) {
      console.warn(
        "[/api/notify] Confirmation email failed:",
        confirmErr instanceof Error ? confirmErr.message : "unknown error"
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(
      "[/api/notify] Mail send error:",
      err instanceof Error ? err.message : "unknown error"
    );
    return NextResponse.json(
      {
        ok: false,
        error: "Could not send your message right now. Please try again shortly.",
      },
      { status: 502 }
    );
  }
}
