import { Users, ShieldAlert, Plus, Workflow, SlidersHorizontal, Layers3, BriefcaseBusiness, Zap, CheckCircle2, Database, KeyRound, Rocket } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { Navigate } from 'react-router-dom'
import { format } from 'date-fns'

type CustomFieldType = 'text' | 'number' | 'date' | 'select' | 'boolean'

type CustomField = {
  id: string
  label: string
  apiName: string
  type: CustomFieldType
  entity: 'customer' | 'lead' | 'deal' | 'task'
  required: boolean
}

type AutomationRule = {
  id: string
  name: string
  trigger: 'lead.created' | 'deal.won' | 'task.overdue' | 'customer.updated'
  action: 'notify' | 'assign_owner' | 'create_task' | 'update_stage'
  active: boolean
  description: string
  lastRun?: string
}

type ModuleConfig = {
  id: string
  name: string
  description: string
  category: 'Sales' | 'Marketing' | 'Service' | 'Operations'
  enabled: boolean
  users: number
  lastUpdated?: string
}

type AdminUser = {
  id: string
  name: string
  email: string
  role: 'ADMIN' | 'MANAGER' | 'SALES_REP'
  isActive: boolean
  createdAt: string
}

const defaultFields: CustomField[] = [
  { id: 'cf-1', label: 'Annual Revenue', apiName: 'annualRevenue', type: 'number', entity: 'customer', required: false },
  { id: 'cf-2', label: 'Industry Segment', apiName: 'industrySegment', type: 'select', entity: 'lead', required: true },
  { id: 'cf-3', label: 'Next Renewal', apiName: 'nextRenewal', type: 'date', entity: 'customer', required: false },
  { id: 'cf-4', label: 'Priority Tier', apiName: 'priorityTier', type: 'select', entity: 'deal', required: true },
]

const defaultRules: AutomationRule[] = [
  { id: 'ar-1', name: 'High-value lead alert', trigger: 'lead.created', action: 'notify', active: true, description: 'Notify sales owners when a high-intent lead matches the scoring criteria.', lastRun: '2026-09-05T09:15:00.000Z' },
  { id: 'ar-2', name: 'Deal follow-up task', trigger: 'deal.won', action: 'create_task', active: true, description: 'Create a post-close task for onboarding and success handoff.', lastRun: '2026-09-05T12:40:00.000Z' },
  { id: 'ar-3', name: 'Overdue SLA escalation', trigger: 'task.overdue', action: 'assign_owner', active: true, description: 'Escalate overdue team tasks to the manager queue.', lastRun: '2026-09-05T16:05:00.000Z' },
]

const defaultModules: ModuleConfig[] = [
  { id: 'm-1', name: 'Sales Cloud', description: 'Pipeline, forecasting, and rep performance', category: 'Sales', enabled: true, users: 24, lastUpdated: '2026-09-05T09:10:00.000Z' },
  { id: 'm-2', name: 'Marketing', description: 'Campaigns, nurture flows, and lead scoring', category: 'Marketing', enabled: true, users: 12, lastUpdated: '2026-09-05T10:15:00.000Z' },
  { id: 'm-3', name: 'Service', description: 'Case routing and customer success journeys', category: 'Service', enabled: false, users: 8, lastUpdated: '2026-09-04T15:45:00.000Z' },
  { id: 'm-4', name: 'Operations', description: 'Automation rules, approvals, and orchestrations', category: 'Operations', enabled: true, users: 9, lastUpdated: '2026-09-06T08:20:00.000Z' },
  { id: 'm-5', name: 'Forecasting', description: 'Quarterly projections and team performance insights', category: 'Sales', enabled: true, users: 6, lastUpdated: '2026-09-06T08:25:00.000Z' },
]

const defaultUsers: AdminUser[] = [
  { id: 'u-1', name: 'Admin User', email: 'admin@nexyra.com', role: 'ADMIN', isActive: true, createdAt: '2025-01-02T00:00:00.000Z' },
  { id: 'u-2', name: 'Operations Manager', email: 'manager@nexyra.com', role: 'MANAGER', isActive: true, createdAt: '2025-01-15T00:00:00.000Z' },
  { id: 'u-3', name: 'Marcus Lee', email: 'marcus@nexyra.com', role: 'SALES_REP', isActive: true, createdAt: '2025-02-10T00:00:00.000Z' },
  { id: 'u-4', name: 'Emily Chen', email: 'emily@nexyra.com', role: 'SALES_REP', isActive: true, createdAt: '2025-02-18T00:00:00.000Z' },
]

