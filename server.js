import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.use((req, res, next) => {
  const blocked = ['/server.js', '/package.json', '/package-lock.json', '/metadata.json'];
  if (blocked.includes(req.path)) {
    return res.status(404).end();
  }
  next();
});

const staticOptions = {
  dotfiles: 'ignore',
  setHeaders: (res, filePath) => {
    const low = filePath.toLowerCase();
    if (low.endsWith('.apk')) {
      res.setHeader('Content-Type', 'application/vnd.android.package-archive');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=3600');
    } else if (low.endsWith('manifest.json') || low.endsWith('sw.js') || low.includes(`${path.sep}icons${path.sep}`)) {
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    }
  },
};

app.use('/downloads', express.static(path.join(__dirname, 'downloads'), staticOptions));
app.use('/downloads', express.static(path.join(__dirname, 'public', 'downloads'), staticOptions));
app.use(express.static(path.join(__dirname, 'public'), staticOptions));

app.use(
  express.static(__dirname, {
    ...staticOptions,
    index: 'index.html',
  })
);

app.use((req, res, next) => {
  if (req.path.startsWith('/downloads/') || req.path.toLowerCase().endsWith('.apk')) {
    return res.status(404).type('text/plain').send('APK file not found');
  }
  next();
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
