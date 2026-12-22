export const PLANNER_QUEUE = "planner";
export const EMAIL_QUEUE = "email";

/** Payload of a job on the planner queue. Keep it tiny: the data lives in Postgres. */
export interface PlannerJobData {
  requestId: string;
}

export type EmailTemplate =
  | "verify-email"
  | "reset-password"
  | "creator-approved"
  | "creator-rejected"
  | "trip-approved"
  | "trip-rejected";

/** Payload of a job on the email queue. `data` holds the template variables. */
export interface EmailJobData {
  to: string;
  template: EmailTemplate;
  data: Record<string, string>;
}
