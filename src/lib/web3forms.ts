// Web3Forms access keys are used from the browser by design; the real
// protection is the allowed-domains list in the Web3Forms dashboard. Keep
// the key in one place so rotating it is a single change.
// TODO(rotation): once NEXT_PUBLIC_WEB3FORMS_KEY is set in Vercel with the
// new key, delete this fallback.
export const WEB3FORMS_ACCESS_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_KEY ||
  "59cb37c1-c48f-4a5f-86f8-40bf7ed949ef";

export const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
