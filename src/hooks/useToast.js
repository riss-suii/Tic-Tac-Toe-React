import { useState, useEffect } from 'react'

const TOAST_MS = 2200

export default function useToast() {
  const [toast, setToast] = useState({ message: '', type: 'info', visible: false, id: 0 })
  const [showToast] = useState(() => (message, type = 'info') => {
    setToast((t) => ({ message, type, visible: true, id: t.id + 1 }))
  })

  useEffect(() => {
    if (!toast.visible) return
    const timer = setTimeout(() => setToast((t) => ({ ...t, visible: false })), TOAST_MS)
    return () => clearTimeout(timer)
  }, [toast.id, toast.visible])

  return [toast, showToast]
}