const STORAGE_KEY = 'nexyra-admin-config'

export default function AdminPage() {
  const user = useAuthStore((s) => s.user)
  const [activeTab, setActiveTab] = useState<'roles' | 'modules' | 'fields' | 'automation'>('roles')
  const [users, setUsers] = useState<AdminUser[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return defaultUsers
    try {
      const parsed = JSON.parse(saved)
      return Array.isArray(parsed.users) && parsed.users.length ? parsed.users : defaultUsers
    } catch {
      return defaultUsers
    }
  })
  const [customFields, setCustomFields] = useState<CustomField[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return defaultFields
    try {
      const parsed = JSON.parse(saved)
      return Array.isArray(parsed.customFields) && parsed.customFields.length ? parsed.customFields : defaultFields
    } catch {
      return defaultFields
    }
  })
  const [automationRules, setAutomationRules] = useState<AutomationRule[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return defaultRules
    try {
      const parsed = JSON.parse(saved)
      return Array.isArray(parsed.automationRules) && parsed.automationRules.length ? parsed.automationRules : defaultRules
    } catch {
      return defaultRules
    }
  })
  const [modules, setModules] = useState<ModuleConfig[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return defaultModules
    try {
      const parsed = JSON.parse(saved)
      return Array.isArray(parsed.modules) && parsed.modules.length ? parsed.modules : defaultModules
    } catch {
      return defaultModules
    }
  })
  const [newUserForm, setNewUserForm] = useState({ name: '', email: '', role: 'SALES_REP' as 'ADMIN' | 'MANAGER' | 'SALES_REP' })
  const [fieldDraft, setFieldDraft] = useState({
    label: '',
    apiName: '',
    type: 'text' as CustomFieldType,
    entity: 'lead' as 'customer' | 'lead' | 'deal' | 'task',
    required: false,
  })
  const [moduleDraft, setModuleDraft] = useState({
    name: '',
    description: '',
    category: 'Sales' as 'Sales' | 'Marketing' | 'Service' | 'Operations',
    enabled: true,
    users: 1,
  })
  const [moduleEditingId, setModuleEditingId] = useState<string | null>(null)
  const [automationDraft, setAutomationDraft] = useState({
    name: '',
    trigger: 'lead.created' as 'lead.created' | 'deal.won' | 'task.overdue' | 'customer.updated',
    action: 'notify' as 'notify' | 'assign_owner' | 'create_task' | 'update_stage',
    description: '',
    active: true,
  })
  const [automationEditingId, setAutomationEditingId] = useState<string | null>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ users, customFields, automationRules, modules }))
  }, [users, customFields, automationRules, modules])

  const tabs = useMemo(() => [
    { id: 'roles', label: 'RBAC', icon: KeyRound },
    { id: 'modules', label: 'Modules', icon: Layers3 },
    { id: 'fields', label: 'Object Manager', icon: Database },
    { id: 'automation', label: 'Automation', icon: Workflow },
  ], [])

  if (user?.role !== 'ADMIN') {
    return <Navigate to="/" replace />
  }

  const summaryCards = [
    { label: 'Users', value: users.length, icon: Users },
    { label: 'Enabled Modules', value: modules.filter((m) => m.enabled).length, icon: BriefcaseBusiness },
    { label: 'Custom Fields', value: customFields.length, icon: SlidersHorizontal },
    { label: 'Automation Rules', value: automationRules.length, icon: Zap },
  ]

  const addUser = () => {
    if (!newUserForm.name.trim() || !newUserForm.email.trim()) return

    setUsers((current) => [
      {
        id: `u-${Date.now()}`,
        name: newUserForm.name.trim(),
        email: newUserForm.email.trim(),
        role: newUserForm.role,
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      ...current,
    ])

    setNewUserForm({ name: '', email: '', role: 'SALES_REP' })
  }

  const addCustomField = () => {
    if (!fieldDraft.label.trim() || !fieldDraft.apiName.trim()) return

    const finalField: CustomField = {
      id: `cf-${Date.now()}`,
      label: fieldDraft.label.trim(),
      apiName: fieldDraft.apiName.trim(),
      type: fieldDraft.type,
      entity: fieldDraft.entity,
      required: fieldDraft.required,
    }

    setCustomFields((current) => [finalField, ...current])
    setFieldDraft({ label: '', apiName: '', type: 'text', entity: 'lead', required: false })
  }

  const addRule = () => {
    if (!automationDraft.name.trim()) return

    if (automationEditingId) {
      setAutomationRules((current) => current.map((rule) =>
        rule.id === automationEditingId
          ? {
              ...rule,
              name: automationDraft.name.trim(),
              trigger: automationDraft.trigger,
              action: automationDraft.action,
              active: automationDraft.active,
              description: automationDraft.description.trim() || 'Workflow rule for this CRM process.',
            }
          : rule
      ))
      setAutomationEditingId(null)
    } else {
      const id = `ar-${Date.now()}`
      setAutomationRules((current) => [
        {
          id,
          name: automationDraft.name.trim(),
          trigger: automationDraft.trigger,
          action: automationDraft.action,
          active: automationDraft.active,
          description: automationDraft.description.trim() || 'Workflow rule for this CRM process.',
        },
        ...current,
      ])
    }
    setAutomationDraft({ name: '', trigger: 'lead.created', action: 'notify', description: '', active: true })
  }

  const addModule = () => {
    if (!moduleDraft.name.trim()) return

    if (moduleEditingId) {
      setModules((current) => current.map((module) =>
        module.id === moduleEditingId
          ? {
              ...module,
              name: moduleDraft.name.trim(),
              description: moduleDraft.description.trim() || 'Custom CRM module',
              category: moduleDraft.category,
              enabled: moduleDraft.enabled,
              users: moduleDraft.users,
              lastUpdated: new Date().toISOString(),
            }
          : module
      ))
      setModuleEditingId(null)
    } else {
      const id = `m-${Date.now()}`
      setModules((current) => [
        {
          id,
          name: moduleDraft.name.trim(),
          description: moduleDraft.description.trim() || 'Custom CRM module',
          category: moduleDraft.category,
          enabled: moduleDraft.enabled,
          users: moduleDraft.users,
          lastUpdated: new Date().toISOString(),
        },
        ...current,
      ])
    }
    setModuleDraft({ name: '', description: '', category: 'Sales', enabled: true, users: 1 })
  }

  const editModule = (module: ModuleConfig) => {
    setModuleEditingId(module.id)
    setModuleDraft({
      name: module.name,
      description: module.description,
      category: module.category,
      enabled: module.enabled,
      users: module.users,
    })
  }

  const deleteModule = (moduleId: string) => {
    setModules((current) => current.filter((module) => module.id !== moduleId))
    if (moduleEditingId === moduleId) {
      setModuleEditingId(null)
      setModuleDraft({ name: '', description: '', category: 'Sales', enabled: true, users: 1 })
    }
  }

  const editAutomationRule = (rule: AutomationRule) => {
    setAutomationEditingId(rule.id)
    setAutomationDraft({
      name: rule.name,
      trigger: rule.trigger,
      action: rule.action,
      description: rule.description,
      active: rule.active,
    })
  }

  const deleteAutomationRule = (ruleId: string) => {
    setAutomationRules((current) => current.filter((rule) => rule.id !== ruleId))
    if (automationEditingId === ruleId) {
      setAutomationEditingId(null)
      setAutomationDraft({ name: '', trigger: 'lead.created', action: 'notify', description: '', active: true })
    }
  }

  const runAutomationRule = (ruleId: string) => {
    setAutomationRules((current) => current.map((rule) =>
      rule.id === ruleId
        ? { ...rule, active: true, lastRun: new Date().toISOString() }
        : rule
    ))
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white shadow-[0_16px_35px_rgba(29,118,229,0.25)]">
            <ShieldAlert size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">CRM Administration</h1>
            <p className="text-slate-500 text-sm mt-1">Object setup, user access, and automation orchestration</p>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-700">
          <Rocket size={13} /> Salesforce-style console
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {summaryCards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">{label}</p>
                <p className="text-2xl font-bold text-slate-800 mt-2">{value}</p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-brand-50 flex items-center justify-center text-brand-600">
                <Icon size={20} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-2">
        <div className="flex flex-wrap gap-2">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === id
                  ? 'bg-brand-600 text-white shadow-[0_10px_20px_rgba(29,118,229,0.22)]'
                  : 'text-slate-600 hover:bg-brand-50'
              }`}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'roles' && (
        <div className="space-y-4">
          <div className="card p-4">
            <div className="flex flex-col md:flex-row gap-3 md:items-end">
              <div className="flex-1">
                <label className="text-xs uppercase tracking-wider text-slate-500">Name</label>
                <input
                  value={newUserForm.name}
                  onChange={(e) => setNewUserForm((current) => ({ ...current, name: e.target.value }))}
                  className="input mt-1"
                  placeholder="John Smith"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs uppercase tracking-wider text-slate-500">Email</label>
                <input
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm((current) => ({ ...current, email: e.target.value }))}
                  className="input mt-1"
                  placeholder="john@company.com"
                />
              </div>
              <div className="w-full md:w-44">
                <label className="text-xs uppercase tracking-wider text-slate-500">Role</label>
                <select
                  value={newUserForm.role}
                  onChange={(e) => setNewUserForm((current) => ({ ...current, role: e.target.value as 'ADMIN' | 'MANAGER' | 'SALES_REP' }))}
                  className="input mt-1"
                >
                  <option value="ADMIN">Admin</option>
                  <option value="MANAGER">Manager</option>
                  <option value="SALES_REP">Sales Rep</option>
                </select>
              </div>
              <button onClick={addUser} className="btn-primary btn-sm">Add User</button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="card p-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Profile</p>
              <p className="mt-3 text-lg font-semibold text-slate-800">Sales User</p>
              <p className="mt-1 text-sm text-slate-600">Pipeline, notes, and customer context</p>
            </div>
            <div className="card p-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Permission Set</p>
              <p className="mt-3 text-lg font-semibold text-slate-800">Opportunity Access</p>
              <p className="mt-1 text-sm text-slate-600">Read/write access to active deals</p>
            </div>
            <div className="card p-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Audit</p>
              <p className="mt-3 text-lg font-semibold text-slate-800">12 recent changes</p>
              <p className="mt-1 text-sm text-slate-600">Updated workflows and role assignments</p>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between p-5 border-b border-brand-100">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2"><Users size={18} className="text-brand-600" /> Role-Based Access</h3>
            </div>
            <div className="table-container border-0 rounded-none rounded-b-2xl">
              <table className="table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Permissions</th>
                    <th>Status</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="font-medium text-slate-800">{u.name}</div>
                        <div className="text-xs text-slate-500">{u.email}</div>
                      </td>
                      <td><span className={`badge ${u.role === 'ADMIN' ? 'badge-red' : u.role === 'MANAGER' ? 'badge-purple' : 'badge-blue'}`}>{u.role.replace('_', ' ')}</span></td>
                      <td className="text-xs text-slate-500">
                        {u.role === 'ADMIN' && 'Full access'}
                        {u.role === 'MANAGER' && 'Sales + reporting'}
                        {u.role === 'SALES_REP' && 'Pipeline + tasks'}
                      </td>
                      <td><span className={u.isActive ? 'badge-green' : 'badge-gray'}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                      <td className="text-xs text-slate-500">{format(new Date(u.createdAt), 'MMM d, yyyy')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'modules' && (
        <div className="space-y-4">
          <div className="card p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">{moduleEditingId ? 'Edit Module' : 'Create Module'}</h3>
              {moduleEditingId && (
                <button
                  className="text-sm text-slate-500"
                  onClick={() => {
                    setModuleEditingId(null)
                    setModuleDraft({ name: '', description: '', category: 'Sales', enabled: true, users: 1 })
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-500">Module Name</label>
                <input
                  value={moduleDraft.name}
                  onChange={(e) => setModuleDraft((current) => ({ ...current, name: e.target.value }))}
                  className="input mt-1"
                  placeholder="Customer Success"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-500">Category</label>
                <select
                  value={moduleDraft.category}
                  onChange={(e) => setModuleDraft((current) => ({ ...current, category: e.target.value as 'Sales' | 'Marketing' | 'Service' | 'Operations' }))}
                  className="input mt-1"
                >
                  <option value="Sales">Sales</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Service">Service</option>
                  <option value="Operations">Operations</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="text-xs uppercase tracking-wider text-slate-500">Description</label>
                <textarea
                  value={moduleDraft.description}
                  onChange={(e) => setModuleDraft((current) => ({ ...current, description: e.target.value }))}
                  className="input mt-1 min-h-[90px]"
                  placeholder="Describe what this module controls"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-500">Assigned Users</label>
                <input
                  type="number"
                  min={1}
                  value={moduleDraft.users}
                  onChange={(e) => setModuleDraft((current) => ({ ...current, users: Number(e.target.value) || 1 }))}
                  className="input mt-1"
                />
              </div>
              <div className="flex items-end justify-end">
                <label className="inline-flex items-center gap-2 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    checked={moduleDraft.enabled}
                    onChange={(e) => setModuleDraft((current) => ({ ...current, enabled: e.target.checked }))}
                  />
                  Enabled
                </label>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button className="btn-primary btn-sm" onClick={addModule}>{moduleEditingId ? 'Update Module' : 'Add Module'}</button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {modules.map((module) => (
              <div key={module.id} className="card p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-semibold text-slate-800">{module.name}</p>
                    <p className="text-xs text-slate-500">{module.category}</p>
                  </div>
                  <button
                    onClick={() => setModules((current) => current.map((item) => item.id === module.id ? { ...item, enabled: !item.enabled } : item))}
                    className={`badge ${module.enabled ? 'badge-green' : 'badge-gray'}`}
                  >
                    {module.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
                <p className="text-sm text-slate-600 mb-3">{module.description}</p>
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span>Assigned users</span>
                  <strong>{module.users}</strong>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Updated {module.lastUpdated ? format(new Date(module.lastUpdated), 'MMM d, yyyy') : 'just now'}</span>
                  <div className="flex items-center gap-2">
                    <button className="text-brand-600 font-medium" onClick={() => editModule(module)}>Edit</button>
                    <button className="text-rose-600 font-medium" onClick={() => deleteModule(module.id)}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'fields' && (
        <div className="space-y-4">
          <div className="card p-4">
            <div className="grid gap-3 md:grid-cols-5">
              <div className="md:col-span-2">
                <label className="text-xs uppercase tracking-wider text-slate-500">Field Label</label>
                <input
                  value={fieldDraft.label}
                  onChange={(e) => setFieldDraft((current) => ({ ...current, label: e.target.value }))}
                  className="input mt-1"
                  placeholder="Customer Tier"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-500">API Name</label>
                <input
                  value={fieldDraft.apiName}
                  onChange={(e) => setFieldDraft((current) => ({ ...current, apiName: e.target.value }))}
                  className="input mt-1"
                  placeholder="customerTier"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-500">Type</label>
                <select
                  value={fieldDraft.type}
                  onChange={(e) => setFieldDraft((current) => ({ ...current, type: e.target.value as CustomFieldType }))}
                  className="input mt-1"
                >
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                  <option value="date">Date</option>
                  <option value="select">Select</option>
                  <option value="boolean">Boolean</option>
                </select>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-500">Object</label>
                <select
                  value={fieldDraft.entity}
                  onChange={(e) => setFieldDraft((current) => ({ ...current, entity: e.target.value as 'customer' | 'lead' | 'deal' | 'task' }))}
                  className="input mt-1"
                >
                  <option value="lead">Lead</option>
                  <option value="customer">Customer</option>
                  <option value="deal">Deal</option>
                  <option value="task">Task</option>
                </select>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" checked={fieldDraft.required} onChange={(e) => setFieldDraft((current) => ({ ...current, required: e.target.checked }))} />
                Required field
              </label>
              <button className="btn-primary btn-sm" onClick={addCustomField}>Add Field</button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {customFields.map((field) => (
              <div key={field.id} className="card p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-semibold text-slate-800">{field.label}</p>
                    <p className="text-xs text-slate-500">{field.apiName}</p>
                  </div>
                  <span className="badge badge-indigo">{field.entity}</span>
                </div>
                <div className="space-y-2 text-sm text-slate-600">
                  <div className="flex items-center justify-between"><span>Type</span><strong>{field.type}</strong></div>
                  <div className="flex items-center justify-between"><span>Required</span><strong>{field.required ? 'Yes' : 'No'}</strong></div>
                </div>
                <button
                  className="mt-3 text-xs text-brand-600 font-medium"
                  onClick={() => setCustomFields((current) => current.map((item) => item.id === field.id ? { ...item, required: !item.required } : item))}
                >
                  Toggle required
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'automation' && (
        <div className="space-y-4">
          <div className="card p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">{automationEditingId ? 'Edit Automation Rule' : 'Create Automation Rule'}</h3>
              {automationEditingId && (
                <button
                  className="text-sm text-slate-500"
                  onClick={() => {
                    setAutomationEditingId(null)
                    setAutomationDraft({ name: '', trigger: 'lead.created', action: 'notify', description: '', active: true })
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="text-xs uppercase tracking-wider text-slate-500">Rule Name</label>
                <input
                  value={automationDraft.name}
                  onChange={(e) => setAutomationDraft((current) => ({ ...current, name: e.target.value }))}
                  className="input mt-1"
                  placeholder="New lead assignment"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-500">Trigger</label>
                <select
                  value={automationDraft.trigger}
                  onChange={(e) => setAutomationDraft((current) => ({ ...current, trigger: e.target.value as 'lead.created' | 'deal.won' | 'task.overdue' | 'customer.updated' }))}
                  className="input mt-1"
                >
                  <option value="lead.created">Lead created</option>
                  <option value="deal.won">Deal won</option>
                  <option value="task.overdue">Task overdue</option>
                  <option value="customer.updated">Customer updated</option>
                </select>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-500">Action</label>
                <select
                  value={automationDraft.action}
                  onChange={(e) => setAutomationDraft((current) => ({ ...current, action: e.target.value as 'notify' | 'assign_owner' | 'create_task' | 'update_stage' }))}
                  className="input mt-1"
                >
                  <option value="notify">Notify</option>
                  <option value="assign_owner">Assign owner</option>
                  <option value="create_task">Create task</option>
                  <option value="update_stage">Update stage</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="text-xs uppercase tracking-wider text-slate-500">Description</label>
                <textarea
                  value={automationDraft.description}
                  onChange={(e) => setAutomationDraft((current) => ({ ...current, description: e.target.value }))}
                  className="input mt-1 min-h-[90px]"
                  placeholder="What should this rule do?"
                />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={automationDraft.active}
                  onChange={(e) => setAutomationDraft((current) => ({ ...current, active: e.target.checked }))}
                />
                Active
              </label>
              <button className="btn-primary btn-sm" onClick={addRule}>{automationEditingId ? 'Update Rule' : 'Add Rule'}</button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {automationRules.map((rule) => (
              <div key={rule.id} className="card p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-semibold text-slate-800">{rule.name}</p>
                    <p className="text-xs text-slate-500">{rule.trigger}</p>
                  </div>
                  <button
                    onClick={() => setAutomationRules((current) => current.map((item) => item.id === rule.id ? { ...item, active: !item.active } : item))}
                    className={`badge ${rule.active ? 'badge-green' : 'badge-gray'}`}
                  >
                    {rule.active ? 'Active' : 'Paused'}
                  </button>
                </div>
                <p className="text-sm text-slate-600 mb-3">{rule.description}</p>
                <div className="space-y-2 text-sm text-slate-600">
                  <div className="flex items-center justify-between"><span>Action</span><strong>{rule.action}</strong></div>
                  <div className="flex items-center justify-between"><span>Last run</span><strong>{rule.lastRun ? format(new Date(rule.lastRun), 'MMM d, yyyy h:mm a') : 'Never'}</strong></div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <button className="text-brand-600 text-xs font-medium" onClick={() => runAutomationRule(rule.id)}>Run now</button>
                  <div className="flex items-center gap-2">
                    <button className="text-brand-600 text-xs font-medium" onClick={() => editAutomationRule(rule)}>Edit</button>
                    <button className="text-rose-600 text-xs font-medium" onClick={() => deleteAutomationRule(rule.id)}>Delete</button>
                  </div>
                </div>
                <div className="mt-3 inline-flex items-center gap-2 text-xs text-brand-600 font-medium">
                  <CheckCircle2 size={12} /> {rule.active ? 'Ready for deployment' : 'Disabled'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
