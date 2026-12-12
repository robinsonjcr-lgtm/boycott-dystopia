# Autoplay test (public, test sound only)

Three small pages that try to start sound by themselves and show what the visitor's browser allowed.
They hold a synthesized beep and a test-pattern video only: no podcast audio, no names, no tracking.
Made Dec 12, 2026 to check autoplay on Joe's own phone (iPhone and Android rules differ).

- index.html: cold open from a link (sound, muted video, video unmute, sound engine, one-tap fallback)
- page2.html: reached by tapping a link on the same site
- page3.html: opened by page 2 by itself, with no new tap
- manifest.webmanifest, sw.js, icon-*.png: let Android install it to the home screen (autoplay rule for installed sites)
