# Passport to Possibility
An interactive personal portfolio for Sahasra Penumadu.

## Run it on your Mac
1. Unzip the source archive.
2. Open the folder in Visual Studio Code (or another code editor).
3. Open index.html in Chrome, Safari, or Firefox. No dependencies are needed.

Alternatively, from that folder in Terminal:
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000 in a browser. Stop the server with Control+C.

## Language and file guide
- index.html: portfolio content (bio, education, projects, experience, skills, awards and contact).
- style.css: original layout, type, cards, and CSS components.
- experience.css: the 3D terminal, passport, scanner, animations, and mobile styling.
- app.js: project details and modal interactions.
- experience.js: check-in state machine, passport drag/scan, page turns, destinations, saved visitor stamps, and animated globe.

## Try it
- Click the passport or the Open my passport button.
- Drag the open passport towards the reader or use the Scan button.
- After scanning, flip through the seven passport pages.
- Follow the underlined links in the passport or visit destinations from the departure board. The visible passport link has an independent HTML hit area so the 3D layers cannot intercept clicks. The seventh page records visited destinations, using localStorage in the visitor's browser. Clear stamps to start over.
- Click project cards' detail buttons. You can always skip the interactive intro to the portfolio.

## Customize
Edit the text in index.html, the passport page contents in experience.js, and the project detail copy in app.js. The LinkedIn and GitHub links are configured in index.html; update them as needed. The live case presentation and its thumbnail are in assets/. Add new projects and accomplishments as you complete them. The presentation includes team members’ names and images, so confirm permission before making this site publicly available.

This is a framework-free browser project. The passport and scanner use perspective, transform-style: preserve-3d, rotation, and layers in CSS, while the globe uses a simple 3D mathematical projection drawn on Canvas. It does not require WebGL or an external 3D engine.

The scanner is a visual simulation for the portfolio; it does not scan real documents or collect personal information.

## Host it
Publish the contents of the folder using any static website host. No backend or API keys are required. Keep personal information out of the site until you are comfortable sharing it.
