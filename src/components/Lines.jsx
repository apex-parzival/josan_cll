import { Fragment } from 'react'

// Renders text from the content files, turning each line break into <br />.
export default function Lines({ text }) {
  return String(text ?? '').split('\n').map((line, i) => (
    <Fragment key={i}>{i > 0 && <br />}{line}</Fragment>
  ))
}
