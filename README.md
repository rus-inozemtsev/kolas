# Kolas

**Status: alpha.**

Task manager for several teams with files, available at <https://kolas.plotno.by>. The Mac app that shows the same board in its own window and writes a task down with a shortcut is in [kolas-desktop](https://github.com/rus-inozemtsev/kolas-desktop).

## Services

| Service     | Folder | Purpose                                                                               | Knows only                                                          |
| ----------- | ------ | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `kolas-web` | `web`  | Next.js pages: the landing page and the board. Forwards `/api/*` to the API           | `KOLAS_API_URL`, `AUTH_URL`, `PUBLIC_URL`                           |
| `kolas-api` | `api`  | Elysia. Checks the access, applies migrations and creates the file storage on startup | `DATABASE_URL`, `S3_*`, `AUTH_API_URL`, `AUTH_ISSUER`, `PUBLIC_URL` |
| `kolas-pg`  | none   | Postgres. Only the API connects to it                                                 | nothing                                                             |
| `kolas-s3`  | none   | RustFS with the files of the tasks. Only the API connects to it                       | nothing                                                             |

The repository is a workspace of Bun with one `bun.lock`. The Dockerfiles build from its root.

Only `kolas-web` has a public domain. The services share no files, so each of them can move to another server: run it there and change the address in the variable.

## Access

- A user can be in any number of teams. Tasks, files and members belong to one team.
- The API checks the membership on every request. For everyone else the team does not exist, and the answer is 404.
- Files have no public addresses. The API sends them after the same check, always as a download.
- The owner renames and deletes the team, invites and removes members. Members do everything with tasks and files.
- An invitation is a link. The database keeps only the hash of its token.

## Work without a connection

The board works from a copy on the device, on the website and in the Mac app. The library in `sync` (`plotno-sync`) keeps the copy and exchanges it with the server. It knows nothing about tasks and teams.

- A change is saved on the device at once and waits in a queue for the connection.
- Two people can change different fields of a task, and both changes stay. In the same field the change that reached the server last wins.
- If one person deletes a task and another one changes it without knowing about that, the task stays with the change. The files of the task do not come back if the deletion reached the server first.
- The server checks the access for every change. If the user is no longer in a team, its changes are rejected, and its copy disappears from the device.
- The copy belongs to one account. It is erased at the sign-out and when another user signs in.
- An invitation, a new member and the contents of files need a connection.

