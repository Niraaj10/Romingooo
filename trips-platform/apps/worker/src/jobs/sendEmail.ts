import type { EmailJobData } from "@trips/shared";
import type { Job } from "bullmq";
import { createEmailProvider } from "../email/provider";
import { renderEmail } from "../email/templates";

const provider = createEmailProvider();

export async function sendEmailJob(job: Job<EmailJobData>): Promise<void> {
  const { to, template, data } = job.data;
  await provider.send({ to, ...renderEmail(template, data) });
}
