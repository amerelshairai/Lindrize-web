# Lindrize case studies: website content

Four systems, all built in n8n. Every workflow below comes from the live server (checked 7 Dec 2026). The same content is in `work-data.json` for the website. Lines marked **[CONFIRM]** must not appear on the live site until Amer fills them in.

---

## 1. Al-Thakreen Assistant · مساعد الذاكرين

**Badge:** Live client system · نظام عميل يعمل الآن  
**Client line:** Built for a Quran memorisation centre supervisor in Amman  
**Card title:** AI assistant for a Quran centre supervisor · مساعد ذكي لمشرف مركز تحفيظ القرآن  
**Card line:** The supervisor sends a voice note on Telegram. Seven specialist AI agents turn it into parent messages, lesson plans, follow-up plans and weekly reports.  
**Card line (AR):** يرسل المشرف رسالة صوتية على تيليغرام، وسبعة وكلاء أذكياء متخصصين يحوّلونها إلى رسائل للأهالي وتحضير دروس وخطط متابعة وتقارير أسبوعية.  
**Tags:** Telegram · Voice notes · 7 AI agents · Education  
**Workflows:** 9

### The problem
- After a long evening session the supervisor still has to write a progress message for every parent.
- Five subjects, each with its own teaching method and reference book, need lesson preparation every week.
- Each student's memorisation (new and review, required vs done) must be tracked across weeks, then copied into weekly cards in Google Sheets.
- Students who struggle need individual follow-up plans, and someone has to remember to check whether they worked.
- A points and rewards system has to be run fairly, and the supervisor wants honest feedback on his own performance.
- All of this was done by hand, late at night, with the data scattered across notes and sheets.

### The solution
One Telegram assistant that understands voice notes. A main AI router reads every message, decides which of seven tasks it belongs to, and hands it to a specialist agent with its own rules, tools and memory. The supervisor talks; the system writes, calculates, saves and asks only when something is missing.

### How it works
1. The supervisor sends a voice note or a text on Telegram. Only his account is accepted.
2. The voice note is transcribed with the class list as a hint, so student names are spelled correctly. A repeated voice note is never processed twice.
3. The router agent reads the message and the open conversation, and picks the task.
4. The matching specialist agent does the work, using the centre's private database.
5. Anything that writes to a shared sheet or a parent message is shown first, and only saved after the supervisor approves.
6. The answer comes back on Telegram and the conversation state is saved for the next message.

### Key features
- Voice-first: the supervisor talks, the system writes
- Never guesses: when data is missing it asks only about the missing point
- Approval before anything is written to the weekly sheets ("اعتمد")
- Lesson plans built from the centre's own reference books, re-indexed every 2 hours
- Scores always come with evidence; aspects with no evidence get no score
- Seven independent agents: a new task can be added without touching the others
- Deployed a second time for another supervisor, with his own students, subjects and schedule

### KPIs the system measures
- Attendance per student per session
- Memorisation per student: new and review, required vs done
- Supervisor score out of 10 per aspect, with patterns over days
- Follow-up plans created, and whether each one worked
- Incentive points, leaderboard and rewards
- Lesson plans produced (PDF)

### ROI
The return is time and consistency, not sales.
- Parent messages in minutes instead of an evening
- Every student's progress in one place
- Lesson plans built from the centre's own references

**[CONFIRM] real numbers, hidden until filled:**
- Parent message after each session: ___ min by hand → ___ min
- Lesson preparation per subject: ___ min → ___ min
- Weekly student cards: ___ min → ___ min

### Privacy
Student data stays in the centre's private database. No student names or messages appear on this website; the diagrams show the workflow structure only.

### Built with
n8n · OpenAI (GPT-4.1, Whisper, embeddings) · PostgreSQL + pgvector · Google Drive, Docs and Sheets · YouTube search · Telegram

### All workflows in this system (9)

