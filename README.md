# Những đoá hoa dành tặng em — [tree-55.netlify.app](https://tree-55.netlify.app)

A quiet place to send a flower and hold onto hope for humanity.

## About

Real flowers, left on a street in Hà Nội as a gesture of remembrance, get cleared away over time. This page exists so that gesture doesn't have to end there. Anyone can send a flower here, anytime, and it stays — a small, ongoing act of comfort that keeps the memory and the story alive, without needing to name the case directly.

The site shows, in real time, how many flowers have been sent, from how many countries, and a quiet feed of recent activity — a way to see that the care is shared, not solitary.

Bilingual (Vietnamese / English), works on both mobile and desktop.

## Live site

**[https://tree-55.netlify.app](https://tree-55.netlify.app)**

## Stack

- Plain HTML, CSS, and JavaScript — no framework
- [Netlify Functions](https://docs.netlify.com/functions/overview/) + [Netlify Blobs](https://docs.netlify.com/blobs/overview/) for the shared flower counter and activity feed (the only piece of state that needs a real backend)
- Country detection is resolved server-side from the visitor's IP via Netlify's built-in geo context — no location permission prompt

## Running locally

```bash
npm install
netlify dev
```

Requires the [Netlify CLI](https://docs.netlify.com/cli/get-started/).

## Deploying

```bash
netlify deploy --prod
```
