import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, CheckCircle2, KeyRound, Loader2, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import api from '../../lib/api'
import toast from 'react-hot-toast'

const CODE_LENGTH = 6

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(''))
  const [isSent, setIsSent] = useState(false)
  const [isCodeVerified, setIsCodeVerified] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isReset, setIsReset] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)
  const codeInputs = useRef<Array<HTMLInputElement | null>>([])

  const codeValue = code.join('')

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = window.setTimeout(() => setResendCooldown((seconds) => seconds - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendCooldown])

  const showError = (error: any, fallback: string) => {
    toast.error(error.response?.data?.message || error.response?.data?.error || fallback)
  }

  const handleRequestCode = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsLoading(true)
    try {
      await api.post('/auth/forgot-password', { email })
      setIsSent(true)
      setResendCooldown(30)
      setTimeout(() => codeInputs.current[0]?.focus(), 0)
    } catch (error: any) {
      showError(error, 'Unable to send reset code')
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendCode = async () => {
    if (resendCooldown > 0 || isLoading) return
    setIsLoading(true)
    try {
      await api.post('/auth/forgot-password', { email })
      setCode(Array(CODE_LENGTH).fill(''))
      setResendCooldown(30)
      toast.success('A new verification code has been sent')
      setTimeout(() => codeInputs.current[0]?.focus(), 0)
    } catch (error: any) {
      showError(error, 'Unable to resend reset code')
    } finally {
      setIsLoading(false)
    }
  }

  const verifyCode = async (nextCode: string) => {
    setIsLoading(true)
    try {
      await api.post('/auth/verify-reset-code', { email, code: nextCode })
      setIsCodeVerified(true)
    } catch (error: any) {
      setCode(Array(CODE_LENGTH).fill(''))
      codeInputs.current[0]?.focus()
      showError(error, 'The verification code is invalid or expired')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCodeChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1)
    const nextCode = [...code]
    nextCode[index] = digit
    setCode(nextCode)

    if (digit && index < CODE_LENGTH - 1) codeInputs.current[index + 1]?.focus()
    if (digit && index === CODE_LENGTH - 1 && nextCode.every(Boolean)) void verifyCode(nextCode.join(''))
  }

  const handleCodePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault()
    const pastedCode = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, CODE_LENGTH)
    if (!pastedCode) return
    const nextCode = Array.from({ length: CODE_LENGTH }, (_, index) => pastedCode[index] || '')
    setCode(nextCode)
    if (pastedCode.length === CODE_LENGTH) void verifyCode(pastedCode)
    else codeInputs.current[pastedCode.length]?.focus()
  }

  const handleCodeKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !code[index] && index > 0) codeInputs.current[index - 1]?.focus()
  }

  const handleResetPassword = async (event: React.FormEvent) => {
    event.preventDefault()
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setIsLoading(true)
    try {
      await api.post('/auth/reset-password', { email, code: codeValue, newPassword })
      setIsReset(true)
    } catch (error: any) {
      showError(error, 'Unable to reset password')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.18),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(147,197,253,0.24),_transparent_26%),linear-gradient(180deg,#f4f9ff_0%,#edf4ff_100%)]">
      <div className="absolute top-[-18%] left-[-10%] w-[45%] h-[45%] bg-brand-300/40 blur-[120px] rounded-full animate-float pointer-events-none" />
      <div className="absolute bottom-[-18%] right-[-8%] w-[45%] h-[45%] bg-blue-200/50 blur-[120px] rounded-full animate-float pointer-events-none" style={{ animationDelay: '2s' }} />

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }} className="relative z-10 m-4 w-full max-w-[520px] rounded-[30px] border border-white/60 bg-white/65 p-8 shadow-[0_30px_80px_rgba(29,118,229,0.12)] backdrop-blur-2xl sm:p-12">
        <Link to="/login" className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-brand-600"><ArrowLeft size={16} /> Back to sign in</Link>

        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-[0_10px_25px_rgba(29,118,229,0.22)]"><ShieldCheck className="text-white" size={22} /></div>
          <span className="text-2xl font-bold tracking-tight text-slate-700">NEXYRA <span className="text-brand-600">CRM</span></span>
        </div>

        {isReset ? (
          <div className="text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"><CheckCircle2 size={34} /></div>
            <h1 className="mb-3 text-3xl font-bold text-slate-800">Password updated</h1>
            <p className="mb-8 leading-relaxed text-slate-500">Your new password is ready. You can now sign in to your account.</p>
            <Link to="/login" className="btn-primary inline-flex w-full justify-center py-3.5">Return to sign in</Link>
          </div>
        ) : !isSent ? (
          <>
            <div className="mb-8"><h1 className="mb-2 text-3xl font-bold text-slate-800">Forgot your password?</h1><p className="leading-relaxed text-slate-500">Enter your account email and we will send a one-time verification code.</p></div>
            <form onSubmit={handleRequestCode} className="space-y-5">
              <div className="space-y-1"><label className="label text-xs uppercase tracking-wider text-slate-500">Email Address</label><div className="relative"><Mail className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" /><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="input bg-white/80 py-3 pl-11" placeholder="you@company.com" /></div></div>
              <button type="submit" disabled={isLoading} className="btn-primary mt-2 flex w-full justify-center py-3.5 text-base">{isLoading ? <Loader2 className="animate-spin" size={20} /> : <KeyRound size={20} />} Send reset code</button>
            </form>
          </>
        ) : !isCodeVerified ? (
          <div className="text-center">
            <div className="mb-8"><h1 className="mb-2 text-3xl font-bold text-slate-800">Enter verification code</h1><p className="leading-relaxed text-slate-500">We sent a six-digit code to <span className="font-medium text-slate-700">{email}</span>.</p></div>
            <div className="mb-6 flex justify-center gap-2 sm:gap-3">
              {code.map((digit, index) => <input key={index} ref={(element) => { codeInputs.current[index] = element }} value={digit} onChange={(event) => handleCodeChange(index, event.target.value)} onPaste={handleCodePaste} onKeyDown={(event) => handleCodeKeyDown(index, event)} inputMode="numeric" autoComplete={index === 0 ? 'one-time-code' : 'off'} maxLength={1} aria-label={`Digit ${index + 1}`} className={`h-12 w-10 rounded-xl border-2 bg-white text-center text-xl font-semibold text-slate-800 outline-none transition-colors sm:h-14 sm:w-12 ${digit ? 'border-blue-600' : 'border-slate-200 focus:border-blue-400'}`} />)}
            </div>
            {isLoading && <Loader2 className="mx-auto animate-spin text-brand-600" size={20} />}
            <div className="mt-6 flex flex-col items-center gap-4">
              <button type="button" onClick={handleResendCode} disabled={isLoading || resendCooldown > 0} className="text-sm font-medium text-brand-600 transition-colors hover:text-brand-700 disabled:cursor-not-allowed disabled:text-slate-400">
                {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : 'Resend code'}
              </button>
              <button type="button" onClick={() => { setIsSent(false); setCode(Array(CODE_LENGTH).fill('')) }} className="text-sm font-medium text-slate-500 transition-colors hover:text-brand-600">Use a different email</button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-8"><h1 className="mb-2 text-3xl font-bold text-slate-800">Create new password</h1><p className="leading-relaxed text-slate-500">Choose a strong password you have not used before.</p></div>
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div className="space-y-1"><label className="label text-xs uppercase tracking-wider text-slate-500">New Password</label><div className="relative"><LockKeyhole className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" /><input type="password" required minLength={8} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="input bg-white/80 py-3 pl-11" placeholder="At least 8 characters" /></div></div>
              <div className="space-y-1"><label className="label text-xs uppercase tracking-wider text-slate-500">Confirm New Password</label><div className="relative"><LockKeyhole className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" /><input type="password" required minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="input bg-white/80 py-3 pl-11" placeholder="Repeat your password" /></div></div>
              <button type="submit" disabled={isLoading} className="btn-primary mt-2 flex w-full justify-center py-3.5 text-base">{isLoading ? <Loader2 className="animate-spin" size={20} /> : <LockKeyhole size={20} />} Update password</button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  )
}
