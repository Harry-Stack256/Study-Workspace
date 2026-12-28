import express, { type Request, type Response } from 'express';
import multer from 'multer';
import fs from 'node:fs';
import * as Utils from './utils.ts';

const app = express();
app.use(express.json());

const PORT = Number(process.env.PORT) || 3000;

function createUpload(folder: string) {
  fs.mkdirSync(folder, { recursive: true });
  
  return multer({
    
    storage: multer.diskStorage({
      destination: folder,
      filename: (_req, file, cb) => cb(null, `${Utils.generateTypedUUID()}${file.originalname}`),

    }),
    limits: { files: 50, fileSize: 100 * 1024 * 1024 }
  });
}

interface UploadBody {
  topic?: string;
  folder?: string;
}

async function handleUpload(req: Request, res: Response): Promise<void> {
 
  const { topic, folder }: UploadBody = req.body ?? {};
  const file = req.file?.path;
 
  console.log('Received upload:', { topic, folder, file });
 
  
  if (!topic|| !folder || !file) {
    if (file) fs.unlinkSync(file);
    res.status(400).json({ error: 'Missing fields' });
    return;
  }

  const kind = await Utils.classify(file);
  if (kind === 'unknown') {
    fs.unlinkSync(file);
    res.status(400).json({ error: 'Unsupported file type' });
    return;
  }

  res.send('Uploaded successfully');
}

app.get('/', (_req, res) => {
  res.send('Hello World');
});

app.post('/api/upload', createUpload('File-Uploads').array('file'), handleUpload);


app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
});