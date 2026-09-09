import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
  LineChart, Line
} from 'recharts'
import { Loader2, Download, TrendingUp, Users, Target } from 'lucide-react'
import api from '../lib/api'

export default function ReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['reports-data'],
    queryFn: () => Promise.all([
      api.get('/reports/sales-performance').then(r => r.data.data),
      api.get('/reports/lead-conversion').then(r => r.data.data),
      api.get('/dashboard/stats').then(r => r.data.data.stats),
    ]).then(([sales, conversion, stats]) => ({ sales, conversion, stats }))
  })

  if (isLoading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-brand-500" size={32} /></div>

  const { sales, conversion, stats } = data || {}

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Month,Revenue,Deals\n" 
      + sales?.map((row: any) => `${row.month},${row.revenue},${row.dealsCount}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "sales_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Reports & Analytics</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Deep dive into your CRM metrics</p>
        </div>
        <button onClick={handleExport} className="btn-secondary">
          <Download size={16} /> Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-5 bg-gradient-to-br from-indigo-500 to-indigo-700 text-white border-0 shadow-lg shadow-indigo-500/20">
          <TrendingUp size={24} className="mb-4 opacity-80" />
          <p className="text-indigo-100 text-sm font-medium">Total Pipeline Value</p>
          <p className="text-3xl font-bold mt-1">${((stats?.totalPipelineValue || 0) / 1000).toFixed(1)}k</p>
        </div>
        <div className="card p-5 bg-gradient-to-br from-emerald-500 to-emerald-700 text-white border-0 shadow-lg shadow-emerald-500/20">
          <Target size={24} className="mb-4 opacity-80" />
          <p className="text-emerald-100 text-sm font-medium">Lead Conversion Rate</p>
          <p className="text-3xl font-bold mt-1">{stats?.leadConversionRate || 0}%</p>
        </div>
        <div className="card p-5 bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0 shadow-lg shadow-amber-500/20">
          <Users size={24} className="mb-4 opacity-80" />
          <p className="text-amber-100 text-sm font-medium">New Customers (This Month)</p>
          <p className="text-3xl font-bold mt-1">+{stats?.newCustomersThisMonth || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 dark:text-white mb-6">Sales Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={sales}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v/1000}k`} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 12, color: '#f1f5f9' }} />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="revenue" name="Revenue ($)" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              <Line yAxisId="right" type="monotone" dataKey="dealsCount" name="Deals Won" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 dark:text-white mb-6">Lead Sources Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={conversion}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
              <XAxis dataKey="source" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 12, color: '#f1f5f9' }} cursor={{ fill: 'rgba(99, 102, 241, 0.1)' }} />
              <Legend />
              <Bar dataKey="total" name="Total Leads" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="converted" name="Converted" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
