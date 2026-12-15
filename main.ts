import { app, definePlugin, el } from "@dddashxd/backtick-plugin-sdk"
const channels = app.db.collection<{ name: string }>("channels")
const messages = app.db.collection<{
  text: string
  channel: string
  nick: string
}>("messages")
let channel = "general",
  timer: ReturnType<typeof setTimeout>,
  generation = 0
definePlugin(async ({ action, values }) => {
  const turn = ++generation
  clearTimeout(timer)
  const nick = (await app.settings()).trim().slice(0, 40) || "Member"
  if (action.startsWith("channel/")) channel = action.slice(8)
  if (action === "create" && values?.name?.trim()) {
    channel = values.name.trim().slice(0, 40)
    await channels.insert({ name: channel })
  }
  if (action === "send" && values?.text?.trim())
    await messages.insert({
      text: values.text.trim().slice(0, 4000),
      channel,
      nick,
    })
  async function refresh() {
    if (turn !== generation) return
    const [rooms, rows] = await Promise.all([
      channels.find(),
      messages.find({ channel }),
    ])
    if (turn !== generation) return
    const names = new Set(["general", ...rooms.map((r) => r.data.name)])
    app.render(
      {
        tag: "section",
        children: [
          {
            tag: "main",
            children: [...names].map((name) =>
              el("button", "# " + name, { action: "channel/" + name }),
            ),
          },
          {
            tag: "form",
            action: "create",
            children: [
              {
                tag: "main",
                children: [
                  el("input", undefined, {
                    name: "name",
                    placeholder: "Channel name",
                  }),
                  el("button", "Create channel"),
                ],
              },
            ],
          },
          el("h2", "# " + channel),
          {
            tag: "form",
            action: "send",
            children: [
              el("input", undefined, {
                name: "text",
                placeholder: "Write a message",
              }),
              el("button", "Send"),
            ],
          },
          ...rows.map((row) =>
            el("article", undefined, {
              children: [
                el(
                  "small",
                  row.data.nick +
                    " · " +
                    row.author.slice(-6) +
                    " · " +
                    new Date(row.created).toLocaleString(),
                ),
                el("p", row.data.text),
              ],
            }),
          ),
        ],
      },
      action === "send" || action === "create",
    )
    action = "refresh"
    timer = setTimeout(
      () =>
        refresh().catch(() =>
          app.render(el("p", "Chat unavailable. Reopen to retry.")),
        ),
      2000,
    )
  }
  await refresh()
})
