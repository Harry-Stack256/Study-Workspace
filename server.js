import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { isNil } from "./utils.js";
import { fileTypeFromFile } from "file-type";
import { classify } from "./utils.js";



const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
fs.mkdirSync('uploads', { recursive: true });
fs.mkdirSync('uploads-video', { recursive: true });
//the configuration for multer to store the uploaded files in the uploads folder
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads')
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname)
   
  }
})
const storageVideo = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads-video')
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname)
   
  }
})
console.log("The storage configuration is: " + JSON.stringify(storage));
const upload = multer({storage });
const uploadVideo = multer({storage: storageVideo});

app.get('/',(req,res)=>{
  res.send('Hello World')
  let requestObject = Object.getOwnPropertyNames(req);
  console.log(requestObject);
})

app.post('/api/upload', upload.single('file'), async (req, res) => {
  const {Topic, Folder,File} = req.body;
  res.send('File uploaded successfully');
  if(isNil(Topic)||isNil(Folder)||isNil(File)){
  res.status(400).json({error:"Missing feilds"})
 }
const kind = await classify(File);
if (kind === "unknown" || kind === "other") {
  fs.unlinkSync(req.file.path);                    // delete the rejected upload
  return res.status(400).json({ error: "Unsupported file type" });
}

});
app.post('/api/upload-video', uploadVideo.single('video'), async (req, res) => {
 const {Topic, Folder,Video} = req.body;
 if(isNil(Topic)||isNil(Folder)||isNil(Video)){
  res.status(400).json({error:"Missing feilds"})
 }
 const kind = await classify(Video);
 if (kind === "unknown" || kind === "other") {
  fs.unlinkSync(req.file.path);                    // delete the rejected upload
  return res.status(400).json({ error: "Unsupported file type" });
}

  res.send('Video uploaded successfully');
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
 
});