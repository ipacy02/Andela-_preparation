import { useEffect, useState } from 'react'
import { cancelRequest, LeaveRequest, listMyRequests } from '../api/leaveApi'
import { useAppContext } from '../context/AppContext'

export function MyRequestsPage() {
  const { currentUserName } = useAppContext()
  const [rows, setRows] = useState<LeaveRequest[]>([])

  useEffect(() => {
    if (!currentUserName) setRows([])
    else setRows(listMyRequests(currentUserName))
  }, [currentUserName])

  function handleCancel(id: string) {
    cancelRequest(id)
    setRows(listMyRequests(currentUserName))
  }

  return (
    <div className="card">
      <h2>My Requests</h2>
      {!currentUserName ? (
        <p className="hint">Enter your name in the top right to see your requests.</p>
      ) : rows.length === 0 ? (
        <p className="hint">No requests yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Dates</th>
                <th>Days</th>
                <th>Type</th>
                <th>Status</th>
                <th>Decision</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id}>
                  <td>{r.startDate} → {r.endDate}</td>
                  <td>{r.days}</td>
                  <td>{r.type}</td>
                  <td><span className={`badge ${r.status.toLowerCase()}`}>{r.status}</span></td>
                  <td>{r.approverName ? `${r.approverName}${r.decisionNote ? ' - ' + r.decisionNote : ''}` : '-'}</td>
                  <td className="text-right">
                    {r.status === 'PENDING' && (
                      <button className="btn ghost" onClick={() => handleCancel(r.id)}>Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}