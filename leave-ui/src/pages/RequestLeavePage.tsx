import { FormEvent, useMemo, useState } from 'react'
import { createLeaveRequest, computeInclusiveDays, LeaveType } from '../api/leaveApi'
import { useAppContext } from '../context/AppContext'

export function RequestLeavePage() {
  const { currentUserName } = useAppContext()
  const [type, setType] = useState<LeaveType>('Annual')
  const [startDate, setStartDate] = useState<string>('')
  const [endDate, setEndDate] = useState<string>('')
  const [reason, setReason] = useState<string>('')
  const [message, setMessage] = useState<string>('')

  const days = useMemo(() => {
    if (!startDate || !endDate) return 0
    return computeInclusiveDays(startDate, endDate)
  }, [startDate, endDate])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setMessage('')
    if (!currentUserName.trim()) {
      setMessage('Please enter your name in the top right first.')
      return
    }
    if (!startDate || !endDate) {
      setMessage('Please choose start and end dates.')
      return
    }
    if (days <= 0) {
      setMessage('End date must be on or after start date.')
      return
    }

    createLeaveRequest({
      staffName: currentUserName,
      type,
      startDate,
      endDate,
      reason,
    })

    setType('Annual')
    setStartDate('')
    setEndDate('')
    setReason('')
    setMessage('Leave request submitted!')
  }

  return (
    <div className="card">
      <h2>Request Leave</h2>
      <form className="form" onSubmit={handleSubmit}>
        <div className="grid">
          <label className="field">
            <span>Leave Type</span>
            <select className="select" value={type} onChange={e => setType(e.target.value as LeaveType)}>
              <option>Annual</option>
              <option>Sick</option>
              <option>Maternity</option>
              <option>Paternity</option>
              <option>Unpaid</option>
              <option>Other</option>
            </select>
          </label>
          <label className="field">
            <span>Start Date</span>
            <input className="input" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
          </label>
          <label className="field">
            <span>End Date</span>
            <input className="input" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
          </label>
          <div className="field">
            <span>Days</span>
            <div className="readonly">{days || '-'}</div>
          </div>
        </div>
        <label className="field">
          <span>Reason (optional)</span>
          <textarea className="textarea" value={reason} onChange={e => setReason(e.target.value)} rows={4} />
        </label>
        <div className="actions">
          <button className="btn" type="submit">Submit Request</button>
        </div>
        {message && <p className="hint">{message}</p>}
      </form>
    </div>
  )
}