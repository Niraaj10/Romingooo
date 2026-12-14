import type { EmailTemplate } from "@trips/shared";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

interface Rendered {
  subject: string;
  text: string;
  html: string;
}

function wrap(lines: string[], link?: { href: string; label: string }): { text: string; html: string } {
  const text = [...lines, ...(link ? [`${link.label}: ${link.href}`] : [])].join("\n\n");
  const html =
    `<div style="font-family:system-ui,sans-serif;line-height:1.5;color:#0b1220">` +
    lines.map((l) => `<p>${esc(l)}</p>`).join("") +
    (link ? `<p><a href="${esc(link.href)}" style="display:inline-block;padding:10px 18px;background:#0b1220;color:#fff;border-radius:999px;text-decoration:none">${esc(link.label)}</a></p>` : "") +
    `</div>`;
  return { text, html };
}

/** Plain, short emails. Variables come from the job payload; all of them are escaped in HTML. */
export function renderEmail(template: EmailTemplate, d: Record<string, string>): Rendered {
  const name = d.name || "there";
  switch (template) {
    case "verify-email":
      return { subject: "Verify your email", ...wrap([`Hi ${name},`, "Please confirm your email address to finish setting up your account."], { href: d.link ?? "", label: "Verify email" }) };
    case "reset-password":
      return { subject: "Reset your password", ...wrap([`Hi ${name},`, "We received a request to reset your password. The link works for one hour. If this was not you, ignore this email."], { href: d.link ?? "", label: "Reset password" }) };
    case "creator-approved":
      return { subject: "You are now a creator", ...wrap([`Hi ${name},`, "Your creator application was approved. You can now create trips and submit them for review."]) };
    case "creator-rejected":
      return { subject: "About your creator application", ...wrap([`Hi ${name},`, "We could not approve your creator application this time.", ...(d.note ? [`Note from the team: ${d.note}`] : []), "You can update your details and apply again."]) };
    case "trip-approved":
      return { subject: `Your trip is live: ${d.title ?? ""}`, ...wrap([`Hi ${name},`, `Your trip "${d.title ?? ""}" was approved and is now live.`], { href: d.link ?? "", label: "View trip page" }) };
    case "trip-rejected":
      return { subject: `Changes needed: ${d.title ?? ""}`, ...wrap([`Hi ${name},`, `Your trip "${d.title ?? ""}" needs changes before it can go live.`, ...(d.note ? [`Note from the team: ${d.note}`] : []), "It is back in your drafts. Update it and submit again."]) };
  }
}