#### 1. Main orchestrator and router · المنسّق الرئيسي والموجِّه
`images/thakreen_main.svg` · 33 steps · Runs on: Every Telegram message from the supervisor
- Accepts messages only from the supervisor's chat
- Transcribes voice notes (Whisper, with the class list as a spelling hint) and skips duplicates
- Loads the open conversation from the database
- Router agent (GPT-4.1) picks one of 7 tasks, cancel, or a direct answer
- Calls the task's sub-workflow, splits long replies, sends them and saves the session

#### 2. Task 1 · Daily report to parents · المهمة 1 · التقرير اليومي للأهالي
`images/thakreen_task1.svg` · 9 steps · Runs on: Supervisor's voice report after a session
- Reads the daily voice report against the class list
- Writes one ready-to-send message for parents that highlights each student's achievement
- Weak points go to the supervisor only, never into the parents' message
- Saves each student's attendance and memorisation (required vs done) to the database

#### 3. Task 2 · Lesson preparation · المهمة 2 · تحضير الدروس
`images/thakreen_task2.svg` · 22 steps · Runs on: "Prepare the lesson for …"
- Searches the centre's reference books (about 90% of the material comes from the reference)
- Follows the teaching method of each of the five subjects
- Suggests interactive questions and videos, clearly marked for the supervisor to check
- Discusses the plan with the supervisor, then produces the final lesson plan as a PDF

#### 4. Task 2b · Reference books → searchable memory · المهمة 2ب · فهرسة كتب المراجع
`images/thakreen_task2b.svg` · 15 steps · Runs on: Every 2 hours
- Checks the reference folder in Google Drive
- Processes only new or changed books; unchanged files cost nothing
- Splits each book into passages, embeds them and stores them in pgvector
- Removes old passages of a changed book first, so nothing is duplicated

#### 5. Task 3 · Supervisor daily self-review · المهمة 3 · التقييم الذاتي اليومي للمشرف
`images/thakreen_task3.svg` · 16 steps · Runs on: Two voice reports after each working day
- Collects the students report and the session/curriculum report (or reuses the saved students report)
- Scores each aspect out of 10, only with evidence from the reports
- Compares with previous days and its development memory to spot patterns
- Saves the analysis and sends a short Telegram summary with one practical tip

#### 6. Task 4 · Weekly report into Google Sheets · المهمة 4 · تعبئة التقرير الأسبوعي
`images/thakreen_task4.svg` · 12 steps · Runs on: Sunday voice report about the finished week
- Attendance and memorisation come from the daily reports; prayer and Quran-sitting counts come from the voice report
- Matches names to the official class list and never guesses between similar names
- Shows a full preview table and lists any missing cells
- Writes to each student's card in Google Sheets only after "اعتمد"

#### 7. Task 5 · Student follow-up planning · المهمة 5 · تحضير متابعات الطلاب
`images/thakreen_task5.svg` · 19 steps · Runs on: "Follow-up for …"
- Looks up the student's profile, recent performance, past follow-ups, weekly scores and points (6 database tools)
- Discusses the case first and asks what it cannot know from the data
- On approval, writes a plan: up to 5 ideas, the right timing and quick checks for the next days
- Records the outcome later, so the next plan learns from it

#### 8. Task 6 · Weekly student review · المهمة 6 · المراجعة الأسبوعية للطلاب
`images/thakreen_task6.svg` · 10 steps · Runs on: "Give me the students report"
- Calculates memorisation, attendance and week-on-week change in code, not by the AI
- Picks the student of the week and the most improved student from the calculated ranking
- Scores behaviour only with evidence, then sends one Telegram message
- Re-running in the same week corrects the record instead of duplicating it

#### 9. Task 7 · Incentive points system · المهمة 7 · نظام الحافز
`images/thakreen_task7.svg` · 17 steps · Runs on: Any message about points or rewards
- Designs and adjusts the rules with the supervisor, saved only after approval
- Records points and rewards for many students in one step
- Shows the leaderboard, weekly points and who needs encouragement
- Writes the end-of-term incentive report

