
import { useSyncExternalStore } from "react"

export type DeliveryOtp = {
  orderId: string
  pharmacy: string
  driverName: string
  total: number
  itemsCount: number
  code: string
  sentAt: number
  expiresAt: number
  status: "pending" | "verified"
  verifiedAt?: number | undefined
  seen: boolean
}

export type OtpCheckResult = "ok" | "invalid" | "expired" | "missing"

export const OTP_LENGTH = 4
export const OTP_TTL_MS = 10 * 60 * 1000
export const OTP_RESEND_MS = 30 * 1000

const EMPTY: DeliveryOtp[] = []
const listeners = new Set<() => void>()
let otps = EMPTY

function readOtps(): DeliveryOtp[] {
  return otps
}

function writeOtps(next: DeliveryOtp[]) {
  otps = next.slice(0, 30)
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useDeliveryOtps() {
  return useSyncExternalStore(subscribe, readOtps, () => EMPTY)
}

function generateCode() {
  const values = new Uint32Array(1)
  window.crypto.getRandomValues(values)
  return String(values[0]! % 10 ** OTP_LENGTH).padStart(OTP_LENGTH, "0")
}

export function issueOtp(input: { orderId: string; pharmacy: string; driverName: string; total: number; itemsCount: number }) {
  const now = Date.now()
  const otp: DeliveryOtp = { ...input, code: generateCode(), sentAt: now, expiresAt: now + OTP_TTL_MS, status: "pending", seen: false }
  writeOtps([otp, ...readOtps().filter((item) => item.orderId !== input.orderId)])
  return otp
}

export function verifyOtp(orderId: string, code: string): OtpCheckResult {
  const otp = readOtps().find((item) => item.orderId === orderId && item.status === "pending")
  if (!otp) return "missing"
  if (Date.now() > otp.expiresAt) return "expired"
  if (otp.code !== code) return "invalid"
  writeOtps(readOtps().map((item) => item.orderId === orderId ? { ...item, status: "verified", verifiedAt: Date.now(), seen: true } : item))
  return "ok"
}

export function markOtpsSeen(orderIds: string[]) {
  const current = readOtps()
  if (!current.some((item) => orderIds.includes(item.orderId) && !item.seen)) return
  writeOtps(current.map((item) => orderIds.includes(item.orderId) ? { ...item, seen: true } : item))
}

export function cancelOtp(orderId: string) {
  writeOtps(readOtps().filter((item) => !(item.orderId === orderId && item.status === "pending")))
}

export function clearOtpHistory(pharmacy: string) {
  writeOtps(readOtps().filter((item) => item.pharmacy !== pharmacy || item.status === "pending"))
}
