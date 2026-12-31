# HabibiChill — Turn Anger Into Reward 🔥➡️🌟

<p align="center">
  <img src="src/assets/habibichill-logo.png" alt="HabibiChill Logo" width="120" />
</p>

<p align="center">
  <strong>The Muslim Anger & Emotional Mastery App</strong><br/>
  Manage anger using Qur'an, Sunnah, and Islamic psychology — in real time.
</p>

<p align="center">
  <a href="https://habibichill.com">🌐 Website</a> ·
  <a href="https://habibichill.com/blogs">📝 Blog</a> ·
  <a href="https://habibichill.com/guides">📚 Guides</a> ·
  <a href="https://habibichill.com/contribute">🤝 Contribute</a> ·
  <a href="https://habibichill.com/legal">⚖️ Legal</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-green.svg" alt="MIT License" />
  <img src="https://img.shields.io/badge/react-18-blue.svg" alt="React 18" />
  <img src="https://img.shields.io/badge/pwa-offline--ready-orange.svg" alt="PWA" />
  <img src="https://img.shields.io/badge/made%20with-❤️-red.svg" alt="Made with Love" />
</p>

---

**Built by:** [Ummah Build](https://ummah.build) · [X](https://x.com/ummahbuild) · [LinkedIn](https://linkedin.com/company/ummah-build)

---

## About

HabibiChill is a free, private, offline-first Progressive Web App designed to help Muslims manage anger using authentic Islamic teachings. It combines Quranic guidance, Prophetic ﷺ traditions, and modern emotional regulation techniques into an accessible, mobile-first experience.

> No account required. No data leaves your device. 100% client-side.

---

## Screenshots

| Home Dashboard | Emergency Flow | Quran & Sunnah |
|---|---|---|
| Quick tools, mood check-in, daily wisdom | 5-step Sunnah anger protocol with inline tools | Listen, read, browse ayahs & hadiths |

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React 18 + TypeScript | UI framework |
| Vite | Build tool with HMR |
| Tailwind CSS | Utility-first styling |
| shadcn/ui | Accessible UI components |
| Framer Motion | Animations & transitions |
| PWA (vite-plugin-pwa) | Offline support & installability |
| localStorage | Client-side data persistence |
| Recharts | Data visualization |

---

## Features

### 🔥 Emergency Anger Protocol
- "CHILL" button with 5-step Sunnah-based calming flow
- **Inline tools**: silence timer, breathing exercise, wudu guide — all embedded within the flow
- Step skip/complete tracking with verification
- Seek Refuge (A'ūdhu billāh) with audio recitation (Alafasy)
- Auto-journal with tactics used and duration tracking

### 📖 Quran & Sunnah Hub
- Dual-action interface: Listen (audio player) + Read (verse-by-verse reader)
- 11 themed surah collections for calmness, protection, and patience
- Anger-relevant ayah collections with Arabic, transliteration, and translation
- 8 authenticated hadiths on anger with full scholarly references
- Bookmarking system for ayahs, hadiths, and duas
- Personalized recommendations based on mood and anger history

### 🧠 Mood Tracking
- Multi-daily mood check-ins with context notes
- Today's mood timeline chart
- 14-day trend analysis
- Time-of-day mood patterns (morning/afternoon/evening/night)
- Mood-anger correlation insights
- Editable mood entries

### 📿 Dhikr Counter
- SubhanAllah (33), Alhamdulillah (33), Allahu Akbar (34) with progress ring
- Auto-advance between phases with completion hadith

### 💧 Wudu Guide
- 11-step interactive tutorial with images and sunnah references

### 🤫 Silence Timer
- Countdown with rotating motivational hadiths and Quran audio

### 🌊 Breathing Exercise
- 4-4-6-2 technique with dhikr integration

### 📓 Anger Journal
- Trigger categories, intensity scale, tactics tracking, reflections
- Expandable recent entries on home with full details

### 🧭 Situation Guides
- 6 real-life scenarios: Marriage, Online, Family, Workplace, Parenting, Traffic

### 📚 Learn Tab
- 8 structured lessons from basics to advanced (Imam Ghazali)
- Completion tracking with localStorage persistence

### 📊 Analytics & Progress
- Weekly anger patterns, intensity trends, trigger breakdown
- Achievement badges and Sabr Points system
- Data export (JSON/CSV) and import

### 📝 Blog & Guides
- SEO-optimized blog with category/tag filtering and URL search params
- Comprehensive guides page with accordion sections

---

## Pages & Routes

| Route | Description |
|---|---|
| `/` | Landing page → Onboarding → App dashboard |
| `/blogs` | Blog listing with search, category, and tag filters |
| `/blogs/:slug` | Individual blog post |
| `/guides` | Islamic anger management guides |
| `/contribute` | Contribution guidelines with MIT license |
| `/privacy` | Privacy policy |
| `/terms` | Terms of service |
| `/legal` | Legal notice |

---

## Development

```sh
npm install
npm run dev
```

Build for production:

```sh
npm run build
```

---

## Deployment

Configured for Vercel with `vercel.json` SPA routing.

```sh
vercel --prod
```

---

## Contributing

We welcome contributions from the Muslim tech community! See our [Contributing Guide](CONTRIBUTING.md) or visit [habibichill.com/contribute](https://habibichill.com/contribute).

- 🐛 [Report a Bug](https://github.com/ummahbuild/habibichill/issues/new?template=bug_report.md)
- 💡 [Request a Feature](https://github.com/ummahbuild/habibichill/issues/new?template=feature_request.md)
- 📖 [Improve Islamic Content](https://github.com/ummahbuild/habibichill/issues/new?template=content_improvement.md)
- 🌍 [Add a Translation](https://github.com/ummahbuild/habibichill/issues/new?template=translation.md)
- 🤝 PRs welcome for all improvements

---

## License

MIT License — see [LICENSE](LICENSE) for details.

© 2025 [HabibiChill.com](https://habibichill.com) — Made with ❤️ by [Ummah Build](https://ummah.build)

### Check public article discovery after deployment

Run `npm run verify:seo` against the production site. You can pass another
public deployment origin as `npm run verify:seo -- https://preview.example.com`.
The check reads each public article directly and verifies its canonical URL,
title and article schema. It also checks sitemap and Atom feed entries,
permanent redirects and the HTTP 404 for an unknown article.

### Notify IndexNow after content changes

Configure `INDEXNOW_KEY` as a 32-character lowercase hexadecimal value in the
production build environment. The build serves the verification file under a
matching root filename when the variable is set. Keep the value out of git.
Once a release is live, set the same variable in your shell and run
`npm run notify:indexnow -- /blogs/example` with the paths that changed. Add `--dry-run` to validate the deployed verification
key and sitemap membership without submitting URLs. IndexNow is independent of
Google Search Console.

### Local audit verification

The branch `fix/audit-accessible-browsing-and-progress` disables automatic Vercel previews through its branch-specific `vercel.json` setting to avoid consuming build resources during the audit. Production and other branches are unaffected. Run `npm test`, `npm run lint`, `npx tsc -p tsconfig.app.json --noEmit`, and `npm run build` locally before review. Use a local browser at 320, 390, 768 and 1440 px to verify onboarding, fixed navigation, audio controls, backup restore, and the calming tools before merging.
