import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const inquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  service: z.string().trim().min(1).max(120),
  stage: z.string().trim().max(100).optional(),
  message: z.string().trim().min(15).max(5000),
  timing: z.string().trim().max(150).optional(),
  website: z.string().max(0).optional(),
});

export type InquirySubmission = z.infer<typeof inquirySchema>;

export type SendInquiryResult =
  | { success: true }
  | { success: false; reason: "not_configured" | "delivery_failed" };

export const sendInquiry = createServerFn({ method: "POST" })
  .validator(inquirySchema)
  .handler(async ({ data }): Promise<SendInquiryResult> => {
    const apiKey = process.env["RESEND_API_KEY"];
    const from = process.env["RESEND_FROM_EMAIL"];

    if (!apiKey || !from) {
      console.error("Resend is not configured; website inquiry was not sent.");
      return { success: false, reason: "not_configured" };
    }

    const text = [
      "New inquiry from the StoryPrint Agency website",
      "",
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Service: ${data.service}`,
      `Project stage: ${data.stage || "Not provided"}`,
      `Preferred timing: ${data.timing || "Not provided"}`,
      "",
      "Project details:",
      data.message,
    ].join("\n");

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: ["jhonsw93@gmail.com"],
          reply_to: data.email,
          subject: "New website inquiry",
          text,
        }),
      });

      if (!response.ok) {
        console.error(`Resend rejected a website inquiry (HTTP ${response.status}).`);
        return { success: false, reason: "delivery_failed" };
      }
    } catch (error) {
      console.error("Resend could not deliver a website inquiry.", error);
      return { success: false, reason: "delivery_failed" };
    }

    return { success: true };
  });
