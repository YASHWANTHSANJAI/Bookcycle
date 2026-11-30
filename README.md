# 📚 BookCycle

**Pass the power of knowledge on.** BookCycle lets students donate, swap or sell their used textbooks to other students. Owners post the exact condition of each book and set their own price. Interested students send a request, and the owner parcels the book over (or hands it over in person).

> Built because many students can't afford new books, and finding a used copy is harder than it should be.

## 📸 Screenshots

| Home | Hero profile |
|---|---|
| ![Home](docs/home.png) | ![Profile](docs/profile.png) |
| **Requests** | **Night patrol theme** |
| ![Requests](docs/requests.png) | ![Dark](docs/dark.png) |

## ✨ Features

**Books**
- Post books with up to 3 photos (we draw a comic cover automatically if there's no photo)
- Honest condition system: 4 grades plus flags for highlighting, writing, missing pages and cover damage, and a required written description
- Three listing types: **Sell** (owner sets the price), **Donate** (free), **Exchange** (swap for a book you want)
- Delivery options: 📦 parcel and/or 🤝 pickup
- Edit or delete your own listings

**Finding books**
- Search by title, author, subject or class
- Filters: school vs college, specific institution, city, condition, listing type, max price
- Sort by newest, price or best condition

**Requests (the full journey)**
`Requested → Accepted → Shipped (courier + tracking ID) → Received`
- Owners accept, decline or release; accepting reserves the book and declines the other waiting requests
- Buyers can cancel, and confirm when the book arrives
- Address and phone validation; you can't request your own book or send duplicate requests

**Hero profile**
- Comic-style hero card with profile photo, hero alias, catchphrase, rank (Rookie → Library Legend) and stats
- 3 card frames: Classic Panel, Holo Foil, Noir Ink

**🎨 Suit Up (customization)**
- 8 hero colour universes: Arc Reactor, Web Slinger, Super Soldier, Thunder God, Vibranium, Gamma Rage, Mystic Arts, Cosmic Spark
- Daylight paper / Night patrol (dark mode)
- 6 headline fonts (Bangers, Luckiest Guy, Bebas Neue, Anton, Permanent Marker, Black Ops One) and 5 body fonts
- Text size, halftone dot strength, ink outline thickness, tilted panels
- Sound-effect bursts (KAPOW!, THWIP!, SNIKT!) on actions, and an animation toggle
- Fully responsive with a mobile bottom nav

## 🚀 Run it locally

```bash
npm install
npm run dev
```
Open the link it prints (usually http://localhost:5173).

**Demo account:** click "Try the demo account", or log in with `demo@bookcycle.app` / `hero123`.
Other demo users: `priya@`, `arjun@`, `meena@bookcycle.app` (same password).

## 🛠 Tech

- React 18 + Vite 5
- No backend yet: data is stored in the browser's `localStorage` (passwords are SHA-256 hashed)
- Hash-based routing, so it works on GitHub Pages with no server config
- GitHub Actions workflow deploys automatically to GitHub Pages

## 🗺 Roadmap

- [ ] Real backend (Firebase / Supabase) so users on different devices can trade
- [ ] In-app chat between buyer and owner
- [ ] UPI payment link for sold books
- [ ] Ratings after each completed exchange
- [ ] Tamil and Hindi language options

## ⚖️ Note

The comic styling is fan-inspired. BookCycle is not affiliated with any comic publisher, and it uses no official characters or logos.

## 👤 Author

**Yashwanth Sanjai S** · B.Tech ECE, Kalasalingam Academy of Research and Education
[Portfolio](https://yashwanthsanjai.vercel.app) · [GitHub](https://github.com/YASHWANTHSANJAI)

MIT License
