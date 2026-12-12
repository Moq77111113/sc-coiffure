const mailpit = 'http://127.0.0.1:54324/api/v1'

export async function emptyMailbox(): Promise<void> {
  await fetch(`${mailpit}/messages`, { method: 'DELETE' })
}

export async function lastCode(email: string): Promise<string> {
  const list = (await (await fetch(`${mailpit}/search?query=${encodeURIComponent(`to:${email}`)}`)).json()) as {
    messages: { ID: string }[]
  }
  const id = list.messages[0]?.ID
  if (!id) {
    throw new Error(`no mail for ${email}`)
  }
  const message = (await (await fetch(`${mailpit}/message/${id}`)).json()) as { Text: string }
  const code = message.Text.match(/\b\d{6}\b/)?.[0]
  if (!code) {
    throw new Error('no code in mail')
  }
  return code
}
