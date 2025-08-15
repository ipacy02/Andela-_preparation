import { createContext, useContext, useMemo, useState, ReactNode, useEffect } from 'react'

export type Role = 'STAFF' | 'APPROVER'

type AppContextShape = {
  role: Role
  setRole: (role: Role) => void
  currentUserName: string
  setCurrentUserName: (name: string) => void
}

const AppContext = createContext<AppContextShape | undefined>(undefined)

const ROLE_KEY = 'leaveUi:role'
const USERNAME_KEY = 'leaveUi:currentUserName'

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>(() => {
    const stored = localStorage.getItem(ROLE_KEY)
    return (stored as Role) || 'STAFF'
  })

  const [currentUserName, setCurrentUserNameState] = useState<string>(() => {
    return localStorage.getItem(USERNAME_KEY) || ''
  })

  useEffect(() => {
    localStorage.setItem(ROLE_KEY, role)
  }, [role])

  useEffect(() => {
    localStorage.setItem(USERNAME_KEY, currentUserName)
  }, [currentUserName])

  const value = useMemo<AppContextShape>(() => ({
    role,
    setRole: setRoleState,
    currentUserName,
    setCurrentUserName: setCurrentUserNameState,
  }), [role, currentUserName])

  return (
    <AppContext.Provider value={value}>{children}</AppContext.Provider>
  )
}

export function useAppContext() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppContext must be used within AppProvider')
  return ctx
}