import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import type { LinkItem } from '../content'
import { api } from './api'
import type { LinkInput } from './api'

type Library = {
  items: LinkItem[]
  loading: boolean
  error?: string
  authenticated: boolean
  reload: () => Promise<void>
  login: (password: string) => Promise<void>
  logout: () => Promise<void>
  create: (input: LinkInput) => Promise<LinkItem>
  update: (id: string, input: Partial<LinkInput>) => Promise<LinkItem>
  remove: (id: string) => Promise<void>
}

const Ctx = createContext<Library | null>(null)

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<LinkItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>()
  const [authenticated, setAuthenticated] = useState(false)

  const reload = useCallback(async () => {
    try {
      const data = await api.library()
      setItems(data.items)
      setError(undefined)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the shelf.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void reload()
    api
      .session()
      .then((s) => setAuthenticated(s.authenticated))
      .catch(() => setAuthenticated(false))
  }, [reload])

  const login = useCallback(async (password: string) => {
    await api.login(password)
    setAuthenticated(true)
  }, [])

  const logout = useCallback(async () => {
    await api.logout()
    setAuthenticated(false)
  }, [])

  const create = useCallback(
    async (input: LinkInput) => {
      const { item } = await api.create(input)
      await reload()
      return item
    },
    [reload],
  )

  const update = useCallback(
    async (id: string, input: Partial<LinkInput>) => {
      const { item } = await api.update(id, input)
      await reload()
      return item
    },
    [reload],
  )

  const remove = useCallback(
    async (id: string) => {
      await api.remove(id)
      await reload()
    },
    [reload],
  )

  const value = useMemo(
    () => ({ items, loading, error, authenticated, reload, login, logout, create, update, remove }),
    [items, loading, error, authenticated, reload, login, logout, create, update, remove],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useLibrary() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useLibrary must be used inside LibraryProvider')
  return ctx
}
