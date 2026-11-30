import type { Template } from "@/features/studio/types";

// Launch templates, built from the way Eri runs these studies in the field.
// Every one can be edited before launch; the consent script can be reworded
// but a study can never start an interview without a recorded yes.

const yesNo = ["Yes", "No"];

const baseConsent = (topic: string) =>
  `Good day. My name is [your name] and I am collecting information for a study about ${topic}. ` +
  "It takes about [minutes] minutes. Your answers are private and are only reported together with other people's answers. " +
  "You can stop at any time or skip any question. I will never ask you for money, a BVN, a PIN or a password. " +
  "With your permission I may take a photo of products or prices, not of you unless you agree. Are you happy to continue?";

export const templates: Template[] = [
  {
    key: "price-trace",
    example: { ask: "How much do shops add to the price of a 50g noodle pack, from distributor to kiosk?", where: "Onitsha Main Market and Ariaria, Aba" },
    name: "Price and shelf trace",
    forWho: "Brand, trade and category teams",
    summary:
      "What your product really sells for at each link of the chain, from distributor to shop, with a photo behind every shelf price.",
    defaultTitle: "Price trace",
    defaultQuestion: "What does our product sell for from distributor to shop, and who takes the margin?",
    minMinutes: 4,
    consent: baseConsent("the prices of everyday products"),
    fieldGuide: [
      "Visit every link: distributor, wholesaler, then at least three shops near each wholesaler.",
      "Photograph the product with its price showing. If there is no price tag, photograph the pack and write the price you were told.",
      "Ask the buy price after the sell price, never before.",
      "If the trader is busy with a customer, wait. Never interview with a customer waiting.",
    ],
    questions: [
      { id: "outlet_type", type: "single", label: "What kind of outlet is this?", required: true, options: ["Distributor", "Wholesaler", "Shop or supermarket", "Kiosk", "Open market stall", "Hawker"] },
      { id: "stocks", type: "single", label: "Do you sell the product here?", required: true, options: yesNo },
      { id: "pack_size", type: "text", label: "Which pack sizes do you stock?", help: "Write each size you see, for example 50g sachet, 120g pack, 400g tin.", showIf: { question: "stocks", equals: "Yes" } },
      { id: "sell_price", type: "price", label: "What do you sell one pack of the main size for?", required: true, min: 0, max: 1000000, showIf: { question: "stocks", equals: "Yes" } },
      { id: "shelf_photo", type: "photo", label: "Photo of the product with its price", required: true, help: "Price tag or shelf label in the frame if there is one.", showIf: { question: "stocks", equals: "Yes" } },
      { id: "buy_price", type: "price", label: "What do you pay for the same pack when you restock?", min: 0, max: 1000000, showIf: { question: "stocks", equals: "Yes" } },
      { id: "unit_bought", type: "single", label: "How do you buy it?", options: ["Single packs", "Roll or strip", "Carton", "Bag or sack"], showIf: { question: "stocks", equals: "Yes" } },
      { id: "supplier", type: "single", label: "Where do you buy it from?", options: ["Company or distributor van", "Distributor's shop", "Wholesaler", "Open market", "Another shop", "Online or app"], showIf: { question: "stocks", equals: "Yes" } },
      { id: "restock", type: "single", label: "How often do you restock it?", options: ["Every day", "Every week", "Every two weeks", "Every month", "Less often"], showIf: { question: "stocks", equals: "Yes" } },
      { id: "stockout", type: "single", label: "Did you run out of it in the last month?", options: yesNo, showIf: { question: "stocks", equals: "Yes" } },
      { id: "competitors", type: "text", label: "Which other brands of the same product do you sell?" },
      { id: "why_not", type: "text", label: "Why don't you sell it?", showIf: { question: "stocks", equals: "No" } },
    ],
  },
  {
    key: "merchant-pulse",
    example: { ask: "Why do traders in Computer Village keep two POS terminals?", where: "Ikeja, Lagos and Wuse Market, Abuja" },
    name: "Merchant pulse",
    forWho: "Fintech growth, distribution and risk teams",
    summary:
      "How small merchants really pay, get paid, save, borrow and choose their POS agent, asked face to face at the shop.",
    defaultTitle: "Merchant pulse",
    defaultQuestion: "How do market traders choose how they get paid, and what would make them switch?",
    minMinutes: 6,
    consent: baseConsent("how small businesses get paid and manage money"),
    fieldGuide: [
      "Interview the owner or the person who handles the money, not a junior attendant.",
      "Ask about amounts in ranges if a trader is uncomfortable giving exact figures.",
      "Photograph the shop front only, never the trader without permission, and never their phone screen or account details.",
    ],
    questions: [
      { id: "business_type", type: "single", label: "What does this business mainly sell?", required: true, options: ["Food and drinks", "Groceries and provisions", "Clothes and fabric", "Phones and electronics", "Pharmacy and health", "Beauty and salon", "Building materials", "Services", "Other"] },
      { id: "years", type: "number", label: "How many years has the business been running?", min: 0, max: 80 },
      { id: "customers", type: "number", label: "About how many customers on a normal day?", min: 0, max: 5000 },
      { id: "methods", type: "multi", label: "How do customers pay you?", required: true, options: ["Cash", "Bank transfer", "POS card", "USSD", "QR code", "Mobile wallet", "Credit (pay later)"] },
      { id: "main_method", type: "single", label: "Which one brings in the most money?", options: ["Cash", "Bank transfer", "POS card", "USSD", "QR code", "Mobile wallet", "Credit (pay later)"] },
      { id: "has_pos", type: "single", label: "Do you have your own POS terminal?", options: yesNo },
      { id: "pos_provider", type: "text", label: "Which company is it from?", showIf: { question: "has_pos", equals: "Yes" } },
      { id: "pos_reason", type: "text", label: "Why did you choose that provider?", showIf: { question: "has_pos", equals: "Yes" } },
      { id: "failed_tx", type: "single", label: "How often do transfers or card payments fail or delay?", options: ["Never", "Once a month or less", "Every week", "Every day"] },
      { id: "cash_short", type: "single", label: "How often do you run short of cash for change or restocking?", options: ["Never", "Sometimes", "Often"] },
      { id: "borrowed", type: "single", label: "Have you borrowed money for the business in the last six months?", options: yesNo },
      { id: "borrow_from", type: "multi", label: "Who did you borrow from?", options: ["Family or friends", "Esusu or ajo", "Cooperative", "Bank", "Loan app", "Supplier credit", "Microfinance bank"], showIf: { question: "borrowed", equals: "Yes" } },
      { id: "trust_digital", type: "scale", label: "How much do you trust digital payments?", low: "Not at all", high: "Completely" },
      { id: "switch", type: "text", label: "What would make you change how you get paid?" },
      { id: "shop_photo", type: "photo", label: "Photo of the shop front", help: "No people, no screens, no account details." },
    ],
  },
  {
    key: "mystery-shopping",
    example: { ask: "Do pharmacy attendants recommend our malaria brand when a customer asks for advice?", where: "40 pharmacies in Ibadan and Abeokuta" },
    name: "Mystery shopping",
    forWho: "Retail, pharmacy, telecom and banking teams",
    summary:
      "What a real customer experiences at your outlets or a competitor's: greeting, availability, advice, price and service, scored the same way everywhere.",
    defaultTitle: "Mystery shop",
    defaultQuestion: "What happens when a customer walks into our outlets and asks for our product?",
    minMinutes: 3,
    consent:
      "Mystery shopping: staff are not told they are being observed, so no consent script is read in store. " +
      "Record only what any customer would see and hear. Never record staff faces or names, never secretly record audio, and never make a purchase above the study budget.",
    fieldGuide: [
      "Behave exactly like a normal customer. Use the same request script at every outlet.",
      "Fill the form outside, straight after the visit, not inside the outlet.",
      "Photograph the storefront and your receipt only. No staff faces, no name tags.",
      "If you are recognised or asked if this is a study, leave politely and mark it in the notes.",
    ],
    questions: [
      { id: "outlet_name", type: "text", label: "Outlet name and street", required: true },
      { id: "greet_seconds", type: "number", label: "Seconds before a staff member greeted or attended to you", min: 0, max: 1800 },
      { id: "greeting", type: "single", label: "How were you greeted?", options: ["Warmly", "Politely", "Neutral", "Rudely", "Not greeted"] },
      { id: "available", type: "single", label: "Was the product you asked for available?", required: true, options: ["Yes, on display", "Yes, brought from the back", "No, out of stock", "No, never stocked"] },
      { id: "recommended", type: "single", label: "Which brand did staff recommend?", options: ["The study brand", "A competitor", "No recommendation"] },
      { id: "advice", type: "scale", label: "How good was the advice you were given?", low: "Poor", high: "Excellent" },
      { id: "price_quoted", type: "price", label: "Price you were quoted", min: 0, max: 10000000 },
      { id: "price_shown", type: "single", label: "Was the price displayed?", options: yesNo },
      { id: "clean", type: "scale", label: "How clean and orderly was the outlet?", low: "Very poor", high: "Excellent" },
      { id: "overall", type: "scale", label: "Overall experience", low: "Very poor", high: "Excellent" },
      { id: "return", type: "single", label: "As a real customer, would you go back?", options: yesNo },
      { id: "storefront", type: "photo", label: "Photo of the storefront", required: true },
      { id: "receipt", type: "photo", label: "Photo of the receipt, if you bought something" },
      { id: "notes", type: "text", label: "Anything else that stood out?" },
    ],
  },
  {
    key: "product-testing",
    example: { ask: "Do mothers prefer the new cereal recipe over the current one?", where: "Homes in Port Harcourt and Enugu" },
    name: "Product testing and sampling",
    forWho: "Product, marketing and innovation teams",
    summary:
      "Put your product in people's hands, at home or at a sampling point, and measure liking, purchase intent and the price they would pay.",
    defaultTitle: "Product test",
    defaultQuestion: "Do people like our new product, and would they buy it at our planned price?",
    minMinutes: 5,
    consent: baseConsent("a new product, which you will be asked to try"),
    fieldGuide: [
      "Check the participant fits the screener before giving any sample.",
      "Ask about allergies before any food, drink or skin product is tried. If in doubt, do not give the sample.",
      "Give the product the same way every time: same amount, same temperature, same instructions.",
      "Ask liking questions before price questions.",
    ],
    questions: [
      { id: "age_band", type: "single", label: "Age group", required: true, options: ["18 to 24", "25 to 34", "35 to 44", "45 to 54", "55 and over"] },
      { id: "gender", type: "single", label: "Gender", options: ["Female", "Male", "Prefer not to say"] },
      { id: "category_use", type: "single", label: "How often do you use this kind of product?", required: true, options: ["Every day", "Every week", "Every month", "Rarely", "Never"] },
      { id: "allergy_check", type: "single", label: "Any allergy or reason not to try the product?", required: true, options: ["No, safe to try", "Yes, do not give the sample"] },
      { id: "tried", type: "single", label: "Did the participant try the product?", required: true, options: yesNo, showIf: { question: "allergy_check", equals: "No, safe to try" } },
      { id: "look", type: "scale", label: "How much do you like how it looks?", low: "Dislike a lot", high: "Like a lot", showIf: { question: "tried", equals: "Yes" } },
      { id: "taste", type: "scale", label: "How much do you like the taste, smell or feel?", low: "Dislike a lot", high: "Like a lot", showIf: { question: "tried", equals: "Yes" } },
      { id: "overall", type: "scale", label: "Overall, how much do you like it?", required: true, low: "Dislike a lot", high: "Like a lot", showIf: { question: "tried", equals: "Yes" } },
      { id: "vs_current", type: "single", label: "Compared with what you use now, it is", options: ["Much better", "A bit better", "About the same", "A bit worse", "Much worse"], showIf: { question: "tried", equals: "Yes" } },
      { id: "intent", type: "single", label: "Would you buy it?", required: true, options: ["Definitely would", "Probably would", "Not sure", "Probably not", "Definitely not"], showIf: { question: "tried", equals: "Yes" } },
      { id: "price_ok", type: "price", label: "What is the most you would pay for one pack?", min: 0, max: 1000000, showIf: { question: "tried", equals: "Yes" } },
      { id: "likes", type: "text", label: "What did you like most?", showIf: { question: "tried", equals: "Yes" } },
      { id: "dislikes", type: "text", label: "What would you change?", showIf: { question: "tried", equals: "Yes" } },
      { id: "reaction", type: "audio", label: "Record their reaction in their own words", help: "Only with their permission. Keep it under one minute.", showIf: { question: "tried", equals: "Yes" } },
      { id: "setting_photo", type: "photo", label: "Photo of the sampling point or product as served", help: "No faces unless the participant agrees." },
    ],
  },
  {
    key: "ux-testing",
    example: { ask: "Can first-time users open a savings wallet without help?", where: "Students in Ilorin and Jos" },
    name: "UI and UX testing",
    forWho: "Product, design and growth teams",
    summary:
      "Watch real Nigerian users try your app or site on their own phones, task by task, and see where they get stuck and why.",
    defaultTitle: "Usability test",
    defaultQuestion: "Can first-time users sign up and make their first payment without help?",
    minMinutes: 8,
    consent: baseConsent("how people use an app or website, by trying a few tasks on a phone"),
    fieldGuide: [
      "Edit the two tasks before launch so they match your product exactly.",
      "Read each task word for word, then stay quiet. Do not help unless they are stuck for two minutes.",
      "Time each task from when you finish reading it to when they finish or give up.",
      "Photograph the screen where they got stuck, never their personal details, balances or codes.",
    ],
    questions: [
      { id: "device", type: "single", label: "Device used", required: true, options: ["Android phone", "iPhone", "Feature phone", "Laptop or desktop", "Tablet"] },
      { id: "network", type: "single", label: "Connection during the test", options: ["Good data", "Slow data", "Wi-Fi", "No connection for part of it"] },
      { id: "familiar", type: "single", label: "Have you used this app or site before?", options: ["Never", "Once or twice", "Regularly"] },
      { id: "task1_result", type: "single", label: "Task 1: sign up. Result", required: true, options: ["Completed without help", "Completed with help", "Gave up or failed"] },
      { id: "task1_seconds", type: "number", label: "Task 1: seconds taken", min: 0, max: 3600 },
      { id: "task1_ease", type: "scale", label: "Task 1: how easy was that?", low: "Very hard", high: "Very easy" },
      { id: "task2_result", type: "single", label: "Task 2: make a first payment. Result", required: true, options: ["Completed without help", "Completed with help", "Gave up or failed"] },
      { id: "task2_seconds", type: "number", label: "Task 2: seconds taken", min: 0, max: 3600 },
      { id: "task2_ease", type: "scale", label: "Task 2: how easy was that?", low: "Very hard", high: "Very easy" },
      { id: "stuck_photo", type: "photo", label: "Photo of the screen where they got stuck", help: "No personal details, balances or codes in the frame." },
      { id: "use_often", type: "scale", label: "I would use this app often", low: "Strongly disagree", high: "Strongly agree" },
      { id: "needed_help", type: "scale", label: "I would need help to use this app", low: "Strongly disagree", high: "Strongly agree" },
      { id: "confident", type: "scale", label: "I felt confident using it", low: "Strongly disagree", high: "Strongly agree" },
      { id: "trust", type: "scale", label: "I would trust this app with my money", low: "Strongly disagree", high: "Strongly agree" },
      { id: "problem", type: "text", label: "Biggest problem they hit, in their words" },
      { id: "quote", type: "audio", label: "Record one sentence about the app in their own words", help: "Only with their permission." },
    ],
  },
];

export const templateByKey = (key: string | null | undefined) =>
  templates.find((t) => t.key === key);