The board exists once, in `web`. `bun run build:board` in `web` exports it as static files for [kolas-desktop](https://github.com/rus-inozemtsev/kolas-desktop).

## Keyboard

Every main function of the board works without a mouse. The `?` key shows the list on the website.

| Key                   | Action                                       |
| --------------------- | -------------------------------------------- |
| `N`, `⌃⌥N`            | New task. The second one works in fields too |
| `⌘K`, `/`             | Search                                       |
| Arrows, `Home`, `End` | Select a task                                |
| `Enter`, `E`          | Open the task                                |
| `⇧←`, `⇧→`            | Move the task to the next column             |
| `⌫`, `⌘⌫`             | Delete the selected task                     |
| `⌃⌥⌫`                 | Delete the open task                         |
| `⌘Z`                  | Return the deleted task or file              |
| `⌘O`                  | Attach a file to the open task               |
| `T`                   | Switch the team                              |
| `1` … `9`             | Go to a team by its number                   |
| `M`                   | My tasks                                     |
| `⌘B`                  | Make the sidebar narrow or wide              |
| `⌘,`                  | Settings, only in the Mac app                |
| `⇧⌘L`                 | Sign out, only in the Mac app                |
| `Esc`                 | Close the window or clear the search         |
| `?`, `⌘/`             | List of keys                                 |

On Windows and Linux `Ctrl` replaces `⌘`. A deleted task or file can be returned for ten seconds: the deletion is sent after that, or when the page closes.

## Sidebar and settings

In the Mac app, and from 768 px on the website, the sidebar is always on the screen: the team switcher, the search, the filters, the members and the account menu. The first button of the toolbar makes it narrow, one column of icons, and the device remembers the choice. A narrower screen of the website has a bar at the bottom instead.

The toolbar is above the board: the button of the sidebar, the name of the section, the state of the exchange, the link to the Mac app on the website and the button of a new task. The settings of the team open from the menu of the teams. A button that shows only an icon has a tooltip with its name and key: the attribute `data-hint` holds the key, `aria-label` holds the name.

The settings open from the account menu. They show with what the board is synchronized, the time of the last exchange and the theme. In the Mac app they also lead to the settings of the app. The app can open them with the event `kolas:settings` of the window.

## Pages

| Language   | Home  | Legal documents                        |
| ---------- | ----- | -------------------------------------- |
| English    | `/`   | `/legal/privacy`, `/legal/terms`       |
| Belarusian | `/be` | `/be/legal/privacy`, `/be/legal/terms` |
| Russian    | `/ru` | `/ru/legal/privacy`, `/ru/legal/terms` |

These pages are built once and look the same for everyone. The working part has one address in every language. The language comes from the account, then from the cookie and from the browser.

| Address                | Screen                                                        |
| ---------------------- | ------------------------------------------------------------- |
| `/app`                 | The last open team, or the form of the first team             |
| `/app/new`             | New team                                                      |
| `/app/<team>`          | Board: `task`, `who`, `q` and the number of tasks in a column |
| `/app/<team>/settings` | Members, invitation, name and deletion of a team              |
| `/app/invite/<token>`  | Invitation to a team                                          |
| `/app/offline/<lang>`  | Page that shows the copy on the device without a connection   |

The old addresses with `team`, `task` and `invite` in the parameters lead to the new ones.

`/en` redirects to the address without a prefix. The texts of the documents are in `web/content/legal`. Update them and their date when the service starts to handle data in another way.

## Installation from the website

The working part can be installed from the browser on Windows, Android, iPhone and Mac: "Install" in the account menu. The item appears if the browser can install apps, and shows the steps in Safari.

- `web/app/manifest.ts` describes the installed app. The icons and the screenshots are in `web/images`.
- `web/pwa/sw.js` is the service worker, the same in all products of the studio. It works only under `/app`. Without a connection it opens the page that shows the copy on the device. It never stores pages with tasks, files or answers of the API.
- A new version waits until the user presses "Update" at the bottom of the board.
- `/app?new=1` opens the form of a new task in the last team.

## Sign-in

Accounts belong to [plotno-auth](https://github.com/rus-inozemtsev/plotno-auth).

- The website uses the session cookie of `*.plotno.by`. The API checks it with a request to the auth API.
- The Mac app before version 0.5.0 sends an access token in the cookie `__Host-kolas-token`.
- Applications send an access token in the `Authorization: Bearer` header. The API checks its signature with the public keys of the auth API.

## API

All paths start with `/api`.

| Request                                  | Action                                                                                   |
| ---------------------------------------- | ---------------------------------------------------------------------------------------- |
| `GET /me`                                | Identifier, name, email and language of the user                                         |
| `PATCH /me`                              | Saves the `language` in the account                                                      |
| `POST /sign-out`                         | Ends the session on all sites of `*.plotno.by`                                           |
| `POST /sync`                             | Accepts changes and returns the news: the format is in `sync/src/protocol.ts`            |
| `GET /teams`, `POST /teams`              | Teams of the user; creates a team: `name`                                                |
| `PATCH /teams/:id`, `DELETE /teams/:id`  | Renames or deletes a team. Only for the owner                                            |
| `GET /teams/:id/members`                 | Members of the team                                                                      |
| `DELETE /teams/:id/members/:userId`      | Removes a member, or leaves the team                                                     |
| `POST /teams/:id/invite`, `DELETE …`     | Creates a new invitation instead of the previous one, or revokes it. Only for the owner  |
| `GET /invites/:token`, `POST …`          | Name of the team of an invitation; joins the team                                        |
| `GET /teams/:id/tasks`                   | Tasks, newest first. Filters: `status`, `assignee`, `q`, `offset`, `limit`               |
| `GET /teams/:id/tasks/count`             | Numbers of all tasks and of the tasks of the user                                        |
| `POST /teams/:id/tasks`                  | Creates a task: `title`, `description`, `status` (`todo`, `doing`, `done`), `assigneeId` |
| `GET`, `PATCH`, `DELETE …/tasks/:taskId` | Returns, changes or deletes a task with its files                                        |
| `GET /teams/:id/tasks/:taskId/files`     | Files of a task                                                                          |
| `POST /teams/:id/tasks/:taskId/files`    | Uploads a file of up to 50 MB: the name in `?name=`, the contents as the body            |
| `GET`, `DELETE /teams/:id/files/:fileId` | Downloads or deletes a file                                                              |

## Run locally

1. Copy `.env.example` to `.env`.
2. Start the services and open <http://localhost:3340>:

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up --build
```

## Checks

Install the pre-commit hook once. It runs the linter, the formatter and the type checker of Bun in `sync`, `api` and `web`:

```bash
bun install
```

Run the same checks by hand:

```bash
bun run check
```

The tests of `sync` need nothing: run `bun test` there. The tests of the API need an empty Postgres database and an S3 storage. Set `DATABASE_URL` and the `S3_*` variables and run in `api`:

```bash
bun test
```

## Deployment

Compose `kolas` in Dokploy, project plotno.by, branch `main`. A push to `main` starts a deployment through the GitHub webhook. The variables are described in `.env.example`.

## License

[PolyForm Strict License 1.0.0](LICENSE) with [additional permissions](ADDITIONAL-PERMISSIONS.md).
