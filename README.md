# My 2027 Lantern

An interactive, animated New Year 2027 sky lantern surprise website. Create a personalized experience in 4 simple steps — completely free, zero backend required, and shareable via a private link or downloadable Instagram Story card.

## Features
- **4-Step Personalized Builder**:
  1. Enter their name & your name (plus choose a tone: *Partner*, *Bestie*, or *Family*)
  2. Pick 3 New Year wishes from curated accordions — or write your own
  3. Pick 3 promises — or write your own, plus customize the heartfelt letter note
  4. Upload 3 manifestation photos (automatically compressed for fast sharing!) or try dreamy sample photos
- **8-Scene Animated Story**:
  1. Opening cosmic night sky with floating lanterns
  2. Glowing heart sky lantern launch into a **heart-shaped firework burst**
  3. Typewriter letter note with glowing sparkle cursor & golden signature
  4. Three ornate firework rockets tied with a golden bow blasting up each wish
  5. Confetti popper launching tiny love-note envelopes + interactive cream promise cards
  6. Clinking champagne flutes with star-flash & sparkling arcs
  7. Manifestation heart lantern opening 3 glossy Polaroid photos (tap any photo to zoom!)
  8. Grand Finale with confetti cascade, celebratory fireworks & tap-anywhere fireworks
- **Synthesized Web Audio Soundtrack**: Gentle music-box arpeggio loop + firework booms, glass clink harmonics, confetti pop, lantern whoosh & chimes (with mute toggle).
- **100% Serverless Share Links**: Encodes your entire surprise directly into the URL hash (`#w=...`) using gzip compression. Choose between **With 3 Photos** or **Short Text Link**.
- **Downloadable Keepsake Card**: Export a `1080×1920` PNG poster ready for Instagram Stories.

## Run Locally
Serve the folder with any static HTTP server (needed for ES modules):
```bash
python -m http.server 8080
```
Then open `http://localhost:8080`.