---

## 2. Al Ghazal Plastic Factory · مصنع الغزال للبلاستيك

**Badge:** Live client system · نظام عميل يعمل الآن  
**Client line:** Built for a plastics factory and store in Amman  
**Card title:** AI sales agent for a plastics store · وكيل مبيعات ذكي لمتجر بلاستيك  
**Card line:** Answers every Instagram and Messenger customer, builds the order with the right delivery price, and sends it to the owners for one-tap approval.  
**Card line (AR):** يردّ على كل زبون على إنستغرام وماسنجر، ويجهّز الطلب بسعر التوصيل الصحيح، ويرسله للمالكين للموافقة بضغطة واحدة.  
**Tags:** Instagram · Messenger · Orders · Telegram approvals  
**Workflows:** 3

### The problem
- Customers message on Instagram and Facebook all day while the team is busy in the factory. Messages wait, and some customers buy elsewhere.
- Every order needs the same calculations: product prices, a 3 JOD minimum, and a delivery fee that depends on the area, on urgent vs normal delivery, and on a 3 PM cutoff.
- Customers send voice notes, product photos and documents, not only text.
- Retail and wholesale customers need different handling; wholesale prices must only go to registered businesses.
- Orders taken in chats were easy to forget, and the owners had no daily view of what came in.

### The solution
An AI sales agent that answers on Instagram and Messenger in Jordanian Arabic and turns a chat into a ready order. The owners approve each order from Telegram, can take over any chat, and get a report every morning.

### How it works
1. A customer messages on Instagram or Messenger.
2. The system waits 8 seconds, so several short messages are read as one.
3. Voice notes are transcribed, photos are described and documents are read.
4. The AI agent searches the live product catalogue, answers questions and builds the basket.
5. Before the receipt it asks: normal or urgent delivery? It prices delivery by area and works out the arrival day from the 3 PM cutoff.
6. It creates a pending order and sends an approval card to the owners' Telegram group. The first owner to tap 👍 or ❌ decides, and the customer is told automatically.
7. If a customer asks for a person, gets upset or asks for a discount, the owners are alerted and the AI pauses for that customer.

### Key features
- Understands text, voice notes, photos and documents
- Live product search, basket, totals and receipt, with the minimum-order rule
- Delivery pricing by zone and urgency, with a 3 PM same-day cutoff
- One-tap order approval on Telegram, shared by all owners
- Owner takeover: an owner steps into a chat and the AI stops replying
- Owner AI assistant on Telegram: add, find or remove products, look up customers, orders report
- Wholesale gate: wholesale contact only after a commercial registration is shown
- Escalation with reminders until someone responds; alerts when a reply fails to deliver
- Order watchdog at 30 and 60 minutes; old chat data purged automatically

### KPIs the system measures
- Customers who messaged, by channel (Instagram, Facebook)
- Orders: confirmed, cancelled, waiting for approval
- Product value of orders by channel (excluding delivery)
- Customers who messaged but did not order
- Total incoming messages
- Live alerts: orders pending over 30 minutes, unanswered escalations, failed deliveries

### ROI
More orders answered, fewer pricing mistakes, less typing for the team.
- Every chat outside working hours gets an answer and a ready order
- Delivery fees and totals are calculated the same way every time
- The team approves orders instead of typing quotes

**[CONFIRM] real numbers, hidden until filled:**
- Average customers per day: ___
- Orders per week: ___
- Share of orders placed outside working hours: ___ %
- Average time to approve an order: ___ min

### Privacy
Customer names, phone numbers and conversations stay in the client's private database. The diagrams show the workflow structure only.

### Built with
n8n · OpenAI (chat, voice, image and document reading) · Meta Instagram and Messenger APIs · Airtable · PostgreSQL · Telegram

### All workflows in this system (3)

