import { useState, useRef, useCallback } from 'react'

const TOAST_MS = 2200

export default function useToast() {
  const [toast, setToast] = useState({ message: '', type: 'info', visible: false })
  const timer = useRef(null)

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, visible: true })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast((t) => ({ ...t, visible: false })), TOAST_MS)
  }, [])

  return [toast, showToast]
}
