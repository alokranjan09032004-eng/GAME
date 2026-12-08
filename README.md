# 🎂 Birthday Momo & Ice Cream Quest

A mobile-friendly personalized mini-game built with HTML5, CSS3, and Vanilla JavaScript — ready to host for free on **GitHub Pages**.

## 📁 Project Structure
```text
birthday-quest-game/
├── index.html          # Main game layout & mobile UI
├── style.css           # Pastel birthday theme & responsive smartphone styling
├── game.js             # Game loop, touch controls & personalized messages
├── README.md           # Setup & GitHub Pages hosting instructions
└── assets/
    └── character.png   # Custom chibi character sprite
```

## ✏️ How to Personalize Before Sharing
Open `game.js` and edit the `CONFIG` block at the very top (lines 4–25):
- `girlfriendName`: Her name or cute nickname
- `yourName`: Your name or nickname
- `targetScore`: Points needed to unlock the birthday cake finale (default: `1500`)
- `finalBirthdayMessage`: Your custom birthday love note
- `milestones`: Inside jokes or sweet notes that pop up mid-game

## 🚀 How to Host Free on GitHub Pages
1. Create a new repository on [GitHub](https://github.com/new) (for example, `happy-birthday`).
2. Upload all files and the `assets/` folder into the repository root (`index.html` must be at the top level).
3. Go to **Settings → Pages** in your repository.
4. Under **Build and deployment → Source**, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
5. Wait ~1 minute and share the generated `https://<your-username>.github.io/<repo-name>/` link with her on WhatsApp!
