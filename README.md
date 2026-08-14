# Hangman Game

A small React-based Hangman game. It has a drawn gallows, category selection, curated word lists, optional dictionary hints, an on-screen alphabet, keyboard support, a persistent words-solved score, win/loss feedback, and a restart button.

Each category has 25 reviewed words in `app.js`: Animals, Birds, Plants, Weather, and Paint Colors. Add more words to a category's `words` array as the game grows.

Optional definitions come from the [Free Dictionary API](https://dictionaryapi.dev/), so an internet connection is only required when a player requests a hint.

## Run it

This project has no build step. From the project folder, run a local static server:

```bash
python3 -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000) in your browser.
