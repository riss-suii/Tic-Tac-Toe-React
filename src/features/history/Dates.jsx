export default function Dates({ startedAt, endedAt }) {
  return (
    <>
      {startedAt && <span className="history-date">STARTED {startedAt}</span>}
      {endedAt && endedAt !== startedAt && <span className="history-date">ENDED {endedAt}</span>}
    </>
  )
}
