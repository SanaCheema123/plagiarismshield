import { useState } from 'react'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'

const TABS = ['General', 'API & Integrations', 'Account']

export default function Settings() {
  const [tab, setTab] = useState('General')
  const { user } = useAuthStore()
  const [highThresh, setHighThresh] = useState(70)
  const [medThresh, setMedThresh] = useState(30)

  return (
    <div>
      <h1 className="text-xl font-semibold mb-1">Settings</h1>
      <p className="text-sm text-gray-500 mb-5">Configure scan options, API keys, and account preferences</p>

      <div className="flex gap-0 border-b border-gray-200 mb-6">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 text-sm border-b-2 transition-colors ${tab === t ? 'border-brand text-brand font-medium' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>{t}</button>
        ))}
      </div>

      <div className="max-w-lg">
        {tab === 'General' && (
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-5">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">High similarity threshold: <strong>{highThresh}%</strong></label>
              <input type="range" min="50" max="100" value={highThresh} onChange={e => setHighThresh(+e.target.value)} className="w-full accent-brand" />
              <p className="text-xs text-gray-400 mt-1">Documents above this level are flagged as high risk</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Medium similarity threshold: <strong>{medThresh}%</strong></label>
              <input type="range" min="10" max="70" value={medThresh} onChange={e => setMedThresh(+e.target.value)} className="w-full accent-brand" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">Default scan sources</label>
              {['Internet database', 'Academic journals', 'Internal library'].map(s => (
                <label key={s} className="flex items-center gap-2 text-sm text-gray-600 mb-2 cursor-pointer">
                  <input type="checkbox" defaultChecked={s !== 'Internal library'} className="accent-brand" /> {s}
                </label>
              ))}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Default report format</label>
              <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-gray-50">
                <option>PDF</option><option>HTML</option><option>JSON</option>
              </select>
            </div>
            <button onClick={() => toast.success('Settings saved')} className="bg-brand text-white text-sm font-semibold px-5 py-2 rounded-xl hover:bg-brand-dark transition-colors">Save settings</button>
          </div>
        )}

        {tab === 'API & Integrations' && (
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">API key</label>
              <div className="flex gap-2">
                <input type="text" value="ps_live_••••••••••••••••••••••" readOnly className="flex-1 text-sm font-mono border border-gray-200 rounded-lg px-3 py-2 bg-gray-50" />
                <button onClick={() => toast.success('Copied!')} className="text-xs border border-gray-200 rounded-lg px-3 py-2 hover:bg-gray-50">Copy</button>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Webhook URL</label>
              <input type="text" placeholder="https://your-app.com/webhook" className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-100" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">API base URL</label>
              <input type="text" value="http://localhost:8000/api/v1" readOnly className="w-full text-sm font-mono border border-gray-200 rounded-lg px-3 py-2 bg-gray-50" />
            </div>
            <button onClick={() => toast.success('API settings saved')} className="bg-brand text-white text-sm font-semibold px-5 py-2 rounded-xl hover:bg-brand-dark transition-colors">Save</button>
          </div>
        )}

        {tab === 'Account' && (
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
              <div className="w-12 h-12 rounded-full bg-brand text-white flex items-center justify-center text-lg font-semibold">{user?.full_name?.[0] ?? 'U'}</div>
              <div>
                <div className="font-medium text-gray-900">{user?.full_name ?? 'User'}</div>
                <div className="text-sm text-gray-400">{user?.email ?? 'admin@example.com'}</div>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Full name</label>
              <input type="text" defaultValue={user?.full_name} className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-100" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Email address</label>
              <input type="email" defaultValue={user?.email} className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-100" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">New password</label>
              <input type="password" placeholder="Leave blank to keep current" className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-100" />
            </div>
            <button onClick={() => toast.success('Profile updated')} className="bg-brand text-white text-sm font-semibold px-5 py-2 rounded-xl hover:bg-brand-dark transition-colors">Save profile</button>
          </div>
        )}
      </div>
    </div>
  )
}
