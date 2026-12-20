# shanmomin10.com

This is the standalone export of your personal archive, including the current mobile layout, typefaces, five social menu items, and editable sample content. It needs no build process, framework, backend or paid hosting. The site loads plain JSON content in the browser. Your edits in this independent copy do not automatically change the original ChatGPT-hosted preview.

## Start here

1. Extract the ZIP into a folder.
2. Open that folder in VS Code (File > Open Folder).
3. In the VS Code terminal (PowerShell on Windows), run `py -m http.server 8000` if Python is installed. On macOS/Linux use `python3 -m http.server 8000`. Open http://localhost:8000. Press Ctrl+C in the terminal to stop the server. Don't just double-click index.html: browser security can block local JSON requests. Alternatively use a local static-server extension.
4. Edit the JSON files under `content/`. Save and reload the browser. Change only content at first; the design and behavior are in other files.

## What's in the folder?

| File | Purpose |
|---|---|
| index.html | Overall page, navigation and terminal markup |
| style.css | Colors, fonts, mobile layout, visual designs for each entry |
| app.js | Loads and sorts JSON, generates entries, handles menus and commands |
| content/about.json | Name, bio, circular profile picture and "yo" links |
| content/books.json | Book titles, reading status and rating |
| content/films.json | Film titles and thoughts |
| content/shows.json | Series titles, watch status and thoughts |
| content/music.json | Artists, albums, favorites, ratings and thoughts |
| content/quotes.json | Quotes, authors and sources |
| content/thoughts.json | Journal-style entries |
| content/memories.json | Photos, captions, locations |
| assets/ | Local images and licensed fonts |
| .nojekyll | Tells GitHub Pages to serve this plain static site without Jekyll |

## Add entries without writing JavaScript

Each collection JSON file is an array: a list surrounded by square brackets. Each entry is an object surrounded by curly braces. Objects are separated by commas, with no trailing comma after the final object. Use double quotes around text, and a unique, URL-safe id per entry. Dates are strings in YYYY-MM-DD format; the app sorts by date automatically, with newest entries first. Add `tags` as an array of strings or leave it empty. Remove the sample objects when you have real entries; use `[]` to keep a collection empty.

For each example below, replace the example values with your own. To add an object, insert it inside the existing array, separated from the previous object by a comma. Don't insert a new pair of outer square brackets.

### Quotes — content/quotes.json

An entire working file with two entries:

```json
[
  {
    "id": "quote-001",
    "quote": "Paste your first quote here.",
    "author": "Author's name",
    "source": "Book or other source",
    "date": "2026-12-19",
    "tags": []
  },
  {
    "id": "quote-002",
    "quote": "Paste your second quote here.",
    "author": "Author's name",
    "source": "Source",
    "date": "2026-12-20",
    "tags": []
  }
]
```

### Books — content/books.json

```json
{
  "id": "book-001",
  "title": "Book title",
  "author": "Author's name",
  "date": "2026-12-19",
  "status": "Reading",
  "rating": null,
  "tags": []
}
```

The rating is a number out of 10. When finished, change status to `Finished` and rating from `null` to a number such as `8`. Use consistent status spellings if you want them grouped in the filter.

### Films — content/films.json

```json
{
  "id": "film-001",
  "title": "Film title",
  "date": "2026-12-19",
  "thoughts": "Write your review here.",
  "tags": []
}
```

### Shows — content/shows.json

```json
{
  "id": "show-001",
  "title": "Series title",
  "date": "2026-12-19",
  "status": "Watching",
  "thoughts": "Write what you think.",
  "tags": []
}
```

Change the status to `Watched` when you're done. Consistent spellings make the filter useful.

### Music — content/music.json

```json
{
  "id": "music-001",
  "title": "Album title",
  "album": "Album title",
  "artist": "Artist name",
  "date": "2026-12-19",
  "favoriteTracks": ["Favorite song", "Another favorite song"],
  "status": "Listening",
  "rating": 8,
  "thoughts": "Write your thoughts here.",
  "tags": []
}
```

Media items can also include `"cover": "assets/covers/album.jpg"` if you actually put that image file in the specified folder. Use artwork you have permission to use.

### Thoughts — content/thoughts.json

```json
{
  "id": "thought-001",
  "title": "Title",
  "date": "2026-12-19",
  "summary": "Optional short summary.",
  "body": "Your first paragraph.\n\nYour second paragraph.",
  "tags": []
}
```

Use the literal escape sequence `\n` for a line break in JSON; `\n\n` for a blank line. The site displays the body as plain text (not Markdown). To include a double quote inside a JSON text value, escape it with a backslash: `\"`.

