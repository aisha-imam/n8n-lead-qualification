# AI Lead Capture & Qualification

![n8n](https://img.shields.io/badge/n8n-EA4B71?style=flat-square&logo=n8n&logoColor=white) ![Google Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=flat-square&logo=googlegemini&logoColor=white) ![Airtable](https://img.shields.io/badge/Airtable-18BFFF?style=flat-square&logo=airtable&logoColor=white) ![Gmail](https://img.shields.io/badge/Gmail-EA4335?style=flat-square&logo=gmail&logoColor=white) ![Slack](https://img.shields.io/badge/Slack-4A154B?style=flat-square&logo=slack&logoColor=white) [![tests](https://github.com/aisha-imam/n8n-lead-qualification/actions/workflows/tests.yml/badge.svg)](https://github.com/aisha-imam/n8n-lead-qualification/actions/workflows/tests.yml) ![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square) ![Status: portfolio demo](https://img.shields.io/badge/status-portfolio_demo-6E7781?style=flat-square)

**Every website enquiry is spam-checked, scored by Gemini against the ideal customer, saved to an Airtable CRM and answered within a minute. Hot leads reach sales on Slack with a next step.**

![Overview](screenshots/overview.png)

## Architecture

```mermaid
flowchart LR
  A([Website form]) --> B[Clean + spam check]
  B --> C[Reply 200 to website]
  C --> D{Real lead?}
  D -->|yes| E[Gemini scores 0-100]
  E --> F[Parse or fallback]
  F --> G[(Airtable upsert by email)]
  G --> H[Personal reply email]
  H --> I{Hot?}
  I -->|yes| J[Slack alert to sales]
```

## The problem

Leads from the website sit in an inbox for days, sales wastes time on spam and poor fits, and good prospects go cold.

## What it does

1. **Webhook** receives the form (works with any website form, Tally, Typeform, Webflow or WordPress).
2. **Spam check before any AI cost:** hidden honeypot field, disposable email domains, link-stuffed messages, invalid emails.
3. **Instant reply to the website** so the visitor never waits.
4. **Gemini scores the lead 0-100** against the ideal customer in **Config**, and returns tier, reason, service wanted, next step and a personal first reply.
5. **Airtable upsert by email:** repeat enquiries update the same contact instead of creating duplicates.
6. **Personal email reply** to every real lead. Hot leads also get a booking link.
7. **Slack alert** for hot leads and anything the AI couldn't score.

## Design decisions

- **Score threshold enforced in code** (`hotScore`), not left to the AI's label.
- **Fallback reply** if the AI is unavailable, and the lead is flagged *Needs review*.
- **The business and ideal customer are plain text in Config,** so it can be reused for any client in minutes.

## Tools

n8n · Google Gemini API · Airtable · Gmail · Slack

## Set it up

1. Import `workflow/lead-qualification.json`.
2. Create an Airtable base `Sales CRM` with a `Leads` table: Email, Name, Phone, Company, Budget, Timeline, Message, Source, Score (number), Tier (single select), AI Reason, Service, Next Step, Last Contact.
3. Point your website form at the webhook URL. Add a hidden field `website_url` as the honeypot.
4. Edit **Config** and add credentials.

No API keys or credentials are stored in this repo. All names and figures in samples are fictional.

## Testing & monitoring

Every workflow's logic is covered by automated tests that run on each push ([GitHub Actions](../../actions)). They run the real Code-node JavaScript from the workflow file against realistic and broken inputs, with no n8n instance or API keys needed.

```bash
npm test
```

What the tests check:

- A genuine enquiry is cleaned and not flagged as spam.
- Bots are caught before any AI cost.
- A high AI score makes a Hot lead.
- If the AI fails, the lead is kept for a human instead of lost.
- Every workflow file is structurally sound: all connections point to real steps, no step is left unconnected, every Code node compiles and no real credentials are committed.

**When something fails in production:** `workflow/error-alerts.json` is a shared error workflow. Set it as the *Error Workflow* in each workflow's settings and the owner gets an email within seconds naming the workflow, the failed step and the error, with a link to retry the run. Nothing fails silently.

## Repository structure

```
.gitignore
LICENSE
screenshots/overview.png
workflow/lead-qualification.json
```

## Security & privacy

- No API keys, tokens or passwords are stored here. All credentials live in n8n's encrypted credential store.
- Every placeholder to replace is marked `REPLACE` in the workflow JSON.
- AI output is validated in code before it is saved or sent. Failures go to a human instead of failing silently.
- All people, businesses and figures in samples and screenshots are fictional.

## Work with me

Need something like this for your business? I build custom n8n, Make and Zapier automations. Find me on **Upwork: Aisha I., AI Automation Specialist**.

## License

[MIT](LICENSE) © Aisha Imam
