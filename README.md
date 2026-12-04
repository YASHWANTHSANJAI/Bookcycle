# 📚 BookCycle

**Pass the power of knowledge on.** BookCycle lets students donate, swap or sell their used textbooks to other students. Owners post the exact condition of each book and set their own price. Interested students send a request, and the owner parcels the book over (or hands it over in person).

> Built because many students can't afford new books, and finding a used copy is harder than it should be.

## 📸 Screenshots

| Home | Profile card |
|---|---|
| ![Home](docs/home-nano.png) | ![Profile](docs/profile-nano.png) |
| **Requests** | **Customise panel** |
| ![Requests](docs/requests-nano.png) | ![Customise](docs/customise-nano.png) |

## ✨ Features

**Books**
- Post books with up to 3 photos (a nano-gradient cover is generated automatically if there's no photo)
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
- Profile card with photo, display alias, tagline, rank (Rookie → Library Legend) and stats
- 3 card frames: Glass, Holo foil, Carbon

**🎨 Nanotech theme and Customise panel**

BookCycle uses the same fluid "nanotech" look as the portfolio and SeniorConnect: liquid-glass panels with a moving metal border, assembling page transitions, a pointer-reactive background and a circular colour wave when you change suit. Open the sliders button in the top bar to customise:
- 7 suits: Mark 85, Nano Arc, Bleeding Edge, Rescue, Vibranium, Stealth and the light Liquid Silver
- 8 accent colours plus a custom colour picker
- 3 shapes (Fluid, Balanced, Sharp) and 3 motion levels (Full, Calm, Off)
- 4 backgrounds (Nanoparticles, Liquid aurora, Blueprint grid, Plain) with an intensity slider
- Glass opacity slider
- 6 headline fonts and 4 body fonts, plus a text-size slider (90 to 125%)
- Comfortable or compact density
- 3 book-card layouts (Grid, List, Large tiles) and 3 profile-card frames
- Switches for 3D card tilt, cursor glow and action pulses
- Everything saves on the device. Fully responsive with a floating mobile bottom nav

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

The suit names are inspired by the nanotech look used across my projects. BookCycle is not affiliated with any film or comic studio, and it uses no official characters or logos.

## 👤 Author

**Yashwanth Sanjai S** · B.Tech ECE, Kalasalingam Academy of Research and Education
[Portfolio](https://yashwanthsanjai.vercel.app) · [GitHub](https://github.com/YASHWANTHSANJAI)

MIT License
