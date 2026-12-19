# DEVSPACE

**Interactive Developer Identity** · AveFold Software Engineer Practical Assignment

DEVSPACE is a responsive, single-page developer identity website for Pravesh Sharma, a Python Developer and AI Application Developer. It presents a professional introduction, technology stack and contact details through a custom dashboard-inspired interface.

## Project overview

The site combines a developer identity card with an interactive terminal. Visitors can explore the profile, switch themes, run commands and download a plain-text profile. The website runs entirely in the browser and needs no backend or database.

## Features

- Responsive layout with sticky navigation, active section indicators and a mobile menu
- Light and dark themes with system preference detection and saved selection
- Developer identity card with original SVG artwork
- About and technology sections covering Python, FastAPI and PostgreSQL
- Interactive terminal with `whoami`, `skills`, `status`, `contact`, `help` and `clear`
- Command history using the up and down arrow keys
- Email copying with fallback and notifications
- Plain-text profile download and live local clock
- Keyboard focus indicators and reduced-motion support

## Technologies

HTML5, CSS3 and vanilla JavaScript. CSS Grid, Flexbox and custom properties provide the responsive layout and themes. Browser APIs handle local storage, clipboard access, downloads and section reveals.

## Project structure

```text
DEVSPACE/
├── index.html             # Page structure
├── styles.css             # Layout, themes and responsive styles
├── app.js                 # Interactive features
├── orb.svg                # Local identity artwork
├── build-standalone.cjs   # Optional portable HTML generator
├── qa.cjs                 # Optional automated browser checks
├── docs/
│   └── devspace-home.png  # Desktop screenshot
├── .gitignore
└── README.md
```

## Run locally

Open `index.html` directly in a modern browser. For a local HTTP server, run the following command from the project directory.

```sh
python -m http.server 8765
```

Visit `http://localhost:8765`. Clipboard access depends on browser permissions and secure-context rules. The site includes a copy fallback.

To generate a portable, single-file version, run `node build-standalone.cjs` and open `devspace-standalone.html`. This generated file is excluded from Git.

## Screenshots

### Desktop home

![DEVSPACE desktop home showing the developer identity card and navigation](docs/devspace-home.png)

## Verification

Run `node --check app.js` for a JavaScript syntax check. To run the optional browser checks, use Node.js 22 or later and an installed Chrome or Edge.

```sh
node qa.cjs
```

Set `BROWSER_PATH` to the browser executable if it is installed in a nonstandard location. The checks cover themes, viewport overflow, mobile navigation, terminal commands and history, text escaping, clock content and image loading.

## Author

**Pravesh Sharma**  
Python Developer & AI Application Developer

- Email · [sharmapravesh793@gmail.com](mailto:sharmapravesh793@gmail.com)
- GitHub · [pravesh1209](https://github.com/pravesh1209)
- LinkedIn · [Pravesh Sharma](https://www.linkedin.com/in/pravesh-sharma-50b7003b9/)
"# DEVSPACE-AveFold-Assignment" 
