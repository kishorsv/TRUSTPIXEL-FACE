import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, User, Shield, Bell, Key, Trash2, Save, Eye, EyeOff, Loader2, AlertCircle, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Tabs, SimpleTabs } from '@/components/ui/Tabs'
import { useAuthStore } from '@/store/auth'
import { cn, formatBytes } from '@/utils/cn'

const settingsTabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'danger', label: 'Danger Zone', icon: Trash2 },
]

export function Settings() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'profile')
  const { user, updateUser, signOut } = useAuthStore()
  const [isSaving, setIsSaving] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const tabs = settingsTabs.filter(t => t.id !== 'danger' || user?.role === 'admin')

  return (
    <div className="space-y-6 animate-in max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-display-md font-display text-white">Settings</h1>
            <p className="text-body-md text-deep-300">Manage your account and preferences</p>
          </div>
        </div>
      </motion.div>

      <SimpleTabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={(tab) => {
          setActiveTab(tab)
          setSearchParams({ tab })
        }}
        variant="pills"
      >
        <div className="space-y-6">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card variant="strong">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-electric-500/20 flex items-center justify-center">
                    <User className="w-5 h-5 text-electric-400" />
                  </div>
                  <div>
                    <h2 className="text-heading-lg text-white">Profile Information</h2>
                    <p className="text-body-sm text-deep-400">Manage your personal information</p>
                  </div>
                </div>

                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleSaveProfile() }}>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input
                      label="Full Name"
                      value={user?.full_name || ''}
                      onChange={(e) => handleProfileChange('full_name', e.target.value)}
                      placeholder="John Doe"
                    />
                    <Input
                      label="Email Address"
                      value={user?.email || ''}
                      onChange={(e) => handleProfileChange('email', e.target.value)}
                      type="email"
                      disabled
                    />
                  </div>
                  <Input
                    label="Current Password (required to save changes)"
                    type={showCurrentPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    rightIcon={
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="text-deep-500 hover:text-white"
                      >
                        {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    }
                  />
                  <div className="flex gap-3 pt-2">
                    <Button type="submit" loading={isSaving} leftIcon={<Save className="w-4 h-4" />}>
                      Save Changes
                    </Button>
                    <Button type="button" variant="ghost" onClick={resetProfile}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </Card>
            </motion.div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card variant="strong">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-electric-500/20 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-electric-400" />
                  </div>
                  <div>
                    <h2 className="text-heading-lg text-white">Security</h2>
                    <p className="text-body-sm text-deep-400">Manage your password and security settings</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="pt-6 border-t border-glass-border">
                    <h3 className="text-heading-md text-white mb-4">Change Password</h3>
                    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleChangePassword() }}>
                      <Input
                        label="Current Password"
                        type={showCurrentPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        rightIcon={
                          <button
                            type="button"
                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                            className="text-deep-500 hover:text-white"
                          >
                            {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        }
                      />
                      <Input
                        label="New Password"
                        type={showNewPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        rightIcon={
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="text-deep-500 hover:text-white"
                          >
                            {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        }
                      />
                      <Input
                        label="Confirm New Password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        rightIcon={
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="text-deep-500 hover:text-white"
                          >
                            {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        }
                      />
                      <div className="flex gap-3">
                        <Button type="submit" leftIcon={<Key className="w-4 h-4" />}>
                          Update Password
                        </Button>
                      </div>
                    </form>
                  </div>

                  <div className="pt-6 border-t border-glass-border">
                    <h3 className="text-heading-md text-white mb-4">Two-Factor Authentication</h3>
                    <Card variant="glass">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-white">Two-Factor Authentication</p>
                          <p className="text-body-sm text-deep-400">Add an extra layer of security to your account</p>
                        </div>
                        <Button variant="outline" leftIcon={<Key className="w-4 h-4" />}>
                          Enable 2FA
                        </Button>
                      </div>
                    </Card>
                  </div>

                  <div className="pt-6 border-t border-glass-border">
                    <h3 className="text-heading-md text-white mb-4">Active Sessions</h3>
                    <Card variant="glass">
                      <div className="space-y-3">
                        <SessionItem
                          current={true}
                          device="Chrome on Windows"
                          location="New York, US"
                          lastActive="Current session"
                        />
                        <SessionItem
                          device="Safari on iPhone"
                          location="San Francisco, US"
                          lastActive="2 hours ago"
                        />
                      </div>
                    </Card>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card variant="strong">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-electric-500/20 flex items-center justify-center">
                    <Bell className="w-5 h-5 text-electric-400" />
                  </div>
                  <div>
                    <h2 className="text-heading-lg text-white">Notifications</h2>
                    <p className="text-body-sm text-deep-400">Configure how you receive updates</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <NotificationToggle
                    title="Investigation Updates"
                    description="Get notified when investigations complete or fail"
                    defaultChecked
                  />
                  <NotificationToggle
                    title="Report Ready"
                    description="Get notified when reports are ready for download"
                    defaultChecked
                  />
                  <NotificationToggle
                    title="Security Alerts"
                    description="Get notified about suspicious login activity"
                    defaultChecked
                  />
                  <NotificationToggle
                    title="Weekly Digest"
                    description="Receive a weekly summary of your investigations"
                    defaultChecked={false}
                  />
                </div>
              </Card>
            </motion.div>
          )}

          {/* Danger Zone Tab */}
          {activeTab === 'danger' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card variant="strong" className="border-coral-500/30">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-coral-500/20 flex items-center justify-center">
                    <Trash2 className="w-5 h-5 text-coral-400" />
                  </div>
                  <div>
                    <h2 className="text-heading-lg text-white">Danger Zone</h2>
                    <p className="text-body-sm text-deep-400">Irreversible actions - proceed with caution</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="pt-6 border-t border-glass-border">
                    <h3 className="text-heading-md text-white mb-4">Delete Account</h3>
                    <Card variant="glass" className="border-coral-500/30 bg-coral-500/5">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                          <h4 className="font-medium text-coral-300 mb-1">Delete your account</h4>
                          <p className="text-body-sm text-deep-400">
                            This will permanently delete your account, all investigations, media, evidence, and reports. This action cannot be undone.
                          </p>
                        </div>
                        <Button variant="danger" onClick={() => confirmDeleteAccount()}>
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete Account
                        </Button>
                      </div>
                    </Card>
                  </div>

                  <div className="pt-6 border-t border-glass-border">
                    <h3 className="text-heading-md text-white mb-4">Export Data</h3>
                    <Card variant="glass">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                          <h4 className="font-medium text-white mb-1">Download your data</h4>
                          <p className="text-body-sm text-deep-400">
                            Get a copy of all your investigations, media metadata, and reports in JSON format.
                          </p>
                        </div>
                        <Button variant="outline" leftIcon={<Download className="w-4 h-4" />}>
                          Request Export
                        </Button>
                      </div>
                    </Card>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </SimpleTabs>
    </div>
  )
}

function SessionItem({ current, device, location, lastActive }: { current: boolean; device: string; location: string; lastActive: string }) {
  return (
    <div className="flex items-center justify-between p-4 glass-panel-light rounded-xl">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-electric-500/20 flex items-center justify-center">
          <svg className="w-5 h-5 text-electric-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
        </div>
        <div>
          <p className="font-medium text-white">{device}</p>
          <p className="text-body-sm text-deep-400">{location}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-body-sm text-deep-400">{lastActive}</span>
        {current && <Badge variant="primary" size="sm">Current</Badge>}
      </div>
    </div>
  )
}

function NotificationToggle({ title, description, defaultChecked }: { title: string; description: string; defaultChecked: boolean }) {
  const [checked, setChecked] = useState(defaultChecked)
  return (
    <div className="flex items-center justify-between p-4 glass-panel-light rounded-xl">
      <div>
        <p className="font-medium text-white">{title}</p>
        <p className="text-body-sm text-deep-400">{description}</p>
      </div>
      <button
        onClick={() => setChecked(!checked)}
        className={`relative w-12 h-7 rounded-full transition-colors ${checked ? 'bg-electric-600' : 'bg-deep-700'}`}
        aria-label={title}
      >
        <span className={`absolute top-1 transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'} w-5 h-5 rounded-full bg-white`} />
      </button>
    </div>
  )
}

function handleSaveProfile() { console.log('Save profile') }
function handleProfileChange(field: string, value: string) { console.log(field, value) }
function resetProfile() { console.log('Reset profile') }
function handleChangePassword() { console.log('Change password') }
function confirmDeleteAccount() { if (confirm('Are you sure you want to delete your account? This cannot be undone.')) { console.log('Delete account') } }

import { useState } from 'react'
import { Key, Bell, Trash2, User, Shield, Download } from 'lucide-react'