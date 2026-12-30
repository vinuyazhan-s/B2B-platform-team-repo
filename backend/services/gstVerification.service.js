const GSTIN_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

class GstVerificationError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = "GstVerificationError";
    this.statusCode = statusCode;
  }
}

function formatRegisteredAddress(profile) {
  const address = profile?.pradr?.addr || {};
  return [
    address.bno,
    address.bnm,
    address.flno,
    address.st,
    address.loc,
    address.dst,
    address.stcd,
    address.pncd,
  ]
    .map((part) => String(part || "").trim())
    .filter(Boolean)
    .join(", ");
}

async function verifyGstin(input) {
  const gstin = String(input || "").trim().toUpperCase();
  if (!GSTIN_PATTERN.test(gstin)) {
    throw new GstVerificationError("Enter a valid 15-character GSTIN", 400);
  }

  const authToken = process.env.CLEARTAX_AUTH_TOKEN;
  const taxableEntityId = process.env.CLEARTAX_TAXABLE_ENTITY_ID;
  if (!authToken || !taxableEntityId) {
    throw new GstVerificationError(
      "GST verification is not configured. Set CLEARTAX_AUTH_TOKEN and CLEARTAX_TAXABLE_ENTITY_ID in backend/.env.",
      503,
    );
  }

  const baseUrl = process.env.CLEARTAX_API_BASE_URL || "https://api.clear.in";
  let endpoint;
  try {
    endpoint = new URL(
      `/gst/api/v0.2/taxable_entities/${encodeURIComponent(taxableEntityId)}/gstin_verification`,
      baseUrl,
    );
  } catch {
    throw new GstVerificationError("CLEARTAX_API_BASE_URL must be a valid URL", 500);
  }
  endpoint.searchParams.set("gstin", gstin);

  let response;
  try {
    response = await fetch(endpoint, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "X-Cleartax-Auth-Token": authToken,
      },
      signal: AbortSignal.timeout(10000),
    });
  } catch (error) {
    const message = error.name === "TimeoutError"
      ? "GST verification provider timed out"
      : "Could not reach the GST verification provider";
    throw new GstVerificationError(message, 502);
  }

  let profile;
  try {
    profile = await response.json();
  } catch {
    throw new GstVerificationError("GST verification provider returned an invalid response", 502);
  }

  if (!response.ok) {
    const providerMessage = String(profile?.message || profile?.error || "").trim();
    throw new GstVerificationError(
      providerMessage || `GST verification provider returned HTTP ${response.status}`,
      response.status === 400 ? 422 : 502,
    );
  }

  if (
    String(profile?.gstin || "").toUpperCase() !== gstin ||
    !String(profile?.sts || "").trim()
  ) {
    throw new GstVerificationError("GST verification provider returned incomplete taxpayer details", 502);
  }

  const taxpayerStatus = String(profile.sts).trim();
  return {
    gstin,
    status: taxpayerStatus.toLowerCase() === "active" ? "VERIFIED" : "INACTIVE",
    taxpayerStatus,
    legalName: String(profile.lgnm || "").trim(),
    tradeName: String(profile.tradeNam || "").trim(),
    constitutionOfBusiness: String(profile.ctb || "").trim(),
    registeredAddress: formatRegisteredAddress(profile),
    registrationDate: String(profile.rgdt || "").trim(),
    verifiedAt: new Date(),
  };
}

module.exports = { GstVerificationError, verifyGstin };
