# Solar System Tickets Landing Page

An interactive 3D solar system landing page that zooms through planets to Earth, showing Africa and a ticket purchase button.

## Features

- Full 3D solar system with all 8 planets
- Orbital paths visible for each planet
- Interactive camera journey through Mercury and Venus
- Earth with detailed continent textures
- Mouse-controlled Earth rotation
- Animated title and buy tickets button

## Deployment to Vercel

### Option 1: Deploy via Vercel CLI

1. Install Vercel CLI (if not already installed):
   ```bash
   npm i -g vercel
   ```

2. Navigate to the project directory:
   ```bash
   cd solar-system-tickets
   ```

3. Deploy:
   ```bash
   vercel
   ```

4. Follow the prompts to link your project

### Option 2: Deploy via GitHub

1. Create a GitHub repository
2. Push your code to GitHub
3. Go to [vercel.com](https://vercel.com)
4. Click "New Project"
5. Import your GitHub repository
6. Vercel will automatically detect it's a static site and deploy

### Option 3: Deploy via Vercel Dashboard

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New Project"
3. Drag and drop the `solar-system-tickets` folder
4. Vercel will automatically deploy

## Local Development

To run locally:

```bash
npm start
```

Or use any static file server:

```bash
npx http-server -p 8080
```

Then open `http://localhost:8080` in your browser.

## Technologies Used

- Three.js (3D graphics)
- Vanilla JavaScript
- HTML5 / CSS3

## Browser Support

Works best in modern browsers with WebGL support (Chrome, Firefox, Safari, Edge).

