import { mount } from "@backticknotes/plugin-sdk"
import { createRoot } from "react-dom/client"
import { useEffect, useState } from "react"
import { app } from "@backticknotes/plugin-sdk"
import { Button, Input } from "@backticknotes/plugin-sdk/ui"
import "@backticknotes/plugin-sdk/ui.css"

const Nickname = () => {
  const [nickname, setNickname] = useState("")
  const [status, setStatus] = useState("")
  useEffect(() => {
    app.settings
      .read<{ nickname?: string }>()
      .then((data) => setNickname(String(data.nickname ?? "")))
      .catch((reason: Error) => setStatus(reason.message))
  }, [])
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        app.settings
          .save({ nickname: nickname.trim().slice(0, 40) })
          .then(() => setStatus("Saved"))
          .catch((reason: Error) => setStatus(reason.message))
      }}
      style={{ display: "grid", gap: 12, padding: 16 }}
    >
      <label style={{ display: "grid", gap: 6 }}>
        Display nickname
        <Input
          value={nickname}
          maxLength={40}
          onChange={(event) => setNickname(event.target.value)}
        />
      </label>
      <Button type="submit">Save</Button>
      {status ? <p>{status}</p> : null}
    </form>
  )
}

mount((element) => {
  const root = createRoot(element)
  root.render(<Nickname />)
  return root
})