#### 1. Sales agent · simplified map of the main path · وكيل المبيعات · خريطة مبسطة للمسار الرئيسي
`images/ghazal_overview.svg` · 37 steps · Runs on: Instagram or Messenger message
*A simplified view of the next workflow, for reading. Not a separate workflow.*
- Answers Meta at once, then routes by who is writing: customer or owner
- 8-second message buffer, then voice, image and document handling
- AI agent with catalogue, order and customer tools builds the basket and receipt
- Pending order → approval card on the owners' Telegram → customer notified

#### 2. Sales agent · the full workflow (zoom in) · وكيل المبيعات · سير العمل الكامل
`images/ghazal_main.svg` · 121 steps · Runs on: Instagram, Messenger and owner Telegram
- The complete live workflow, every branch included
- Customer state and AI pause, owner commands and owner takeover
- Owner AI agent for products, customers and reports
- Wholesale gate, discount flag, escalation dedupe and delivery-failure alerts

#### 3. Owner alerts and the 07:00 daily report · تنبيهات المالكين والتقرير اليومي الساعة 7
`images/ghazal_ops.svg` · 27 steps · Runs on: Every 5 minutes, and daily at 07:00 Amman
- Reminds owners about orders still pending after 30 and 60 minutes
- Re-sends escalations nobody answered
- Sends the morning report: customers by channel, orders by status, value, customers who did not order, total messages
- Purges old chat data

#### 4. Phone voice agent · وكيل المكالمات الصوتية · *Pilot, not live*
`images/ghazal_voice.svg` · 22 steps · Runs on: Incoming phone call (voice platform webhook)
- Same catalogue, pricing and delivery rules, adapted for speech: short spoken answers, one question at a time
- Can take an order, check order status and cancel a pending order
- Escalates to the manager on Telegram when it cannot help
- Nightly call and order summary

---

## 3. Darb Al-Yasmeen Travel (demo) · درب الياسمين للسياحة والسفر (تجربة)

**Badge:** Live demo · fictional agency · تجربة حيّة · وكالة وهمية  
**Client line:** A fictional travel agency we built to show the system working end to end  
**Card title:** AI travel sales assistant · مساعد مبيعات السفر الذكي  
**Card line:** Answers Instagram DMs, prices packages and custom trips, collects passports, and hands staff a complete booking with one-tap confirm.  
**Card line (AR):** يردّ على رسائل إنستغرام، ويسعّر البكجات والرحلات المفصّلة، ويستلم صور الجوازات، ويسلّم الموظفين حجزاً كاملاً بتأكيد بضغطة واحدة.  
**Tags:** Instagram · Quotes · Passports · Staff bot · Dashboard  
**Workflows:** 6

### The problem
- Travellers message at night and on weekends; the first agency to answer usually wins the booking.
- Quotes depend on dates, peak season, children's ages and extras, so staff spend their day calculating prices.
- Collecting every traveller's passport details by chat is slow and error-prone.
- Staff and owners have no single place to see bookings, travellers and closed deals.

### The solution
One AI sales assistant behind the agency's Instagram. It answers in Jordanian Arabic or English, prices any package or custom trip from the agency's own sheet, reads passport photos, and sends staff a complete booking with confirm or lost buttons. A private dashboard shows the owner the funnel.

### How it works
1. A traveller sends a DM, a voice note or a photo on Instagram.
2. The message is normalised so the same agent can serve any channel.
3. The agent asks about the trip, recommends packages with their posters, and calculates exact quotes (peak season, children, infants, extras).
4. When the traveller wants to book, it creates the booking request and asks for each traveller's passport photo.
5. AI reads each passport (name, date of birth, nationality, expiry) and checks it is valid 6 months after travel.
6. Staff get a Telegram alert with the full booking and the passport photos, and tap ✅ confirm or ❌ lost.
7. The owner sees inquiries, bookings, revenue and destinations on a private dashboard.

