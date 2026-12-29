import { CONFIG } from './config.js'

export const Helpers = {
  emptyBoard() {
    return Array(9).fill(null)
  },

  isBoardEmpty(board) {
    return board.every((tile) => !tile)
  },

  isFull(board) {
    return board.every(Boolean)
  },

  sameBoard(a, b) {
    return a.length === b.length && a.every((tile, i) => tile === b[i])
  },

  countTiles(board, tile) {
    return board.filter((cell) => cell === tile).length
  },

  nextTurn(board, first = 'X') {
    const x = this.countTiles(board, 'X')
    const o = this.countTiles(board, 'O')
    if (x > o) return 'O'
    if (o > x) return 'X'
    return first
  },

  toXY(index) {
    return { x: index % 3, y: Math.floor(index / 3) }
  },

  playerName(tile, vsBot = false) {
    if (tile === 'X') return 'MARIO'
    return vsBot ? 'BOWSER' : 'LUIGI'
  },

  otherTile(tile) {
    return tile === 'X' ? 'O' : 'X'
  },

  normalizeKey(raw) {
    return String(raw || '')
      .trim()
      .toUpperCase()
  },

  isValidKey(key) {
    return CONFIG.KEY_PATTERN.test(key)
  },

  generateKey() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    let key = ''
    for (let i = 0; i < CONFIG.KEY_LENGTH; i++) {
      key += chars[Math.floor(Math.random() * chars.length)]
    }
    return key
  },
}
