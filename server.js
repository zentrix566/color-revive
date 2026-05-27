import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import multer from 'multer';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024
  },
  fileFilter: (_req, file, cb) => {
    if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      cb(null, true);
      return;
    }
    cb(new Error('Only JPG, PNG, and WEBP images are supported.'));
  }
});

const PORT = Number(process.env.PORT || 8787);
const IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL || 'gpt-image-1.5';

app.post('/api/colorize', upload.single('image'), async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: 'Missing OPENAI_API_KEY. Copy .env.example to .env and add your key.'
      });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a black-and-white photo.' });
    }

    const form = new FormData();
    form.append('model', IMAGE_MODEL);
    form.append('image', new Blob([req.file.buffer], { type: req.file.mimetype }), req.file.originalname);
    form.append(
      'prompt',
      [
        'Colorize this black-and-white historical photograph with natural, historically plausible colors.',
        'Preserve the original composition, faces, clothing, lighting, texture, film grain, and documentary feel.',
        'Do not modernize objects, add new people, alter facial identities, change text, or remove damage unless colorization requires subtle cleanup.'
      ].join(' ')
    );
    form.append('size', '1024x1024');
    form.append('quality', 'medium');

    const response = await fetch('https://api.openai.com/v1/images/edits', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: form
    });

    const payload = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: payload.error?.message || 'OpenAI image colorization failed.'
      });
    }

    const image = payload.data?.[0];
    const b64 = image?.b64_json;

    if (!b64) {
      return res.status(502).json({ error: 'OpenAI did not return an image.' });
    }

    res.json({
      imageUrl: `data:image/png;base64,${b64}`
    });
  } catch (error) {
    res.status(500).json({
      error: error.message || 'Unexpected server error.'
    });
  }
});

app.use(express.static(path.join(__dirname, 'dist')));
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Color Revive API listening on http://127.0.0.1:${PORT}`);
});