### Key features
- Arabic and English, voice notes included
- Exact quotes for packages and build-your-own trips
- Passport reading with a 6-month validity check; photos stored in a private folder
- Hand-off to a person, with the AI paused for that customer
- Staff Telegram bot that answers questions about bookings and travellers
- One-tap confirm or lost, written straight to the sheet
- Private owner dashboard with login

### KPIs the system measures
- Inquiries by channel
- Quotes given and booking requests created
- Confirmed vs lost bookings
- Quoted revenue and destinations
- Open hand-offs to staff

### ROI
This is a demo with fictional data, so it shows what the system measures, not client results.
- Night and weekend inquiries get an answer and a quote
- Staff receive complete bookings instead of half-finished chats
- The owner sees the funnel without asking anyone

### Privacy
Every package, customer and passport in this demo is fictional or a specimen document.

### Built with
n8n · OpenAI (chat, voice, vision) · Meta Instagram API · Google Sheets and Drive · Telegram

### All workflows in this system (6)

#### 1. 01 · Core AI sales agent · 01 · وكيل المبيعات الأساسي
`images/yasmeen_01_core.svg` · 27 steps · Runs on: A normalised message from any channel
- Opens or resumes the customer's session, supports /reset
- Stays silent while a person has taken over the chat
- AI agent with 10 tools: packages, FAQ, custom options, quotes, customer profile, booking request, travellers, hand-off
- Logs every turn and attaches package posters to the reply

#### 2. 02 · Tools: prices, bookings and staff alerts · 02 · الأدوات: الأسعار والحجوزات وتنبيهات الموظفين
`images/yasmeen_02_tools.svg` · 14 steps · Runs on: Called by the agent's tools
- Reads the agency sheet once, runs the requested tool in code
- Calculates package and custom-trip prices, writes customers, bookings and travellers
- Sends staff a booking alert with confirm / lost buttons
- Forwards passport photos to staff when a booking is complete

#### 3. 11 · Instagram DM entry · 11 · مدخل رسائل إنستغرام
`images/yasmeen_11_instagram.svg` · 22 steps · Runs on: Meta webhook
- Handles Meta's verification and acknowledges every event at once
- Shows "typing…", transcribes voice notes and passes photos to passport intake
- Asks the core agent and sends posters and text back, split to Instagram's limits

#### 4. 05 · Passport photo intake · 05 · استلام صور الجوازات
`images/yasmeen_05_passport.svg` · 5 steps · Runs on: A photo sent in the chat
- Saves the photo to a private Drive folder
- AI vision reads name, nationality, date of birth and expiry (never the passport number)
- Returns a short notice the agent uses to fill the traveller record

#### 5. 10 · Staff bot on Telegram · 10 · بوت الموظفين على تيليغرام
`images/yasmeen_10_staffbot.svg` · 22 steps · Runs on: Staff message or button press
- Staff-only: anyone else is turned away
- Answers questions about bookings, travellers and passports from the live sheet
- Confirm / lost buttons update the booking and the alert message

#### 6. 12 · Owner dashboard · 12 · لوحة المالك
`images/yasmeen_12_dashboard.svg` · 18 steps · Runs on: Owner opens the dashboard link
- Login with attempt limits and a session token
- Builds the funnel, closed deals, revenue and destinations from the sheet
- Totals only, no customer details

---

## 4. Lindrize Growth Engine · محرك النمو في Lindrize

**Badge:** Built for Lindrize · running daily · بنيناه لـ Lindrize · يعمل يومياً  
**Client line:** Our own system: how Lindrize finds, researches and contacts travel agencies  
**Card title:** Lead research and outreach engine · محرك البحث عن العملاء والتواصل معهم  
**Card line:** Finds businesses on Google Maps, researches each website, scores it with AI, and runs a careful email sequence with reply handling and a sales advisor on Telegram.  
**Card line (AR):** يجد الشركات على خرائط جوجل، ويدرس موقع كل شركة، ويقيّمها بالذكاء الاصطناعي، ويدير سلسلة رسائل بريد مدروسة مع معالجة الردود ومستشار مبيعات على تيليغرام.  
**Tags:** Google Maps · AI research · Email · Telegram · 13 workflows  
**Workflows:** 13