### Memories — content/memories.json

Create an `assets/memories/` folder, save your photo as `day.jpg`, then use:

```json
{
  "id": "memory-001",
  "title": "Memory title",
  "date": "2026-12-19",
  "location": "",
  "note": "Write a caption here.",
  "photos": [
    {
      "src": "assets/memories/day.jpg",
      "alt": "Describe the photograph."
    }
  ],
  "tags": []
}
```

Add more photo objects separated by commas to show a group of photos. Keep image paths relative, use filenames without spaces, and match filename capitalization exactly.

### Profile photo and About

Put your chosen photo in `assets/profile.jpg`. Open `content/about.json` and edit only these fields, keeping the remaining fields, commas and links array intact:

```json
"bio": "Write your short bio here.",
"avatar": "assets/profile.jpg"
```

The circle displays on the home page; the name and bio appear in About. When avatar is empty, it displays initials. Keep the existing links array with Insta, Beli, Goodreads, Letterboxd and Spotify. When you get your Spotify profile URL, change that item's empty url to the URL. You can then remove the placeholder field or set it to false. Until then it is a focusable button that does not navigate.

## Make it live using GitHub Pages

1. Create a public GitHub repository named with your *actual GitHub username* followed by `.github.io`, for example `YOUR-USERNAME.github.io`. You don't have to name your GitHub account shanmomin10.
2. Upload the **contents** of this extracted folder to the repository's top level, including index.html, app.js, style.css, content/, assets/, README.md and .nojekyll. Do not upload the ZIP itself as your site or put all these files in a nested directory.
3. Open your repository's Settings > Pages. Choose Deploy from a branch, main, /(root), and save. After GitHub finishes publishing, open the address shown in Pages.
4. Edit any JSON file through GitHub's pencil/edit button and commit changes, or clone the repo and edit using VS Code + Git. Updates published from main will appear on the website. Check the Actions/Pages deployment status if a change has not appeared yet.
5. Your repository and hosted website are public. Never upload private photos, notes, secrets or your entire Obsidian vault. Deleting something from Git does not necessarily erase its history.

Official setup guides:
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Buy and connect shanmomin10.com

The domain is an address, not the hosting. You can host on GitHub Pages and buy the domain at a registrar such as Porkbun. Search for your exact domain, confirm availability and registration/renewal pricing, and purchase it only if it is available. Enable renewal and registration privacy if offered. A hosting bundle is unnecessary.

Before pointing DNS to Pages, verify the domain in your GitHub *account* Settings > Pages. Add the domain and follow the supplied TXT-record verification steps. Then add shanmomin10.com under your *repository* Settings > Pages > Custom domain and save it.

At your registrar's DNS management page, enter these records (if they are still the values in GitHub's official documentation):

| Type | Host/name | Value |
|---|---|---|
| A | @ (or blank for the root) | 185.199.108.153 |
| A | @ (or blank for the root) | 185.199.109.153 |
| A | @ (or blank for the root) | 185.199.110.153 |
| A | @ (or blank for the root) | 185.199.111.153 |
| CNAME | www | YOUR-USERNAME.github.io |

Replace YOUR-USERNAME with your actual GitHub username. Remove conflicting default parking records for these names, not unrelated DNS records. Leave the verification TXT record in place. After DNS and GitHub's certificate are ready (may take up to 24 hours), enable Enforce HTTPS in repository Pages settings. Keep the CNAME file that GitHub creates. No wildcards.

- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- https://kb.porkbun.com/article/68-how-to-edit-dns-records-for-your-domain

## Architecture

index.html loads style.css and app.js. On startup JS fetches content/*.json, renders the selected section according to the hash (such as #quotes), and combines all collections into the home feed by date. There is no separate homepage feed to update. CSS gives each entry type a different design. The terminal is an allowlisted site navigation interface, not a system shell.

Available commands include help, ls, cd home/media/books/films/shows/music/quotes/thoughts/memories/about, cd ~, random quote, search <term>, clear, whoami and reboot. Up/down arrow keys cycle command history.

Obsidian can be supported later by exporting selected public Markdown notes into thoughts.json. Keep your source vault private; do not sync the full vault into a public repo.

## Assets and licenses

DM Mono and Latin Modern Mono are self-hosted; the earlier Space Mono font files remain available, along with their licenses. To use another font, edit the --mono and --display variables and font-face declarations near the top of style.css.

FC Barcelona crest source: https://pngimg.com/image/21844 — club emblem used as a fan reference. Club artwork is not part of an original open-source design license; verify your permission or replace it before public use if necessary.
