# Portfolio Generator

Turn a resume, a LinkedIn profile and a GitHub account into a portfolio website you can download as one file and put anywhere.

1. Add your resume, name, GitHub ID and LinkedIn ID. A photo is optional.
2. Check what was found, correct it, and choose what to show.
3. Choose one of six designs.
4. Download the finished website as a single `index.html`.

Your resume, photo and corrections stay in your browser. The server only reads your public GitHub profile.

## The designs

| Design | What it is for |
|---|---|
| Hello | A developer's page: your photo, your own words, then your repositories |
| Feature | Your best project as a poster, printed from the tools you built it with |
| Path | Every job, project and degree on one chart, drawn to scale |
| Proof | Your skills fill the screen, and each one opens the work behind it |
| Walkthrough | Slides for interviews and calls |
| Simple | Everything on one plain page |

## Run it

You need Node.js 22.18 or newer. There is no database, and no key is required.

```bash
npm ci
npm run dev
```

Then open http://localhost:3000.

GitHub lets a server without a token make 60 requests an hour, and one new portfolio uses two or more. That is enough to try it out. Before you publish it, copy `.env.example` to `.env.local` and add a `GITHUB_TOKEN` with no permissions, which raises the limit to 5,000. When the server reaches its limit, the visitor's own browser reads GitHub instead, and if that fails too they can continue with their resume alone.

## Put it online

It is a standard Next.js app, so any host that runs Next.js works. Set `GITHUB_TOKEN` there, and change the name and links in `lib/site.ts` to your own.

## How it is built

| Place | What it does |
|---|---|
| `app/page.tsx` | The first screen: reads the resume and saves it in the browser |
| `app/[username]/page.tsx` | The details screen, the gallery and the finished website |
| `lib/github.ts` | Reads the public profile and picks up to 12 repositories to show |
| `templates/deck-data.ts` | Reads resumes, prepares photos and stores details in the browser |
| `templates/five/` | The six designs and the download |
| `tests/` | Tests with fictional people |

GitHub answers are kept for an hour, so a change on GitHub can take that long to appear.

## Known limits

- A scanned resume has no text to read. Export a PDF from your editor instead.
- LinkedIn does not let other sites read profiles, so your LinkedIn ID is used only as a link.
- Private repositories cannot be included.
- Details are saved in one browser. Opening your page somewhere else shows only what is on GitHub.

## Licence

[MIT](LICENSE)