### The problem
- Finding the right businesses by hand takes hours, and most lists are full of closed, duplicate or off-target places.
- Researching each business before contacting it is what makes outreach work, and it is the first thing that gets skipped.
- Cold email has to be careful: working hours in each country, daily limits, gaps between sends, opt-outs and bounces.
- Replies need a fast, safe answer, but pricing and sensitive questions must stay with a person.

### The solution
A chain of workflows that runs every day: discovery on Google Maps, website research, AI qualification, an email sequence with strict safety checks, AI reply sorting, and two Telegram tools that keep the owner in control. Any failure anywhere sends an alarm.

### How it works
1. WF1 searches one new map area at a time until the day's target of new leads is reached, and drops off-niche, closed and duplicate places.
2. WF2 reads each website, detects the software the business already pays for, scores spending capacity and runs a cheap AI triage.
3. WF2b finds missing emails and phones on contact pages and public Facebook pages.
4. WF3 runs a deep AI analysis: problems, a workflow to fix them, a demo idea and a message angle. Qualification is decided in code, not by the AI.
5. Leads that miss the bespoke bar but have a valid email move to the email campaign.
6. The sender sends one email at a time, inside each lead's working hours, with calendar slots for a call. The reply handler sorts every reply and holds anything sensitive for the owner.
7. The owner runs everything from Telegram: approve, take over, pause, and get sales advice on live conversations.

### Key features
- Daily lead target with a hard cost cap per run
- Duplicate check by Maps ID, phone, website and name
- Spend-capacity score from real signals, not revenue guesses
- Qualification rules in code, so the same lead always gets the same verdict
- Email safety: daily cap and ramp, random gaps, lead-local working hours, do-not-contact list, mail-server check, one agency per domain
- AI never quotes a price; price, contract and angry replies go to the owner
- Owner-only Telegram console and AI sales advisor
- Failure alarm on every workflow

### KPIs the system measures
- New leads per day vs target
- Qualified vs rejected, with the reason for each rejection
- Emails sent per day (first emails and follow-ups) vs plan
- Replies by type: interested, question, not now, opt-out, bounce
- Calls booked
- Bounce rate over 7 days and queue size in days

### ROI
It replaces hours of manual prospecting every day, so the owner spends his time on calls, not lists.
- Research is done before the first message, every time
- Sending stays within safe limits automatically
- Every reply is sorted within minutes

**[CONFIRM] real numbers, hidden until filled:**
- Hours of manual prospecting replaced per week: ___
- Calls booked per month from the engine: ___

### Privacy
Only public business information is collected. Opt-outs are honoured permanently through a do-not-contact list.

### Built with
n8n · Apify (Google Maps, Facebook pages) · OpenAI · Google Sheets, Gmail and Calendar · n8n Data Tables · PostgreSQL · Telegram

### All workflows in this system (13)

#### 1. WF1 · Discovery on Google Maps · WF1 · الاكتشاف على خرائط جوجل
`images/engine_wf1_discovery.svg` · 16 steps · Runs on: Every 30 minutes, 06:00–11:30 Amman
- Searches one map area per run, with English and Arabic search words
- Stops when the day's target of new leads is met; at most 8 areas a day
- Drops off-niche and closed places, and duplicates by Maps ID, phone, website or name
- Queues new leads and records rejects with a reason

#### 2. WF2 · Website research and triage · WF2 · دراسة الموقع والفرز
`images/engine_wf2_enrich.svg` · 14 steps · Runs on: Daily at 07:00
- Fetches each website and detects platforms, booking systems and paid widgets
- Scores spending capacity from these signals
- A low-cost AI model decides if the lead is worth deeper research

