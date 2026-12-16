# Module 2 — Makib

## Assigned functions
- **F6 – Private Academic Support Request**
- **F8 – Academic Progress Tracker**

## Purpose
This ZIP contains the feature-related source files for this member's assigned functions, taken from the integrated Project 3 source. It is a **feature contribution bundle**, not a standalone runnable React/Node application.

## Apply to the GitHub repository
1. Use the full `MeetMyFacultyCompassProject(3)` project as the base.
2. Open the folder that contains the existing `client` and `server` folders.
3. Extract this ZIP into that project root and choose **Merge/Replace** when Windows asks. Keep the existing folder structure.
4. Do not extract it into a new nested `MeetMyFacultyCompassProject` folder.
5. Review `FILE_MANIFEST.txt`, then commit the changed files to your assigned Git branch.

Example Windows CMD commands after extracting the files into your existing repository:

```bat
git status
git add client server
git commit -m "Module 2 - Makib feature contribution"
git push
```

## Shared integration files
The following project-wide files are intentionally not duplicated in every ZIP. They must remain in the full Project 3 repository:

- React bootstrap and routing shell: `client/src/App.jsx`, `client/src/main.jsx`, `client/src/components/AppShell.jsx`, `client/src/components/navigation.js`.
- Shared UI/API/authentication: `client/src/components/PageDependencies.js`, `client/src/components/UI.jsx`, `client/src/api/axiosClient.js`, `client/src/context/AuthContext.jsx`, `client/src/context/ThemeContext.jsx`.
- Global styles: `client/src/styles.css`, `client/src/styles-module3.css`.
- Backend startup and route mounting: `server/app.js`, `server/server.js`, `server/config/db.js`.
- Environment examples and package manifests: `client/.env.example`, `server/.env.example`, `client/package.json`, `server/package.json`.

The full project already registers the feature routers in `server/app.js` and connects the pages through `AppShell.jsx`. Preserve those shared integration files when combining member contributions.

## Shared page note
- `client/src/pages/AcademicSupportPage.jsx` contains both private support and meeting-management tabs; the identical page is included in both member packages.

## Security and setup
- No private `.env` file, database password, JWT secret, `node_modules`, or `dist` folder is included.
- Keep your real `server/.env` private and out of GitHub. Use `.env.example` only as a template.
- Install dependencies from the existing `client` and `server` folders in the full project.

## Important
Do not use this ZIP as a replacement for the complete application. It contains only the files associated with the assigned functions plus their feature-level backend files. The other modules and shared application files remain in the base repository.
