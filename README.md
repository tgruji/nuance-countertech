# Nuance — a countertechnology prototype

**Live demo: https://tgruji.github.io/nuance-countertech/**

A LinkedIn-inspired professional network built for the University of Cambridge R175 Countertechnologies
project. It shows a redesign in which a "connection" is no longer one undifferentiated thing. All people,
organisations and posts are fictional. There is no real API: data is local mock data persisted in `localStorage`.

## Run locally

Requires [Node.js](https://nodejs.org/) 20.19+ or 22.12+ (check with `node -v`).

```bash
git clone https://github.com/tgruji/nuance-countertech.git
cd nuance-countertech
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173). Stop it with Ctrl + C.

## Features

1. **Compare menu** (top right of the navbar): switch between **Nuance** and **Standard LinkedIn**
   (one-click connections, "· 1st" labels, "500+ connections") on the same network, and turn each
   Nuance feature on or off on its own: **Buffer period**, **Faceted connections** and **Renewal system**.
   The feature switches are greyed out in Standard mode.
2. **Buffer period (Met list)**: **Connect** adds the person to your **Met list** instead of sending an
   invitation. Each entry has a 7-day buffer period: confirm (describe the relationship and send the
   invitation) or dismiss. Unconfirmed entries are removed from the Met list after
   7 days, and only a new Connect request restarts the process. With the buffer off, Connect goes
   straight to the invitation step.
3. **Faceted connections**: every connection has two tags, plus a short description in your own words:
   - a **relationship tag**: Collaborator, Mentor, Mentee, Colleague, Classmate, Event contact,
     Online contact, or **Something else** (your own wording);
   - a **depth tag**, from fixed presets: Met briefly, Had a conversation, Worked together, Interacted
     regularly.

   Both people's descriptions are kept and shown side by side; neither overrides the other.
   Where the two descriptions differ, a small marker appears next to the person's name.
4. **Invitations** (My Network): see how the sender describes the relationship, then *Agree & accept*,
   *describe it differently*, *Follow instead*, or *Ignore*.
5. **Renewal system**: connections are listed under **Due for reflection** and in **Notifications** at intervals set by their depth
   tag (met briefly 6 months, had a conversation 9, worked together 12, interacted regularly 18; one
   6-month cycle when faceted connections are off). Nothing is removed automatically.
6. **Reflect** (on every connection and profile, at any time): confirm the description is still accurate,
   update the tags and description, switch to **Follow**, or remove the connection.
7. **Profiles** show the total followers and connections, a breakdown of connections by depth, and
   "How you know each other" with both sides' descriptions.
8. **Reset demo** (navbar) restores the original data after a confirmation.

## Where things live

| Path | What it holds |
| --- | --- |
| `src/types.ts` | Data model (Person, Connection, Invitation, …) |
| `src/lib/relationships.ts` | Relationship tags, depth tags, colours and review intervals. Edit this to change the vocabulary |
| `src/data/mockData.ts` | Fictional people, connections, invitations, posts, messages |
| `src/store/AppContext.tsx` | App state, actions, and localStorage persistence |
| `src/components/` | Navbar (incl. Compare menu), post cards, relationship form, connect/reflect modals, Met list, … |
| `src/pages/` | Home, Network, Profile, Messaging, Notifications |
