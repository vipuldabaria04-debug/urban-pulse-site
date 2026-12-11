# Urban Pulse: standalone site (not part of the portfolio)

A separate Next.js project, coloured with the dashboard's palette. Page order:
0. a small intro: the Urban Pulse logo floating in 3D and "Khamma Ghani." (components/urban/Intro.tsx)
1. the control-centre dashboard (public/dashboard/ — plain HTML/JS, exactly as you built it)
2. scroll: the 3D exploded model of the prototype
3. two pictures from the pitch deck: the real prototype and the junction illustration (components/urban/FromTheRealWorld.tsx)
4. the tile you can press
5. the Electrothon winner badge

## Run
    npm install
    npm run build
    npm start          # http://localhost:3000   (stop any other site on port 3000 first, or use: npm start -- -p 3100)

Colours: lib/urban/palette.ts (copied from public/dashboard/css/styles.css).
Edit the dashboard in public/dashboard/ (js/data.js, js/i18n.js, js/sections.js).
Winner badge words: components/urban/PitchWinner.tsx.
