# JAZA Media Meta app: settings and App Review texts

Everything to paste into the Meta app at developers.facebook.com. Written 2026-12-23.
Copy the text blocks as they are; change anything in [brackets].

The app serves JAZA Media's own business software (the JAZA Group OS / CRM at admin.jazamedia.work).
It does four things:

1. Scheduled posting to Facebook Pages and Instagram.
2. Post and Page results.
3. Ads monitoring.
4. Lead form sync.

It works only on Pages and ad accounts that JAZA Media owns or that clients have shared with JAZA
Media's Business Manager.

---

## 0. Before you start (you)

- [ ] **Business verification:** Business Settings → Security Centre → Start verification. Have the
      DTI or SEC registration, a utility bill or bank statement with the business address, and the
      business phone. It takes a few days, so start first.
- [ ] **Pages live:** deploy the website so these open publicly (Meta checks them):
      - https://jazamedia.com/privacy
      - https://jazamedia.com/data-deletion
      - https://jazamedia.com/terms
- [ ] **Legal check:** have a lawyer review the privacy and data deletion pages. They follow common
      practice and the Data Privacy Act, but they are not legal advice.
- [ ] **App icon:** 1024 × 1024 PNG, JAZA logo on a solid background.

## 1. Create the app (you)

developers.facebook.com → My Apps → **Create app**

| Field | Value |
| --- | --- |
| App name | `JAZA Media` (must not contain "Facebook", "Meta" or "Instagram") |
| App contact email | `admin@jazamedia.com` |
| Use cases | **Manage everything on your Page**, **Manage messaging & content on Instagram**, **Create & manage ads with Marketing API**, **Capture & manage ad leads with Marketing API** |
| Business portfolio | JAZA Media |

## 2. App settings → Basic

| Field | Value |
| --- | --- |
| Privacy Policy URL | `https://jazamedia.com/privacy` |
| Terms of Service URL | `https://jazamedia.com/terms` |
| User data deletion | **Data deletion instructions URL** → `https://jazamedia.com/data-deletion` |
| Category | Business and pages |
| App domains | `jazamedia.com`, `jazamedia.work` |
| Website (Add platform → Website) | `https://admin.jazamedia.work` |

