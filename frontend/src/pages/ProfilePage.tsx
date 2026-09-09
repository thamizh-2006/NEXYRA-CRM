import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { User, Mail, Phone, Shield, Loader2, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../lib/api'
import { useAuthStore } from '../store/authStore'
import { format } from 'date-fns'

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore()
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  })
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' })

  const profileMutation = useMutation({
    mutationFn: () => api.put(`/users/${user?.id}`, form),
    onSuccess: (res) => {
      toast.success('Profile updated')
      updateUser({ ...user!, ...form })
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Update failed')
  })

  return (
    <div className="space-y-6 animate-slide-up max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Profile Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage your account details</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-4">
          <div className="card p-6 flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-4xl font-bold mb-4 shadow-lg shadow-brand-500/30">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{user?.name}</h2>
            <p className="text-sm text-slate-500 mb-2">{user?.email}</p>
            <span className="badge badge-brand">{user?.role.replace('_', ' ')}</span>
            <div className="mt-6 w-full pt-6 border-t border-slate-100 dark:border-slate-700/50 flex flex-col gap-3 text-sm text-slate-600 dark:text-slate-400">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><User size={14} /> ID</span>
                <span className="font-mono text-xs">{user?.id.split('-')[0]}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><Shield size={14} /> Status</span>
                <span className="text-emerald-500 font-medium">Active</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><Mail size={14} /> Joined</span>
                <span>{user?.createdAt ? format(new Date(user.createdAt), 'MMM d, yyyy') : '—'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 space-y-6">
          <div className="card">
            <div className="p-5 border-b border-slate-100 dark:border-slate-700/50">
              <h3 className="font-semibold text-slate-800 dark:text-white">Personal Information</h3>
            </div>
            <form onSubmit={e => { e.preventDefault(); profileMutation.mutate() }} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="label">Full Name</label>
                  <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
                </div>
                <div>
                  <label className="label">Email <span className="text-xs text-slate-400 font-normal">(Cannot change)</span></label>
                  <input className="input bg-slate-50 dark:bg-slate-800 text-slate-500" value={user?.email} disabled />
                </div>
                <div>
                  <label className="label">Phone Number</label>
                  <input className="input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+1-555-0000" />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button type="submit" disabled={profileMutation.isPending} className="btn-primary">
                  {profileMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>

          <div className="card">
            <div className="p-5 border-b border-slate-100 dark:border-slate-700/50">
              <h3 className="font-semibold text-slate-800 dark:text-white">Security</h3>
            </div>
            <form onSubmit={e => e.preventDefault()} className="p-5 space-y-4">
              <div>
                <label className="label">Current Password</label>
                <input type="password" className="input" value={pwForm.currentPassword} onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))} />
              </div>
              <div>
                <label className="label">New Password</label>
                <input type="password" className="input" value={pwForm.newPassword} onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))} />
              </div>
              <div className="flex justify-end pt-2">
                <button type="button" className="btn-secondary" onClick={() => toast.success('Password updated (Mock)')}>
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
