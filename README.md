# NutriQ (CalorieTrack)

A lightweight web app to track your daily calories and macronutrients. Set a calorie budget, add foods by category (protein, carbs, fats…) and instantly see the balance between what you eat and what you planned.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![No dependencies](https://img.shields.io/badge/dependencies-0-success)

---

## ✨ Features

- 🎯 **Daily calorie budget** — set how much you want to consume and the app calculates the balance (surplus, deficit or balanced).
- 🗂️ **Customizable categories** — group foods into protein, carbs, fats, or any category you need; add as many as you want.
- 🧮 **Automatic calculation** — real-time sum of consumed calories vs. budget.
- 🌗 **Light / dark mode** — toggle with a single click; the preference is saved in `localStorage` and applied on page load to prevent flash of unstyled content (FOUC).
- 💾 **Local persistence** — state is automatically saved in the browser; you won't lose data on reload.
- 📱 **Responsive design** — adapts to mobile, tablet and desktop.
- ⚡ **Zero dependencies** — pure HTML + CSS + JavaScript. No `npm install` or build step required.

---

## 🚀 Installation & Usage

There is no installation process: the project is 100% static. You have two options:

### Option A — Open directly
1. Download or clone the repository.
2. Double-click `index.html` or open it with your favorite browser.

```bash
# Clone the repository
git clone https://github.com/YOUR-USER/nutriQ.git
cd nutriQ
```

### Option B — Local server (recommended)
Some browsers restrict `localStorage` on `file://`. If you want to avoid that, spin up a local server with any of these commands:

```bash
# With Python 3
python -m http.server 8000

# With Node.js (npx)
npx serve .

# With PHP
php -S localhost:8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

---

## 🧑‍💻 How to use

1. Enter your daily **calorie budget** in the main field.
2. Click **"Add category"** to create the ones you need (e.g. *Breakfast*, *Lunch*, *Snack*).
3. Inside each category, add foods along with their calories.
4. The app displays in real time:
   - Total consumed
   - Difference against the budget
   - Status: **Surplus**, **Deficit** or **Balanced**
5. Use the reset button to clear everything and start over.

> All data is stored in your browser. No information is sent to any server.

---

## 🛠️ Tech Stack

- **HTML5** — semantic structure.
- **CSS3** — responsive design, CSS variables and dark mode.
- **JavaScript (vanilla)** — calculation logic, persistence and DOM handling.

No framework or external library is used. All the code lives in these three files:

| File          | Description                                          |
| ------------- | ---------------------------------------------------- |
| `index.html`  | Page structure and main form.                        |
| `styles.css`  | Styles, light/dark theme and responsive layout.      |
| `script.js`   | Application logic, calculations and persistence.     |

---

## 📁 Project Structure

```
nutriQ/
├── index.html
├── styles.css
├── script.js
├── .gitignore
└── README.md
```

---

## 🤝 Contributing

Contributions are welcome! If you want to improve the app:

1. Fork the repository.
2. Create a branch with your feature: `git checkout -b feature/my-improvement`
3. Commit your changes: `git commit -m "Add X improvement"`
4. Push to your branch: `git push origin feature/my-improvement`
5. Open a Pull Request.

---

## 📝 License

This project is under the license you choose to add here (for example **MIT**). If you want, I can add a `LICENSE` file — just tell me which license you prefer.

---

## 👤 Author

Made with ❤️ by **[Your name]**.

If you like the project, a ⭐ on GitHub is appreciated!
