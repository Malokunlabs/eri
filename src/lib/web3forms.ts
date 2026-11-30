// Web3Forms access keys are used from the browser by design; the real
// protection is the allowed-domains list in the Web3Forms dashboard. Keep
// the key in one place so rotating it is a single change.
// TODO(rotation): once NEXT_PUBLIC_WEB3FORMS_KEY is set in Vercel with the
// new key, delete this fallback.
export const WEB3FORMS_ACCESS_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_KEY ||
  "59cb37c1-c48f-4a5f-86f8-40bf7ed949ef";

export const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

// Study requests go to everyone who picks them up (Logor, cc Promise).
// Web3Forms sends each key's submissions to the inbox that key belongs to,
// and CC is a paid feature, so we submit once per key instead.
// Set NEXT_PUBLIC_STUDY_REQUEST_KEYS in Vercel to a comma-separated list of
// keys: one created with logor@useeri.com, one with promise@useeri.com.
export const STUDY_REQUEST_KEYS: string[] = (
  process.env.NEXT_PUBLIC_STUDY_REQUEST_KEYS || WEB3FORMS_ACCESS_KEY
)
  .split(",")
  .map((key) => key.trim())
  .filter(Boolean);