#### 3. WF2b · Contact hunt · WF2ب · البحث عن وسائل التواصل
`images/engine_wf2b_contacts.svg` · 9 steps · Runs on: Daily
- Checks contact and about pages for an email and a phone
- Falls back to the public Facebook page (capped cost per run)
- Keeps only addresses that belong to the business

#### 4. WF3 · Deep AI analysis and qualification · WF3 · التحليل العميق والتأهيل
`images/engine_wf3_qualify.svg` · 12 steps · Runs on: Daily at 09:00
- A strong AI model writes problems, a fix, a demo idea and a message angle per lead
- Separates facts from estimates and never invents names or numbers
- Code applies the qualification rules and assigns a tier

#### 5. Bridge · Soft rejects into the email campaign · الجسر · نقل المرفوضين جزئياً لحملة البريد
`images/engine_bridge_handoff.svg` · 8 steps · Runs on: Daily at 10:30
- Moves only soft rejects that have a verified business email
- Never duplicates a lead, email or domain already in the campaign

#### 6. Email 02 · Sender · البريد 02 · المُرسِل
`images/engine_email02_sender.svg` · 21 steps · Runs on: Every 2 minutes in working hours
- Sends at most one email per run: first emails, then follow-ups
- Checks pause switch, daily cap, gap, the lead's local hours, do-not-contact, mail server and earlier replies
- Offers two free call slots from the calendar
- Any problem skips the run and alerts the owner on Telegram

#### 7. Email 03 · Reply handler · البريد 03 · معالجة الردود
`images/engine_email03_replies.svg` · 24 steps · Runs on: Every 10 minutes
- AI sorts each reply: interested, question, not now, opt-out, bounce
- Stops the sequence for that lead
- Queues safe answers for working hours; holds price, contract and angry replies for the owner
- Detects booked calls in the calendar

#### 8. Email 04 · Daily pacing report · البريد 04 · تقرير الإيقاع اليومي
`images/engine_email04_report.svg` · 8 steps · Runs on: Daily at 17:00
- Writes the pacing table and sends a Telegram summary
- Warns when the lead queue or lead supply runs low

#### 9. WF4 · Outreach engine · WF4 · محرك التواصل
`images/engine_wf4_outreach.svg` · 48 steps · Runs on: Hourly in the morning, plus 09:00 and 13:15 reports
- AI drafts a sales package and first message for each qualified lead
- Sends approved emails and follow-ups, queues Instagram DMs
- Daily call list and a list of what was sent, on Telegram

#### 10. WF5 · Reply conversation engine · WF5 · محرك المحادثة
`images/engine_wf5_conversation.svg` · 39 steps · Runs on: New email reply, or a calendar booking
- Matches the reply to the lead and never talks over the owner
- Answers from the full conversation and the offer document, value first, capped number of turns
- STOP requests go to the do-not-contact list; bookings are captured

#### 11. WF6 · Owner Telegram console · WF6 · لوحة تحكم المالك على تيليغرام
`images/engine_wf6_console.svg` · 22 steps · Runs on: Owner message on Telegram
- Plain Arabic or English commands: approve, take over, give back, attach, pause, resume, status
- Finds the lead by name or city and refuses to guess between two
- Owner-only by chat ID

#### 12. WF7 · AI sales advisor · WF7 · مستشار المبيعات الذكي
`images/engine_wf7_advisor.svg` · 39 steps · Runs on: Owner sends chat screenshots and notes
- Transcribes screenshots on arrival
- Gives two reply options, the next move, risks and what is still unknown
- Removes any price from draft replies automatically; never messages the prospect

#### 13. Failure alarm · إنذار الأعطال
`images/engine_failure_alarm.svg` · 2 steps · Runs on: Any workflow error
- Sends the workflow name, failing step and error to the owner on Telegram
