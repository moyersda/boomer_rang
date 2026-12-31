# BOOMER-Rang

An 8-bit browser game about working the phones at **Tech-Alert**, a tech shop whose customers have questions. So many questions.

*"Help! I've clicked and I can't go back!"*

## Play it

**On your computer:** download the files and double-click `index.html`. There is nothing to install.

**On GitHub Pages:**

1. Create a new repository and upload everything in this folder, including the `fonts` folder. `index.html` must be at the top level.
2. Go to **Settings > Pages**.
3. Under **Source**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
4. After a minute or two, the game is live at `https://YOUR-USERNAME.github.io/YOUR-REPO/`.

## How it works

- Each morning, 5 to 10 voicemails are waiting. Click the phone to hear them.
- Click a name on the call-back list to dial. People answer 33% of the time. If they don't, you have to try someone else before redialing them.
- When someone answers, pick one of three replies. Only one both **fixes the problem** and **closes the small talk**.
- A perfect call takes 2 to 5 correct replies. The last two must be in a row. A wrong reply breaks your streak and sets off another story.
- Every conversation has a 50% chance that someone else rings in, always on your last or next-to-last question. You have 15 seconds to finish and pick up, or it becomes another voicemail.
- When everyone is handled, the lights go down and you can start the next day. There is no final day.

Keys `1` `2` `3` choose replies, and `Space` skips the typing. Your day number is saved in your browser. An unfinished day starts over with new voicemails.

## Change it

| File | What's in it |
| --- | --- |
| `callers.js` | All the writing: problems, tangents, greetings and names |
| `game.js` | The rules. Odds and timers are in `CONFIG` at the top |
| `art.js` | The pixel art, drawn in code |
| `style.css` | Layout and colors |

To add a problem, copy any entry in `PROBLEMS` in `callers.js` and change the seven lines of text.

## Credits

Fonts: [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) and [VT323](https://fonts.google.com/specimen/VT323), both under the SIL Open Font License (see the `fonts` folder).
