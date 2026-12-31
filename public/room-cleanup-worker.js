const timers = new Map()

self.onconnect = (event) => {
  const port = event.ports[0]
  port.onmessage = (message) => {
    const data = message.data || {}
    const key = data.token || port
    clearTimeout(timers.get(key))
    timers.delete(key)
    if (data.type === 'closing' && data.url) {
      const timer = setTimeout(() => {
        timers.delete(key)
        fetch(data.url, { method: 'DELETE', keepalive: true }).catch(() => {})
      }, data.delayMs || 4000)
      timers.set(key, timer)
    }
  }
  port.start()
}