**Facebook Login for Business → Settings → Valid OAuth Redirect URIs:**
`https://admin.jazamedia.work/admin/settings/connections/meta/callback`
(The "Connect Facebook" page I build next uses this address. Confirm it once it's built.)

## 3. Which access you need

| Who uses it | Access level | App Review needed? |
| --- | --- | --- |
| Only JAZA staff, on Pages and ad accounts JAZA manages | **Standard access.** Give each staff member a role on the app (App roles → Roles → Testers or Developers). | No, but business verification and the URLs above are still required, and the app must be Live. |
| Clients log in with their own Facebook account | **Advanced access** for each permission | Yes, sections 4–6 below |

Start with standard access. Submit for advanced access when clients need to connect their own
accounts. Meta changes these rules, so confirm in App Review → Permissions and features, which shows
the access level of each permission.

## 4. Permissions and why we need them

Paste each "Why" into App Review → Permissions and features → **Request advanced access** → "Tell us
how you'll use this permission".

### pages_show_list
**Why:** JAZA Media is a marketing agency. After a staff member connects their Facebook account, our
app lists the Facebook Pages they manage (JAZA Media's own Page and client Pages shared with our
Business Manager). They choose which Pages our scheduling and reporting tools may work with. We only
show the Page name and picture, and store only the chosen Page IDs.

### pages_manage_posts
**Why:** Our team writes posts for the Pages we manage. Each post goes through internal review and
client approval in our app. At the scheduled time, our app publishes the approved post (text, photos
or video) to that Page. We never post without a person creating and approving the post, and we only
post to Pages the user chose.

### pages_read_engagement
**Why:** After a post is published, our app reads its likes, comments, shares and reach. That way the
team and the Page owner can see how each post performed in their monthly report, and we can confirm a
scheduled post went out. We also need it to read the Page's own details (name, picture) on the list
of connected Pages.

### read_insights
**Why:** Our monthly client reports show Page-level results (reach, followers gained, engagement) for
the Pages we manage. Our app reads these Page Insights and shows them in the report. The data is
shown only to JAZA staff and the Page owner.

### instagram_basic
**Why:** For Instagram business accounts linked to the Pages we manage, our app reads the account
name, profile picture and media list. Staff then choose the account to post to, and see what was
published.

### instagram_content_publish
**Why:** Same flow as Facebook posting: approved posts (photos, carousels, Reels) are published to the
client's Instagram business account at the scheduled time. Nothing is published without a person
creating and approving it.

### instagram_manage_insights
**Why:** Our monthly reports include each Instagram post's reach, likes, comments and saves, and the
account's follower growth. Our app reads these insights for the accounts we manage.

### ads_read
**Why:** We run Meta ads for our own business and our clients. Our app reads campaign, ad set and ad
results (spend, impressions, clicks, leads, cost per result, purchases and ROAS) for ad accounts we
manage. This feeds our internal ads dashboard and alerts (for example "spent ₱X with no leads"), and
the client's monthly report. It is read-only.

### business_management
**Why:** Our clients share their Pages and ad accounts with JAZA Media's Business Manager instead of
giving us their personal logins. Our app needs this permission to list the Pages and ad accounts
shared with our business, so staff can connect the right client assets.

### leads_retrieval
**Why:** When people fill in an instant form on ads we run, our app fetches the lead (name, email,
phone and form answers) and creates it in the business's CRM. The team can then reply within minutes,
not after a manual CSV download. Leads are visible only to the team managing that business and are
deleted on request (see our data deletion page).

### pages_manage_metadata
**Why:** Needed to subscribe our app to the Page's `leadgen` webhook. That way new lead form
submissions reach our CRM straight away instead of being checked on a timer.

### (later, only if needed) ads_management, pages_messaging
Don't request these yet. Add them only when the app can pause or scale ads, or create leads from
Messenger conversations. Each one needs its own recording.

## 5. Review instructions (App Review → "Provide verification details")

```
Our app is JAZA Media's internal business software at https://admin.jazamedia.work.

Test account: sign in at https://admin.jazamedia.work/login with
  Email: [reviewer test account email]
  Password: [given in the secure field below]
The account is a staff account with sample data only.

1. After signing in, open Settings → Connections and click "Connect Facebook".
2. Log in with your Facebook test user and grant the requested permissions. Choose the test Page
   "[Test Page name]" and the ad account "[test ad account]".
3. Posting (pages_manage_posts, instagram_content_publish):
   Social Media → New post → choose the test Page → write text and add a photo → Submit for review →
   Approve → set the time to 2 minutes from now → Schedule. After 2 minutes the post appears on the Page.
4. Results (pages_read_engagement, read_insights, instagram_manage_insights):
   open the published post in Social Media; reach, likes and comments show under "Results".
5. Ads (ads_read): Marketing → Ads shows spend, results and cost per result for the test ad account.
6. Leads (leads_retrieval, pages_manage_metadata): submit the test lead form with the Lead Ads Testing
   Tool (developers.facebook.com/tools/lead-ads-testing). The lead appears in CRM → Leads within a minute.
```

Create a **reviewer test account** in the CRM with sample data only (no real client data), and a test
Page and test ad account. Don't give reviewers a real staff login.

## 6. Recording scripts (one per permission, or one video covering several)

Meta wants a screen recording that shows: the Facebook login, the permission being granted, and the
feature using it. Record at 1280 × 720 or larger, in English. Show only sample data, and add captions
or clicks with short on-screen notes.

**Video A: login and Page list (pages_show_list, business_management)**
1. Show the CRM signed in. Open Settings → Connections.
2. Click **Connect Facebook**. Show the Facebook login dialog and the permissions screen. Click Continue.
3. Back in the CRM, show the list of Pages and ad accounts. Tick the test Page and Save.

**Video B: scheduled posting (pages_manage_posts, instagram_basic, instagram_content_publish)**
1. Social Media → New post. Choose the test Page and its Instagram account.
2. Write the caption, add a photo, and submit for review. Approve it.
3. Schedule it 2 minutes ahead and wait (cut the wait). Show the status change to Published.
4. Open the Facebook Page and the Instagram account in another tab, and show the post is live.

**Video C: results (pages_read_engagement, read_insights, instagram_manage_insights)**
1. Open the published post in Social Media and show reach, likes and comments.
2. Open Client Reports and show the Page and Instagram results section.

**Video D: ads monitoring (ads_read)**
1. Marketing → Ads. Choose the test ad account.
2. Show campaigns with spend, results, cost per result, and an alert.

**Video E: leads (leads_retrieval, pages_manage_metadata)**
1. Open the Lead Ads Testing Tool and submit a test lead on the test Page.
2. Switch to the CRM → Leads and show the new lead with its form answers. Open it.

## 7. Data handling questions (App Review → Data handling)

| Question | Answer |
| --- | --- |
| Do you share Platform Data with third parties? | Only with **service providers** that host our software: Supabase (database), Vercel (website hosting). Not sold, not shared for advertising. |
| Data processors | Supabase Inc. (database and functions), Vercel Inc. (hosting) |
| Responsible entity | JAZA Media, Philippines |
| Do you comply with national security requests? | We disclose data only when legally required, after legal review. We have not received such a request. |
| Security | Encryption in transit (HTTPS) and at rest; access tokens stored encrypted and never shown to staff; row-level access rules; staff-only accounts with roles; audit log. |
| Deletion | Data deletion page; deletion within 30 days of request; tokens deleted within 30 days of disconnect. |

## 8. After approval

- Switch the app to **Live** (top bar toggle).
- Send me the **App ID** and confirm the redirect URI. Put the **App Secret** in Supabase secrets
  yourself as `META_APP_SECRET`; I'll never ask you to paste it in chat.
- I'll then build, in this order: ads monitoring → lead form sync → scheduled posting → results.
