import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { useMemo } from 'react';
import { format, startOfMonth } from 'date-fns';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  LineChart, Line, CartesianGrid, PieChart, Pie, Cell 
} from 'recharts';
import { Activity, Users, Globe, Paperclip } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

const COLORS = ['#00e5ff', '#00b4d8', '#0096c7', '#0077b6', '#023e8a'];

export function AnalyticsDashboard() {
  const emails = useLiveQuery(() => db.emails.toArray(), []) || [];
  const attachmentsCount = useLiveQuery(() => db.attachments.count(), []) || 0;

  const stats = useMemo(() => {
    const actors = new Map<string, number>();
    const domains = new Map<string, number>();
    const timeSeries = new Map<string, number>();

    emails.forEach(e => {
      // Senders
      const sender = e.from?.address;
      if (sender) {
        actors.set(sender, (actors.get(sender) || 0) + 1);
        
        // Domains
        const parts = sender.split('@');
        if (parts.length === 2) {
          const domain = parts[1].toLowerCase();
          domains.set(domain, (domains.get(domain) || 0) + 1);
        }
      }

      // Time series (by month)
      if (e.date) {
        const month = format(startOfMonth(e.date), 'MMM yyyy');
        timeSeries.set(month, (timeSeries.get(month) || 0) + 1);
      }
    });

    const topSenders = Array.from(actors.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

    const topDomains = Array.from(domains.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    // Sort time series chronologically
    const timeData = Array.from(timeSeries.entries())
      .map(([month, count]) => ({ month, count, dateObj: new Date(month) }))
      .sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime())
      .map(({ month, count }) => ({ month, count }));

    return {
      actorsCount: actors.size,
      domainsCount: domains.size,
      topSenders,
      topDomains,
      timeData
    };
  }, [emails]);

  if (emails.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground font-mono">
        Loading analytics...
      </div>
    );
  }

  return (
    <div className="flex-1 bg-background font-mono overflow-hidden flex flex-col relative z-0">
      {/* Background ambient glow */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none -z-10"></div>
      
      <ScrollArea className="flex-1 custom-scrollbar">
        <div className="p-8 max-w-7xl mx-auto flex flex-col gap-8">
          
          <div className="flex items-center gap-4 border-b border-border/40 pb-6">
            <Activity className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-2xl font-bold tracking-widest text-foreground font-sans">ANALYTICS DASHBOARD</h1>
              <p className="text-muted-foreground text-xs uppercase tracking-wider mt-1">Forensic Dataset Insights</p>
            </div>
          </div>

          {/* Overview Cards */}
          <div className="grid grid-cols-4 gap-4">
            <StatCard icon={<Activity />} label="TOTAL_RECORDS" value={emails.length} />
            <StatCard icon={<Users />} label="UNIQUE_ACTORS" value={stats.actorsCount} />
            <StatCard icon={<Globe />} label="UNIQUE_DOMAINS" value={stats.domainsCount} />
            <StatCard icon={<Paperclip />} label="TOTAL_PAYLOADS" value={attachmentsCount} />
          </div>

          <div className="grid grid-cols-2 gap-6">
            {/* Time Series Chart */}
            <div className="col-span-2 bg-[#121212] border border-border/40 rounded-xl p-6 shadow-sm">
              <h3 className="text-xs font-bold text-muted-foreground tracking-widest uppercase mb-6">Activity Timeline (By Month)</h3>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.timeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                    <XAxis 
                      dataKey="month" 
                      stroke="#666" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false} 
                      dy={10}
                    />
                    <YAxis 
                      stroke="#666" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false} 
                      dx={-10}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', fontSize: '11px' }}
                      itemStyle={{ color: '#00e5ff', fontWeight: 'bold' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="count" 
                      stroke="#00e5ff" 
                      strokeWidth={2} 
                      dot={{ r: 3, fill: '#00e5ff', strokeWidth: 0 }} 
                      activeDot={{ r: 5, fill: '#fff' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Senders */}
            <div className="bg-[#121212] border border-border/40 rounded-xl p-6 shadow-sm">
              <h3 className="text-xs font-bold text-muted-foreground tracking-widest uppercase mb-6">Top Senders (Actors)</h3>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.topSenders} layout="vertical" margin={{ left: 80 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222" horizontal={true} vertical={false} />
                    <XAxis type="number" stroke="#666" fontSize={10} hide />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      stroke="#aaa" 
                      fontSize={9} 
                      tickLine={false} 
                      axisLine={false}
                      width={120}
                      tickFormatter={(val) => val.length > 20 ? val.substring(0, 20) + '...' : val}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', fontSize: '11px' }}
                      cursor={{ fill: '#222' }}
                    />
                    <Bar dataKey="count" fill="#00e5ff" radius={[0, 4, 4, 0]}>
                      {stats.topSenders.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Domains */}
            <div className="bg-[#121212] border border-border/40 rounded-xl p-6 shadow-sm flex flex-col">
              <h3 className="text-xs font-bold text-muted-foreground tracking-widest uppercase mb-6">Top Domains</h3>
              <div className="h-[250px] w-full flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.topDomains}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="count"
                      stroke="none"
                    >
                      {stats.topDomains.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', fontSize: '11px' }}
                      itemStyle={{ color: '#fff' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-3 justify-center mt-4">
                {stats.topDomains.map((domain, i) => (
                  <div key={domain.name} className="flex items-center gap-1.5 text-[9px] text-muted-foreground">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                    {domain.name} ({domain.count})
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: number }) {
  return (
    <div className="bg-[#0a0a0a] border border-border/40 p-5 rounded-xl shadow-sm flex flex-col gap-3 relative overflow-hidden group">
      <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity duration-500 scale-150">
        {icon}
      </div>
      <div className="text-muted-foreground/60 [&>svg]:w-5 [&>svg]:h-5">
        {icon}
      </div>
      <div>
        <div className="text-[10px] font-bold tracking-widest text-muted-foreground mb-1">{label}</div>
        <div className="text-3xl font-sans font-bold text-foreground/90 tracking-tight">{value.toLocaleString()}</div>
      </div>
    </div>
  );
}
