# Web chat

Web chat puts a small chat in the corner of a website, for you and your friends. Rooms can be pinned to a site or to one page, so the room for your fantasy football league shows up first on that league's page. Messages arrive within about a second.

It is a global Shim *shim*: a change Shim makes to every site you visit, only in your own browser. The messages live in a Supabase project your group owns. Nothing runs on a server of mine.

## What it does

- **Rooms where you already are.** Pin a room to a site, to one page, or to nothing. On a site, its rooms come first and the rest of your rooms follow.
- **Share the page you're on.** One button posts the page's title and link into a room.
- **Invite codes.** Each room has a code. Friends paste it to join.
- **Unread counts** on the chat button and on each room.
- **Out of the way.** It stays a small button until you open it, it doesn't show on pages with a password field, and you can hide it on any site. Alt+Shift+C brings it back there. (Shim's import review flags the password check: the widget only looks for such a field to hide itself, and never reads one.)
- **No "who's online".** Nobody sees which sites you visit. Your friends see only the messages you send.

## Install

1. Install [Shim](https://shimbrowser.com). Live messages need a version newer than 0.8.0. On 0.8.0 the chat says it can't stay live yet.
2. Download [`web-chat.shim`](web-chat.shim) from this folder.
3. In Shim, open the Library, choose **Import**, and pick the file.

## Set up a chat server

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the project's SQL editor, paste the contents of [`supabase.sql`](supabase.sql), and run it.
3. Copy the project URL and its publishable key from the project's API settings.
4. In Shim's sidebar, open Web chat's settings, find the connection named `chat`, and paste the URL and key.
5. Send your friends `web-chat.shim` plus the same URL and key. They do step 4 on their side.

There are no accounts. Everyone holding the key can read every room on that server and post under whatever name they choose, so share the key only with people you trust. Nobody can edit or delete a message through the key.

## Change it

The source is in [`src/`](src): `shim.json` declares the rule and the database connection, and `handlers/chatWidget.js` is the whole widget, plain JavaScript with no build step. The `.shim` file runs that same widget on every site.

- To change your own copy, open Web chat in Shim and describe what you want in the sidebar.
- New messages arrive through `api.db` live reads (`.subscribe(...)` at the end of a read), so there's no polling to tune.

## License

MIT. See [`LICENSE`](../LICENSE).
