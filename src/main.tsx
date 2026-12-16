import { mount } from "@backticknotes/plugin-sdk"
import { createRoot } from "react-dom/client"
import { useCallback, useEffect, useState } from "react"
import { app, type Row } from "@backticknotes/plugin-sdk"
import { Button, Card, Input } from "@backticknotes/plugin-sdk/ui"
import "@backticknotes/plugin-sdk/ui.css"

const channels = app.db.collection<{ name: string }>("channels")
const messages = app.db.collection<{
  text: string
  channel: string
  nick: string
}>("messages")

const Chat = () => {
  const [channel, setChannel] = useState("general")
  const [rooms, setRooms] = useState<string[]>(["general"])
  const [rows, setRows] = useState<
    Row<{ text: string; channel: string; nick: string }>[]
  >([])
  const [nick, setNick] = useState("Member")
  const [welcome, setWelcome] = useState("")
  const [name, setName] = useState("")
  const [text, setText] = useState("")
  const [error, setError] = useState("")
  const refresh = useCallback(async (active: string) => {
    const [personal, workspace, listed, found] = await Promise.all([
      app.settings
        .read<{ nickname?: string }>("personal")
        .catch(() => ({ nickname: "" })),
      app.settings
        .read<{ welcome?: string }>("workspace")
        .catch(() => ({ welcome: "" })),
      channels.find(),
      messages.find({ channel: active }),
    ])
    setNick(
      String(personal.nickname ?? "")
        .trim()
        .slice(0, 40) || "Member",
    )
    setWelcome(String(workspace.welcome ?? ""))
    setRooms([...new Set(["general", ...listed.map((row) => row.data.name)])])
    setRows(found)
    setError("")
  }, [])
  useEffect(() => {
    let stop = false
    const tick = () =>
      refresh(channel).catch((reason: Error) => {
        if (!stop) setError(reason.message)
      })
    void tick()
    const timer = setInterval(tick, 2000)
    return () => {
      stop = true
      clearInterval(timer)
    }
  }, [channel, refresh])
  return (
    <div style={{ display: "grid", gap: 12, padding: 16 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {rooms.map((room) => (
          <Button
            key={room}
            type="button"
            variant={room === channel ? "primary" : "outline"}
            onClick={() => setChannel(room)}
          >
            # {room}
          </Button>
        ))}
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const next = name.trim().slice(0, 40)
          if (!next) return
          channels
            .insert({ name: next })
            .then(() => {
              setName("")
              setChannel(next)
            })
            .catch((reason: Error) => setError(reason.message))
        }}
        style={{ display: "flex", gap: 8 }}
      >
        <Input
          name="name"
          placeholder="Channel name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <Button type="submit" variant="outline">
          Create channel
        </Button>
      </form>
      <h2># {channel}</h2>
      {welcome ? <p className="muted">{welcome}</p> : null}
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const body = text.trim().slice(0, 4000)
          if (!body) return
          messages
            .insert({ text: body, channel, nick })
            .then(() => {
              setText("")
              return refresh(channel)
            })
            .catch((reason: Error) => setError(reason.message))
        }}
        style={{ display: "flex", gap: 8 }}
      >
        <Input
          name="text"
          placeholder="Write a message"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <Button type="submit">Send</Button>
      </form>
      {error ? <p role="alert">{error}</p> : null}
      {rows.map((row) => (
        <Card key={row._id} style={{ display: "grid", gap: 4 }}>
          <small>
            {row.data.nick} · {row.author.slice(-6)} ·{" "}
            {new Date(row.created).toLocaleString()}
          </small>
          <p>{row.data.text}</p>
        </Card>
      ))}
    </div>
  )
}

mount((element) => {
  const root = createRoot(element)
  root.render(<Chat />)
  return root
})
