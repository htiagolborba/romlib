# ROM Library Catalog

A browser-based application to catalog and organize a personal ROM collection using metadata only.

## Release Information

- Author: Hiran Borba
- Date: Nov 11, 2025
- Release version: 1.0.0

## Overview

This project is a lightweight front-end application built with plain HTML, CSS, and vanilla JavaScript. It focuses on clean DOM updates, simple state management, and portable JSON-based data handling without any framework dependencies.

## Features

- Search games by title, genre, platform, or publisher
- Filter the library by platform
- Show only favorite games
- Mark and unmark favorites directly in the catalog
- Export the current library as a JSON file
- Import a JSON library file back into the application
- Responsive layout for desktop and mobile screens

## Disclaimer

This project does **not** distribute ROM files. It manages metadata only.

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript

## Project Structure

```text
romlib/
├── index.html
├── styles.css
├── app.js
├── data.json
├── README.MD
└── .gitignore
```

## Getting Started

1. Clone or download the repository.
2. Open the project folder.
3. Run it with a simple local web server for the best experience.

Example using Python:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

The application can also fall back to bundled sample data if `data.json` cannot be fetched.

## Data Format

The app accepts:

- A JSON object with a `games` array
- A direct JSON array of game objects

Each game entry should follow this shape:

```json
{
  "id": 1,
  "title": "Chrono Trigger",
  "platform": "SNES",
  "genre": "RPG",
  "year": 1995,
  "publisher": "Square",
  "status": "Completed",
  "favorite": true
}
```

## Why This Project?

It demonstrates:

- DOM manipulation
- Front-end state updates without frameworks
- Data import/export handling
- Clean separation between structure, styles, and behavior

## Future Improvements

- Cover art integration
- IndexedDB storage
- Additional sorting controls
- Editable metadata forms

## GitHub Submission Notes

- The project is dependency-free and requires no build step.
- All source files include author and release metadata.
- The repository is ready to publish as a static front-end project or via GitHub Pages.

