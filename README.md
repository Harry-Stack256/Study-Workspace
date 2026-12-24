# Study Workspace (working title)

A controlled, distraction-free place to study. You decide what goes in, it stays organized by topic, and you can watch a video, read a document, and take notes on one screen without juggling tabs or getting pulled into a feed.

## The problem

Searching for learning material on big platforms means noise: recommendation sidebars, endless feeds, and content built to keep you scrolling instead of learning. Switching between a video tab, a document tab, and a notes app also breaks focus.

## The idea

- **Everything that comes in is chosen by you.** Videos, documents, and links only enter the library because you added them. Nothing is recommended to you.
- **One workspace screen.** Open a topic and work in one place: a video or PDF on one side, your notes on the other.
- **Controlled search.** Search only looks inside your own library. Outside content goes through a queue you control, shown one item at a time, so there is nothing to scroll.
- **Static first.** The first version has no accounts, no public search, and no dependence on third-party search APIs. Content is added by the owner, and the site updates from that data.

## Concepts

The project separates the **library** (data) from the **workspace** (the screen you work in).

```
Library
 └── Topic (e.g. Networking)
      └── Folder (e.g. Subnetting)
           └── Item (video, document, or link)

Workspace = a layout that opens one folder's items side by side
            (viewer on one side, notes on the other)
```

### Item types

| Type | Source | Notes |
|---|---|---|
| `video` | uploaded file or YouTube link | YouTube links are stored by `videoId` and embedded with the IFrame player |
| `document` | uploaded file (PDF, text, Markdown, docx) | PDFs are view-only in the browser; notes and docs are best kept as Markdown |
| `link` | any http/https URL | stored as a plain reference |

### Data shape

```json
{
  "topics": [
    {
      "id": "t1",
      "name": "Networking",
      "folders": [
        {
          "id": "f1",
          "name": "Subnetting",
          "items": [
            { "type": "video", "source": "youtube", "videoId": "abc123", "title": "..." },
            { "type": "document", "file": "/files/uuid.pdf", "title": "..." },
            { "type": "link", "url": "https://example.com", "title": "..." }
          ]
        }
      ]
    }
  ]
}
```

The JSON file is the source of truth. Uploaded files are stored flat with random names, so renaming a topic or folder only changes a string.

## How adding an item works

1. The frontend loads the existing topics and folders as dropdown options. If the list is empty, it asks for a main topic first.
2. The request carries the item (file or link), the topic, and the folder.
3. The server detects the item type: file, video, or link.
4. If the topic does not exist, it is created. A newly created topic has no folders, so a folder is created too.
5. If the topic exists but the folder does not, the folder is created.
6. The item is added to the folder and saved.

Every "does it exist?" step is the same find-or-create operation, so one helper can handle both topics and folders.

## Architecture

- **Backend:** Node.js with Express, written as ES modules (`"type": "module"`).
- **Uploads:** `multer` with disk storage, random file names, a file-size limit, and a file-type filter.
- **Validation:** `mimetype` check for a first pass, the `file-type` package for real content detection, and the built-in `URL` class for links.
- **Storage:** a local `uploads/` folder for files and a `content.json` file for the library.
- **Frontend:** React (planned, partly as a learning project). A simple split layout is enough to start: sidebar, viewer, notes.
- **Access:** run on a personal computer and reach it from a phone on the same Wi-Fi, or anywhere through Tailscale. A shared token (`UPLOAD_TOKEN`) protects the add route.

## Planned API

```
GET  /tree                 topics, folders, and items
POST /add                  add a file or link (topic, folder, file or url)
GET  /files/:name          serve an uploaded file
GET  /notes/:folderId      read Markdown notes for a folder
PUT  /notes/:folderId      save Markdown notes for a folder
```
Just ideas right now might change these later and currently the endpoints are called 
somthing else entirely so theses are just conceptual endpoints 

## Status

Done or prototyped:
- Express server with ES modules and an upload route using `multer`
- Separate storage for video uploads in the prototype
- Handling for uploads of files and links, with YouTube link parsing
- Whiteboard design of the topic and folder add flow

Not built yet:
- Find-or-create logic for topics and folders in the final data shape
- `GET /tree` and the notes endpoints
- Content-based file type checks
- The frontend: tree sidebar, workspace screen, notes editor
- The controlled "to watch" queue
- Library-only search

## Build order

1. Library data and the `/add` route with find-or-create topics and folders.
2. A tree sidebar to browse topics and folders.
3. One workspace screen: video or PDF on one side, Markdown notes on the other.
4. The to-watch queue, showing one item at a time.
5. Library search.
6. Later: accounts, synced notes, and any public search, probably with caps to stay inside API quotas.

## Notes on scope

- Embedding YouTube videos with the IFrame player does not use Data API quota. Search does, and the default quota allows only about 100 searches a day, which is why public search is left for later.
- The `rel=0` player option limits end-of-video suggestions but does not remove them. A custom "next in queue" button helps.
- Real documents cannot be edited in the browser without extra work, so notes and docs are Markdown, and PDFs and videos are view-only.

## Open questions

- Should topics and folders also exist as real folders on disk, or only in the JSON?
- Is there one workspace, or several, each with its own topics?
- Who builds the frontend: this project's owner, or a collaborator working from the API contract?

## Running the server

```bash
npm install
npm start
```
# Libraries Used 
https://www.npmjs.com/package/file-type


Optionally set a token first, for example `UPLOAD_TOKEN=mysecret npm start`. To stop the server, press Ctrl + C.
