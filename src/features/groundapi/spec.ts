// One source for the GroundAPI page, llms.txt and the OpenAPI file, so agents and people read the same thing.
export const groundApi = {
  base: "https://geturgent2k.co/api/ground",
  mcp: "https://geturgent2k.co/api/ground/mcp",
  keyEmail: "info@useeri.com",
  pitch:
    "GroundAPI lets software and AI agents order verified, in-person evidence from Nigeria: real people visit real shops and markets and return photos with time and location, checked before you see them. You pay only for results that pass.",
  kinds: [
    { kind: "check", what: "Shelf, price or presence check: photo, time and place", minimum: 100 },
    { kind: "answer", what: "Short in-person answers from the right people in the right place", minimum: 200 },
  ],
  steps: [
    { tool: "ground_coverage", http: "GET /kinds", text: "See what can be ordered and which states have people ready. No key needed." },
    { tool: "ground_quote", http: "POST /quotes", text: "Describe the job, places and due date. Get a price per verified result. Free, commits nothing." },
    { tool: "ground_book", http: "POST /orders/{id}/book", text: "Book the quote once your user agrees. Eri reviews it and sends it to the field." },
    { tool: "ground_results", http: "GET /orders/{id}/results", text: "Collect verified results as they pass: answers, photos, time and coordinates." },
  ],
} as const;

const id = { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } };
const order = { $ref: "#/components/schemas/Order" };
const ok = (schema: object, description = "OK") => ({
  description,
  content: { "application/json": { schema: { type: "object", properties: { status: { type: "boolean" }, data: schema } } } },
});
const errors = {
  "401": { description: `Missing or invalid key. Ask ${groundApi.keyEmail}.` },
  "422": { description: "The request cannot be done as sent; the message says why." },
  "429": { description: "Too many requests for this key." },
};

export const openApi = {
  openapi: "3.1.0",
  info: {
    title: "Eri GroundAPI",
    version: "1.0.0",
    summary: "Order verified, in-person evidence from Nigeria.",
    description: `${groundApi.pitch}\n\nAlso available as a remote MCP server at ${groundApi.mcp}. Keys: ${groundApi.keyEmail}.`,
    contact: { name: "Eri", email: groundApi.keyEmail, url: "https://www.useeri.com/groundapi" },
  },
  servers: [{ url: groundApi.base }],
  security: [{ key: [] }],
  paths: {
    "/kinds": {
      get: {
        operationId: "coverage",
        summary: "What can be ordered and where",
        security: [],
        responses: {
          "200": ok({
            type: "object",
            properties: {
              kinds: { type: "array", items: { type: "object", properties: { kind: { type: "string" }, what_you_get: { type: "string" }, minimum: { type: "integer" } } } },
              states_with_coverage: { type: "array", items: { type: "string" } },
            },
          }),
        },
      },
    },
    "/quotes": {
      post: {
        operationId: "quote",
        summary: "Price an order",
        description: "Free and non-binding. Quotes expire after seven days.",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/QuoteRequest" } } } },
        responses: { "201": ok(order, "Quoted"), ...errors },
      },
    },
    "/orders": { get: { operationId: "listOrders", summary: "Your recent orders", responses: { "200": ok({ type: "array", items: order }), ...errors } } },
    "/orders/{id}": { get: { operationId: "getOrder", summary: "One order", parameters: [id], responses: { "200": ok(order), ...errors } } },
    "/orders/{id}/book": {
      post: { operationId: "book", summary: "Book a quote", description: "Commits the client to pay for results that pass verification. Get your user's yes first.", parameters: [id], responses: { "200": ok(order), ...errors } },
    },
    "/orders/{id}/results": {
      get: {
        operationId: "results",
        summary: "Verified results so far",
        parameters: [id],
        responses: { "200": ok({ type: "object", properties: { order, results: { type: "array", items: { $ref: "#/components/schemas/Result" } } } }), ...errors },
      },
    },
    "/orders/{id}/cancel": { post: { operationId: "cancel", summary: "Stop an order", description: "Results already verified stay billed.", parameters: [id], responses: { "200": ok(order), ...errors } } },
  },
  components: {
    securitySchemes: { key: { type: "http", scheme: "bearer", description: `A GroundAPI key (gapi_...). Ask ${groundApi.keyEmail}.` } },
    schemas: {
      QuoteRequest: {
        type: "object",
        required: ["kind", "title", "brief", "places", "due_on"],
        properties: {
          kind: { type: "string", enum: groundApi.kinds.map((k) => k.kind) },
          title: { type: "string", maxLength: 120 },
          brief: { type: "string", maxLength: 4000, description: "What to check or ask. Name the products, prices or questions." },
          places: {
            type: "array",
            minItems: 1,
            maxItems: 37,
            items: { type: "object", required: ["state", "quantity"], properties: { state: { type: "string" }, area: { type: "string" }, quantity: { type: "integer", minimum: 1 } } },
          },
          due_on: { type: "string", format: "date", description: "Lagos date. At least two days out; under three days costs more." },
          reference: { type: "string", maxLength: 80 },
        },
      },
      Order: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          status: { type: "string", enum: ["quoted", "pending_approval", "in_field", "delivered", "cancelled"] },
          kind: { type: "string" },
          title: { type: "string" },
          reference: { type: ["string", "null"] },
          places: { type: "array", items: { type: "object", properties: { state: { type: "string" }, area: { type: "string" }, quantity: { type: "integer" }, covered: { type: "boolean" } } } },
          quantity: { type: "integer" },
          due_on: { type: "string", format: "date" },
          currency: { type: "string", const: "NGN" },
          unit_price: { type: "integer", description: "Naira per verified result." },
          total_if_all_pass: { type: "integer" },
          results: { type: "object", properties: { passed: { type: "integer" }, checking: { type: "integer" }, failed: { type: "integer" } } },
          billed_so_far: { type: "integer" },
          quote_expires_at: { type: ["string", "null"], format: "date-time" },
          guarantee: { type: "string" },
        },
      },
      Result: {
        type: "object",
        properties: {
          id: { type: "string" },
          place: { type: ["string", "null"] },
          submitted_at: { type: "string", format: "date-time" },
          answers: {
            type: "array",
            items: {
              type: "object",
              properties: {
                question: { type: "string" },
                answer: { description: "Text, number, choice, or for photos a list of {url, lat, lng, taken_at}. Photo links last one day." },
              },
            },
          },
        },
      },
    },
  },
};
