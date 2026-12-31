import { Client } from '@stomp/stompjs'
import { API_URL } from '../api/gameApi.js'
import { attemptAsync } from '../utils/safe.js'

function brokerUrl() {
  const api = new URL(API_URL, window.location.href)
  const protocol = api.protocol === 'https:' ? 'wss:' : 'ws:'
  const base = api.pathname.replace(/\/api\/v1\/?$/, '')
  return `${protocol}//${api.host}${base}/ws/websocket`
}

export class RoomRealtime {
  constructor() {
    this.client = null
    this.subscription = null
    this.key = null
  }

  subscribe(key, onRoom, onDeleted, onConnect, onDisconnect) {
    this.disconnect()
    this.key = key
    const client = new Client({
      brokerURL: brokerUrl(),
      reconnectDelay: 2000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
    })
    this.client = client
    client.onConnect = () => {
      this.subscription = client.subscribe('/topic/rooms/' + key, (message) => {
        let body
        try {
          body = JSON.parse(message.body)
        } catch {
          return
        }
        if (body && Array.isArray(body.cells)) onRoom(body)
        else if (body && typeof body.msg === 'string') onDeleted()
      })
      if (onConnect) onConnect()
    }
    client.onDisconnect = () => {
      if (onDisconnect) onDisconnect()
    }
    client.onStompError = () => {}
    client.activate()
  }

  disconnect() {
    if (this.subscription) {
      const subscription = this.subscription
      attemptAsync(() => subscription.unsubscribe())
      this.subscription = null
    }
    if (this.client) {
      const client = this.client
      client.onDisconnect = () => {}
      attemptAsync(() => client.deactivate())
      this.client = null
    }
    this.key = null
  }
}
