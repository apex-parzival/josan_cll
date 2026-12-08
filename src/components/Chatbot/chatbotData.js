/**
 * Josan chatbot content — refined from Josan_Website_Chatbot_FAQs_and_Flow.xlsx.
 * The content lives in src/content/chatbot.json (editable from /admin).
 *
 * Bot rules this content follows (from the spreadsheet):
 * - Never quote prices, start dates, warranty terms, permit decisions or insurance details; route to the team.
 * - Only confirm services listed on the website; anything else is "the team will confirm".
 * - No structural/electrical/gas/excavation instructions.
 * - Never ask for passwords, banking, SIN or card details.
 * - Complaints: collect facts calmly, never admit liability or promise compensation.
 * - When unsure, or the customer asks for a person, offer a callback.
 */
import data from '../../content/chatbot.json'

export const {
  CONTACT, MAIN_MENU, EXISTING_MENU, CATEGORIES, BUDGET_OPTIONS, TIMELINE_OPTIONS,
  STEPS, FLOWS, FAQS, GREETING_WORDS, THANKS_WORDS, MENU_WORDS, SKIP_WORDS,
  WELCOME, FALLBACK, PRIVACY_WARNING
} = data
