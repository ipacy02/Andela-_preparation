import { useEffect, useState } from 'react'
import { approveRequest, LeaveRequest, listPendingRequests, rejectRequest } from '../api/leaveApi'
import { useAppContext } from '../context/AppContext'

export function ApprovalsPage() {
  const { currentUserName } = useAppContext()
  const [rows, setRows] = useState<LeaveRequest[]>([])
  const [notes, setNotes] = useState<Record<string, string>>({})

  function refresh() {
    setRows(listPendingRequests())
  }

  useEffect(() => {
    refresh()
  }, [])

  function takeAction(id: string, action: 'approve' | 'reject') {
    if (!currentUserName.trim()) return
    const note = notes[id]
    if (action === 'approve') approveRequest(id, currentUserName, note)
    else rejectRequest(id, currentUserName, note)
    refresh()
  }

  return (
    <div className="card">
      <h2>Pending Approvals</h2>
      {rows.length === 0 ? (
        <p className="hint">No pending requests.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Staff</th>
                <th>Dates</th>
                <th>Days</th>
                <th>Type</th>
                <th>Reason</th>
                <th>Decision Note</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id}>
                  <td>{r.staffName}</td>
                  <td>{r.startDate} → {r.endDate}</td>
                  <td>{r.days}</td>
                  <td>{r.type}</td>
                  <td className="truncate" title={r.reason}>{r.reason || '-'}</td>
                  <td>
                    <input
                      className="input"
                      placeholder="Optional note"
                      value={notes[r.id] || ''}
                      onChange={e => setNotes(prev => ({ ...prev, [r.id]: e.target.value }))}
                    />
                  </td>
                  <td className="text-right">
                    <div className="hstack">
                      <button className="btn success" disabled={!currentUserName.trim()} onClick={() => takeAction(r.id, 'approve')}>Approve</button>
                      <button className="btn danger" disabled={!currentUserName.trim()} onClick={() => takeAction(r.id, 'reject')}>Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!currentUserName && <p className="hint">Enter your name in the top right to take actions.</p>}
    </div>
  )
}