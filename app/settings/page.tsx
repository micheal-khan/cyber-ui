import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Bell, Lock, Database, Shield, User, Eye } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 bg-background p-6 overflow-auto">
          <div className="space-y-6 max-w-2xl">
            <h1 className="text-3xl font-bold text-foreground">Settings</h1>

            {/* Account Settings */}
            <Card className="bg-card border-border p-6">
              <div className="flex items-center gap-3 mb-6">
                <User className="h-6 w-6 text-[color:var(--cyber-blue)]" />
                <h2 className="text-xl font-semibold text-foreground">Account Settings</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Full Name</label>
                  <Input placeholder="John Doe" className="bg-secondary border-border text-foreground" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Email Address</label>
                  <Input placeholder="john@example.com" type="email" className="bg-secondary border-border text-foreground" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Organization</label>
                  <Input placeholder="CyberSecure Corp" className="bg-secondary border-border text-foreground" />
                </div>
                <Button className="bg-[color:var(--cyber-blue)] text-white hover:bg-[color:var(--cyber-blue)]/90">Save Changes</Button>
              </div>
            </Card>

            {/* Security Settings */}
            <Card className="bg-card border-border p-6">
              <div className="flex items-center gap-3 mb-6">
                <Lock className="h-6 w-6 text-[color:var(--cyber-blue)]" />
                <h2 className="text-xl font-semibold text-foreground">Security Settings</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-foreground">Change Password</label>
                  </div>
                  <Button variant="outline" className="border-border text-muted-foreground hover:text-foreground">
                    Update Password
                  </Button>
                </div>
                <div className="border-t border-border pt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-foreground">Two-Factor Authentication</h3>
                      <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
                    </div>
                    <Badge className="bg-green-500/20 text-green-400">Enabled</Badge>
                  </div>
                </div>
                <div className="border-t border-border pt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-foreground">API Keys</h3>
                      <p className="text-sm text-muted-foreground">Manage your API access credentials</p>
                    </div>
                    <Button variant="outline" className="border-border text-muted-foreground hover:text-foreground">
                      Manage
                    </Button>
                  </div>
                </div>
              </div>
            </Card>

            {/* Notification Settings */}
            <Card className="bg-card border-border p-6">
              <div className="flex items-center gap-3 mb-6">
                <Bell className="h-6 w-6 text-[color:var(--cyber-blue)]" />
                <h2 className="text-xl font-semibold text-foreground">Notifications</h2>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div>
                    <h3 className="font-medium text-foreground">Critical Alerts</h3>
                    <p className="text-sm text-muted-foreground">Get notified for critical security issues</p>
                  </div>
                  <input type="checkbox" defaultChecked className="h-5 w-5 rounded border-border" />
                </div>
                <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div>
                    <h3 className="font-medium text-foreground">Scan Completion</h3>
                    <p className="text-sm text-muted-foreground">Notify when scans finish</p>
                  </div>
                  <input type="checkbox" defaultChecked className="h-5 w-5 rounded border-border" />
                </div>
                <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div>
                    <h3 className="font-medium text-foreground">Daily Summary</h3>
                    <p className="text-sm text-muted-foreground">Receive daily security summary email</p>
                  </div>
                  <input type="checkbox" className="h-5 w-5 rounded border-border" />
                </div>
              </div>
            </Card>

            {/* Data & Privacy */}
            <Card className="bg-card border-border p-6">
              <div className="flex items-center gap-3 mb-6">
                <Database className="h-6 w-6 text-[color:var(--cyber-blue)]" />
                <h2 className="text-xl font-semibold text-foreground">Data & Privacy</h2>
              </div>
              <div className="space-y-4">
                <div className="border-b border-border pb-4">
                  <h3 className="font-medium text-foreground mb-2">Data Retention</h3>
                  <select className="w-full bg-secondary border border-border rounded-lg text-foreground p-2">
                    <option>30 days</option>
                    <option>90 days</option>
                    <option>1 year</option>
                    <option>Indefinite</option>
                  </select>
                </div>
                <div className="border-b border-border pb-4">
                  <h3 className="font-medium text-foreground mb-2">Data Anonymization</h3>
                  <p className="text-sm text-muted-foreground mb-3">Automatically remove sensitive information from reports</p>
                  <input type="checkbox" className="h-4 w-4 rounded border-border mr-2" />
                  <label className="text-sm text-foreground">Enable anonymization</label>
                </div>
                <div>
                  <h3 className="font-medium text-foreground mb-2">Export Data</h3>
                  <p className="text-sm text-muted-foreground mb-3">Download all your data</p>
                  <Button variant="outline" className="border-border text-muted-foreground hover:text-foreground">
                    Export My Data
                  </Button>
                </div>
              </div>
            </Card>

            {/* Compliance & Standards */}
            <Card className="bg-card border-border p-6">
              <div className="flex items-center gap-3 mb-6">
                <Shield className="h-6 w-6 text-[color:var(--cyber-blue)]" />
                <h2 className="text-xl font-semibold text-foreground">Compliance & Standards</h2>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <span className="font-medium text-foreground">OWASP Top 10</span>
                  <Badge className="bg-blue-500/20 text-blue-400">Enabled</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <span className="font-medium text-foreground">CIS Controls</span>
                  <Badge className="bg-blue-500/20 text-blue-400">Enabled</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <span className="font-medium text-foreground">NIST Cybersecurity Framework</span>
                  <Badge className="bg-blue-500/20 text-blue-400">Enabled</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <span className="font-medium text-foreground">PCI DSS</span>
                  <Badge className="bg-blue-500/20 text-blue-400">Enabled</Badge>
                </div>
              </div>
            </Card>

            {/* Danger Zone */}
            <Card className="bg-card border-red-500/30 border p-6">
              <h2 className="text-xl font-semibold text-red-400 mb-4">Danger Zone</h2>
              <div className="space-y-3">
                <Button variant="destructive" className="w-full">
                  Reset All Settings
                </Button>
                <Button variant="destructive" className="w-full">
                  Delete Account
                </Button>
              </div>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
