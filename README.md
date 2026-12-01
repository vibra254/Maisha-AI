# MAISHA AI — starter project

A responsive, mobile-first web app foundation using Midnight Electric Blue + White.

## Current status
- Working responsive landing page and tool launcher.
- Local preview chat with clearly labelled sample guidance.
- Language selector starter: English, Kiswahili, French, Spanish and Arabic.
- AI Teacher, Writer, Translator, Business Assistant, Creative Studio and Life Planner entry points.
- **Not yet connected to a live AI model.** Do not advertise it as a functioning AI assistant until a provider is connected and tested.

## Deploy
Import this repository into Vercel. Set Framework Preset to Other, leave Build Command empty, and set Output Directory to `public` if deploying this structure. The entry page is `public/index.html`.

## Production requirements
1. Choose an AI provider and verify pricing, supported countries, data retention and terms.
2. Implement a server-side `/api/chat` endpoint. Store provider API keys only in server environment variables, never browser JavaScript.
3. Add rate limits, abuse prevention, request-size limits and usage metering.
4. Add privacy policy, terms, data deletion/export process and support contact.
5. Test on Android, slow networks and keyboard/screen-reader navigation before launch.

A free hosting tier does not make AI inference free. Set strict usage limits and budget alerts before enabling a live model.