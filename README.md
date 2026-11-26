# Bulbul Hasan, Personal Portfolio & Creative Journey

A five-page personal portfolio website built with HTML5, CSS3 and vanilla JavaScript for the Web Computing course.
Design: soft, rounded card-based layout with a light and dark theme, combining a professional portfolio with a photography journal.

## Pages

| File | Purpose |
|------|---------|
| `index.html` | Home: introduction, portrait and quick facts |
| `about.html` | Background, education table, skills, work experience, leadership, journey timeline |
| `projects.html` | Three project cards, each linking to its GitHub repository |
| `gallery.html` | Photography journal with category filter, lightbox and achievements |
| `contact.html` | Contact details and a validated contact form (frontend only) |

## Folder structure

```
Bulbul-Portfolio/
├── index.html, about.html, projects.html, gallery.html, contact.html
├── css/style.css        all styles (design tokens at the top in :root)
├── js/theme.js          applies the saved light/dark theme before the page draws
├── js/script.js         theme toggle, nav menu, image placeholders, gallery filter, lightbox, form validation
├── images/
│   ├── favicon.svg
│   ├── profile.jpg            your portrait (Home and About)
│   ├── projects/              project-bus.jpg, project-taskly.jpg, project-hospital.jpg
│   └── gallery/               street-01..02.jpg, everyday-01..02.jpg, travel-01..02.jpg, architecture-01..02.jpg
└── README.md
```

## Run locally (VS Code + Live Server)

1. Install [Visual Studio Code](https://code.visualstudio.com/).
2. Open VS Code → Extensions (Ctrl+Shift+X) → search **Live Server** (by Ritwick Dey) → Install.
3. File → Open Folder → choose `Bulbul-Portfolio`.
4. Right-click `index.html` → **Open with Live Server**. The site opens at `http://127.0.0.1:5500/`.

Double-clicking `index.html` also works, but Live Server reloads the page automatically when you save.

## Adding your photos

Until a photo exists, the site shows a labelled placeholder box with the expected file path.
To add a photo, save it with **exactly** that file name in the right folder, the placeholder disappears automatically.

Recommended export settings: JPG, about 1600 px on the long edge, under ~300 KB each.

**Add a new gallery photo:** in `gallery.html`, copy one `<figure class="gallery-item">` block, then change
`data-category` (`street`, `everyday`, `travel` or `architecture`), the image `src`, the `alt` text, title, location, year and caption.
The filter and lightbox pick it up automatically.

## Adding the Hospital Management System link

The Hospital Management System card has no GitHub link yet. When the repository is public, change its `<article>` to an `<a>` like the other two cards in `projects.html`.

## Contact form

The form is validated with JavaScript (`initContactForm` in `script.js`): name, valid email, one purpose, at least one interest, a subject and a message of at least 20 characters.
It does **not** send or store messages, this is stated on the page. A commented `sendMessage()` stub shows where a service such as Formspree could be connected later.

## Put it on GitHub

```bash
cd Bulbul-Portfolio
git init
git add .
git commit -m "Initial portfolio"
git branch -M main
git remote add origin https://github.com/<your-username>/bulbul-portfolio.git
git push -u origin main
```

(Create the empty repository on github.com first: **New repository** → name `bulbul-portfolio` → Public → do not add a README.)

## Deploy with Vercel (live demo link)

1. Go to [vercel.com](https://vercel.com) → **Sign up with GitHub**.
2. **Add New → Project** → import the `bulbul-portfolio` repository.
3. Framework Preset: **Other**. Leave Build Command and Output Directory empty.
4. Click **Deploy**. The site goes live at `https://bulbul-portfolio.vercel.app` (or similar).

Every `git push` to `main` redeploys the site automatically.

## Credits

- Fonts: [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) and [DM Sans](https://fonts.google.com/specimen/DM+Sans) via Google Fonts.
- All photographs and content © Bulbul Hasan.
