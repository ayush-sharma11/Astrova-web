let warned = false;

export function getNasaApiKey(): string {
  const key = process.env.NASA_API_KEY;
  if (!key) {
    if (!warned && process.env.NODE_ENV !== "production") {
      console.warn(
        "[astrova] NASA_API_KEY is not set — falling back to DEMO_KEY (rate limited to 30 req/hr). " +
          "Get a free key at https://api.nasa.gov and set NASA_API_KEY."
      );
      warned = true;
    }
    return "DEMO_KEY";
  }
  return key;
}
