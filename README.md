# ConstructIQ — AI-Powered Multimodal Construction Management & Intelligence System

**Team Name:** InfraMind  
**Team Lead:** V. Hasini  
**Team Members:**
1. V. Hasini – Team Lead
2. Keerthi
3. Kanchana
4. Moditha Kruthi
5. Medha
6. Manju Bhargavi

ConstructIQ is a React and Vite workspace for construction teams. The dashboard summarizes active projects, open tasks, pending safety observations, and stored documents.

## Workspace

- **Overview** shows live counts and project completion.
- **AI Assistant** accepts construction questions and optional images, PDFs, audio, or video. Attach up to five files with a combined limit of 4 MB.
- **Projects** records project phases and completion percentages.
- **Tasks** tracks open and completed work.
- **Site Safety** analyses images and PDFs and lets the team log and review observations. A qualified site supervisor should verify AI findings.
- **Documents** uploads, searches, downloads, and deletes PDF, JPEG, PNG, and WebP files up to 4 MB each.

## Local development

1. Run `npm install`.
2. Start `netlify dev --port 8889` from the project root.
3. With the server running, apply the workspace migration locally using `env -u NETLIFY_DB_URL netlify db migrations apply`.
4. Open `http://localhost:8889`.

## Netlify deployment

Netlify builds the Vite frontend into `dist` and serves the workspace and analysis endpoints from Netlify Functions. Project records and document metadata are stored in Netlify Database, with the SQL migration applied during deployment. Uploaded files are stored in Netlify Blobs. The multimodal assistant uses Netlify AI Gateway and keeps provider access on the server.

The workspace is shared by users with access to this private Netlify project. The database starts empty so teams can enter their own records.
