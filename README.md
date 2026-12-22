# Contexta

Contexta is organized as two independent frontend projects that use the Contexta mobile API.

## Projects

- [`app/`](app/README.md) contains the Expo and React Native mobile app.
- [`website/`](website/README.md) contains the React website built with Vite.

Install and run each project from its own folder.

```sh
cd app
npm install
npx expo start
```

```sh
cd website
npm install
npm run dev
```

The mobile app and website both use `https://contexta-web-backend.onrender.com/api/mobile` by default. Their package files, build configs, and local environment files are kept within their respective project folders.
