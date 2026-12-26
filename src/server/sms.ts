export function isSmsConfigured(): boolean {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;
  return Boolean(
    sid &&
      token &&
      from &&
      !sid.includes("your_") &&
      !token.includes("your_"),
  );
}

export async function sendOtpSms(params: {
  to: string;
  code: string;
}): Promise<"sent" | "sandbox"> {
  if (!isSmsConfigured()) {
    return "sandbox";
  }

  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const token = process.env.TWILIO_AUTH_TOKEN!;
  const from = process.env.TWILIO_FROM_NUMBER!;

  const auth = Buffer.from(`${sid}:${token}`).toString("base64");
  const body = new URLSearchParams({
    To: params.to.replace(/\s+/g, ""),
    From: from,
    Body: `Your Zovia verification code is ${params.code}. Valid for 5 minutes.`,
  });

  try {
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
      },
    );
    return res.ok ? "sent" : "sandbox";
  } catch {
    return "sandbox";
  }
}
