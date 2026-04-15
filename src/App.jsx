import React, { useState, useMemo, useRef } from 'react';
import Papa from 'papaparse';
import { 
  LineChart, Line, Area, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, DollarSign, ShoppingCart, Activity, 
  Download, Filter, Calendar, Zap, Award, Upload
} from 'lucide-react';
import { retailData, getMetrics } from './data';

const COLORS = ['#00E5FF', '#64B5F6', '#8C9EFF', '#B388FF', '#1DE9B6', '#F48FB1'];
const PROFIT_COLORS = { positive: '#00E5FF', negative: '#FF5252' };

export default function App() {
  const [dataState, setDataState] = useState(retailData);
  const [filterRegion, setFilterRegion] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const fileInputRef = useRef(null);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.name.endsWith('.csv')) {
      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
           // Helper to find a key regardless of casing or exact spacing
           const getKey = (row, ...options) => {
             const keys = Object.keys(row);
             for (const opt of options) {
               const found = keys.find(k => k.trim().toLowerCase() === opt.toLowerCase());
               if (found) return row[found];
             }
             for (const opt of options) {
               const found = keys.find(k => k.toLowerCase().includes(opt.toLowerCase()));
               if (found) return row[found];
             }
             return null;
           };

           const cleanNumber = (val) => {
             if (typeof val === 'number') return val;
             if (typeof val === 'string') {
               // handle parentheses for negative numbers like (12.3)
               let isNegative = val.includes('(') && val.includes(')');
               const parsed = parseFloat(val.replace(/[^0-9.-]+/g,""));
               let result = isNaN(parsed) ? 0 : parsed;
               return isNegative ? -result : result;
             }
             return 0;
           };

           const normalizeDate = (dateStr) => {
             if (!dateStr) return '2023-01-01';
             if (typeof dateStr === 'number') {
                 // Excel serial date 
                 return new Date(Math.round((dateStr - 25569) * 86400 * 1000)).toISOString().split('T')[0];
             }
             const str = String(dateStr).trim();
             const parts = str.split(/[-/]/);
             if (parts.length === 3) {
                 let m = parseInt(parts[0], 10);
                 let d = parseInt(parts[1], 10);
                 let y = parseInt(parts[2], 10);
                 if (y < 100) y += 2000;
                 if (m > 12) {
                     const temp = m; m = d; d = temp; // Swap to DD/MM/YYYY
                 }
                 const formatted = `${y}-${m.toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`;
                 const testDate = new Date(formatted);
                 if (!isNaN(testDate.getTime())) return formatted;
             }
             
             const d2 = new Date(str);
             if (!isNaN(d2.getTime())) {
               const offset = d2.getTimezoneOffset() * 60000;
               return new Date(d2.getTime() - offset).toISOString().split('T')[0];
             }
             return '2023-01-01';
           };

           const formattedData = results.data.map((row, index) => ({
               id: row.id || index,
               date: normalizeDate(getKey(row, 'Order Date', 'Order_Date', 'date', 'Date')),
               category: getKey(row, 'Category', 'category', 'Department', 'Type') || 'Other',
               region: getKey(row, 'Region', 'region', 'Location', 'Market') || 'Other',
               sales: cleanNumber(getKey(row, 'Sales', 'sales', 'Revenue', 'Total')),
               profit: cleanNumber(getKey(row, 'Profit', 'profit', 'Margin', 'Earnings', 'Return')),
               customer: getKey(row, 'Customer Name', 'customer', 'Customer', 'Client') || 'Unknown'
           }));
           setDataState(formattedData);
        }
      });
    } else if (file.name.endsWith('.json')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target.result);
          if (Array.isArray(parsed)) setDataState(parsed);
        } catch (err) {
          console.error("Invalid JSON file");
        }
      };
      reader.readAsText(file);
    }
  };

  // Filter logic
  const filteredData = useMemo(() => {
    return dataState.filter(item => {
      let match = true;
      if (filterRegion !== 'All' && item.region !== filterRegion) match = false;
      if (filterCategory !== 'All' && item.category !== filterCategory) match = false;
      if (dateRange.start && item.date < dateRange.start) match = false;
      if (dateRange.end && item.date > dateRange.end) match = false;
      return match;
    });
  }, [filterRegion, filterCategory, dateRange, dataState]);

  const metrics = useMemo(() => getMetrics(filteredData), [filteredData]);

  // Transform data for charts
  const salesOverTime = useMemo(() => {
    const grouped = {};
    filteredData.forEach(d => {
      const month = d.date.substring(0, 7); // YYYY-MM
      grouped[month] = (grouped[month] || 0) + d.sales;
    });
    return Object.keys(grouped).sort().map(k => ({ date: k, sales: grouped[k] }));
  }, [filteredData]);

  const salesByCategory = useMemo(() => {
    const grouped = {};
    filteredData.forEach(d => {
      grouped[d.category] = (grouped[d.category] || 0) + d.sales;
    });
    return Object.keys(grouped).map(k => ({ name: k, sales: grouped[k] }));
  }, [filteredData]);

  const salesByRegion = useMemo(() => {
    const grouped = {};
    filteredData.forEach(d => {
      grouped[d.region] = (grouped[d.region] || 0) + d.sales;
    });
    return Object.keys(grouped).map(k => ({ name: k, value: grouped[k] }));
  }, [filteredData]);

  const topCustomers = useMemo(() => {
    const grouped = {};
    filteredData.forEach(d => {
      grouped[d.customer] = (grouped[d.customer] || 0) + d.sales;
    });
    return Object.keys(grouped)
      .map(k => ({ name: k, sales: grouped[k] }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 10);
  }, [filteredData]);

  const profitByCategory = useMemo(() => {
    const grouped = {};
    filteredData.forEach(d => {
      grouped[d.category] = (grouped[d.category] || 0) + d.profit;
    });
    return Object.keys(grouped).map(k => ({ 
      name: k, 
      profit: grouped[k],
      fill: grouped[k] >= 0 ? PROFIT_COLORS.positive : PROFIT_COLORS.negative
    }));
  }, [filteredData]);

  // Unique options for filters
  const regions = ['All', ...new Set(dataState.map(d => d.region))];
  const categories = ['All', ...new Set(dataState.map(d => d.category))];

  const handleDownload = () => {
    const csv = Papa.unparse(filteredData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'retail_data_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-darkBg text-gray-100 p-4 md:p-8 font-sans">
      
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-accentCyan to-accentLight">
            Retail Data Dashboard
          </h1>
          <p className="text-gray-400 mt-2">Interactive visualization of retail sales data, performance metrics and business insights.</p>
          <div className="mt-2 text-sm text-accentCyan">
            {dataState.length === 25 ? '⚠️ Currently viewing: Default Mock Dataset (2023)' : `✅ Currently viewing: Uploaded Dataset (${dataState.length} rows detected)`}
            {" | Date span: " + (dataState.length > 0 ? [...dataState].sort((a,b) => a.date.localeCompare(b.date))[0].date : 'N/A') + " to " + (dataState.length > 0 ? [...dataState].sort((a,b) => b.date.localeCompare(a.date))[0].date : 'N/A')}
          </div>
        </div>
        <div className="flex gap-4">
          <input 
            type="file" 
            accept=".csv, .json" 
            ref={fileInputRef}
            className="hidden" 
            onChange={handleFileUpload} 
          />
          <button 
            onClick={() => fileInputRef.current.click()}
            className="glass-panel glow-hover px-4 py-3 flex items-center gap-2 text-accentCyan border border-accentCyan/30 hover:border-accentCyan transition-all"
          >
            <Upload size={20} />
            <span className="hidden sm:inline">Upload Data</span>
          </button>
          
          <button 
            onClick={handleDownload}
            className="glass-panel glow-hover px-4 py-3 flex items-center gap-2 text-accentLight border border-accentLight/30 hover:text-white transition-all">
            <Download size={20} />
            <span className="hidden sm:inline">Download</span>
          </button>
        </div>
      </header>

      {/* Filters Section */}
      <section className="glass-panel p-6 mb-8 flex flex-col md:flex-row gap-6 items-center">
        <div className="flex items-center gap-3">
          <Filter className="text-accentCyan" size={24} />
          <h3 className="font-semibold text-lg">Filters</h3>
        </div>
        
        <div className="flex flex-wrap gap-4 flex-1">
          <div className="flex flex-col">
            <label className="text-xs text-gray-400 mb-1 ml-1">Category</label>
            <select 
              value={filterCategory} 
              onChange={e => setFilterCategory(e.target.value)}
              className="bg-[#0A192F] border border-gray-700 text-white text-sm rounded-lg focus:ring-accentCyan focus:border-accentCyan block w-full p-2.5 outline-none"
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          
          <div className="flex flex-col">
            <label className="text-xs text-gray-400 mb-1 ml-1">Region</label>
            <select 
              value={filterRegion} 
              onChange={e => setFilterRegion(e.target.value)}
              className="bg-[#0A192F] border border-gray-700 text-white text-sm rounded-lg focus:ring-accentCyan focus:border-accentCyan block w-full p-2.5 outline-none"
            >
              {regions.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-xs text-gray-400 mb-1 ml-1">Start Date</label>
            <input 
              type="date" 
              value={dateRange.start}
              onChange={e => setDateRange({...dateRange, start: e.target.value})}
              className="bg-[#0A192F] border border-gray-700 text-white text-sm rounded-lg focus:ring-accentCyan focus:border-accentCyan block w-full p-2.5 outline-none"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-xs text-gray-400 mb-1 ml-1">End Date</label>
            <input 
              type="date" 
              value={dateRange.end}
              onChange={e => setDateRange({...dateRange, end: e.target.value})}
              className="bg-[#0A192F] border border-gray-700 text-white text-sm rounded-lg focus:ring-accentCyan focus:border-accentCyan block w-full p-2.5 outline-none"
            />
          </div>
        </div>
      </section>

      {/* KPIs Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="glass-panel p-6 glow-hover flex items-center justify-between group">
          <div>
            <p className="text-gray-400 text-sm mb-1">Total Sales</p>
            <h3 className="text-3xl font-bold">${metrics.totalSales.toLocaleString()}</h3>
          </div>
          <div className="h-12 w-12 rounded-full bg-blue-900/50 flex items-center justify-center text-accentLight transition-transform group-hover:scale-110">
            <DollarSign size={24} />
          </div>
        </div>
        
        <div className="glass-panel p-6 glow-hover flex items-center justify-between group">
          <div>
            <p className="text-gray-400 text-sm mb-1">Total Profit</p>
            <h3 className={`text-3xl font-bold ${metrics.totalProfit >= 0 ? 'text-accentCyan' : 'text-red-400'}`}>
              ${metrics.totalProfit.toLocaleString()}
            </h3>
          </div>
          <div className="h-12 w-12 rounded-full bg-cyan-900/50 flex items-center justify-center text-accentCyan transition-transform group-hover:scale-110">
            <TrendingUp size={24} />
          </div>
        </div>
        
        <div className="glass-panel p-6 glow-hover flex items-center justify-between group">
          <div>
            <p className="text-gray-400 text-sm mb-1">Total Orders</p>
            <h3 className="text-3xl font-bold">{metrics.totalOrders}</h3>
          </div>
          <div className="h-12 w-12 rounded-full bg-purple-900/50 flex items-center justify-center text-purple-400 transition-transform group-hover:scale-110">
            <ShoppingCart size={24} />
          </div>
        </div>
        
        <div className="glass-panel p-6 glow-hover flex items-center justify-between group">
          <div>
            <p className="text-gray-400 text-sm mb-1">Avg Sales / Order</p>
            <h3 className="text-3xl font-bold">${metrics.avgSales.toFixed(2)}</h3>
          </div>
          <div className="h-12 w-12 rounded-full bg-indigo-900/50 flex items-center justify-center text-indigo-400 transition-transform group-hover:scale-110">
            <Activity size={24} />
          </div>
        </div>
      </section>

      {/* Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Line Chart */}
        <div className="glass-panel p-6 glow-hover">
          <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Calendar size={20} className="text-accentLight" /> Sales Over Time
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesOverTime} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#00E5FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="date" stroke="#9ca3af" tick={{fill: '#9ca3af'}} />
                <YAxis stroke="#9ca3af" tick={{fill: '#9ca3af'}} tickFormatter={(v) => `$${v}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(10, 25, 47, 0.9)', borderColor: '#64B5F6', borderRadius: '8px' }}
                  itemStyle={{ color: '#00E5FF' }}
                />
                <Area type="monotone" dataKey="sales" fill="url(#colorSales)" stroke="none" />
                <Line type="monotone" dataKey="sales" stroke="#00E5FF" strokeWidth={3} dot={{r: 4, fill: '#0A192F', stroke: '#00E5FF', strokeWidth: 2}} activeDot={{r: 6, fill: '#00E5FF'}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart - Category */}
        <div className="glass-panel p-6 glow-hover">
          <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Zap size={20} className="text-accentLight" /> Sales by Category
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesByCategory} margin={{ top: 5, right: 20, left: 0, bottom: 5 }} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" horizontal={false} />
                <XAxis type="number" stroke="#9ca3af" tickFormatter={(v) => `$${v}`} />
                <YAxis dataKey="name" type="category" stroke="#9ca3af" tick={{fill: '#9ca3af'}} width={100} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(10, 25, 47, 0.9)', borderColor: '#64B5F6', borderRadius: '8px' }}
                  itemStyle={{ color: '#00E5FF' }}
                  cursor={{fill: 'rgba(100, 181, 246, 0.1)'}}
                />
                <Bar dataKey="sales" fill="#64B5F6" radius={[0, 4, 4, 0]}>
                  {salesByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart - Region */}
        <div className="glass-panel p-6 glow-hover">
          <h3 className="text-xl font-semibold mb-6">Sales by Region</h3>
          <div className="h-72 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={salesByRegion}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                  stroke="none"
                >
                  {salesByRegion.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(10, 25, 47, 0.9)', borderColor: '#64B5F6', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Horizontal Bar - Top Customers */}
        <div className="glass-panel p-6 glow-hover">
          <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Award size={20} className="text-accentLight" /> Top Customers
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topCustomers} margin={{ top: 5, right: 20, left: 30, bottom: 5 }} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" horizontal={false} />
                <XAxis type="number" stroke="#9ca3af" tickFormatter={(v) => `$${v}`} />
                <YAxis dataKey="name" type="category" stroke="#9ca3af" width={100} tick={{fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(10, 25, 47, 0.9)', borderColor: '#64B5F6', borderRadius: '8px' }}
                  cursor={{fill: 'rgba(100, 181, 246, 0.1)'}}
                />
                <Bar dataKey="sales" fill="#B388FF" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Profit Analysis - Full Width */}
        <div className="glass-panel p-6 glow-hover lg:col-span-2">
          <h3 className="text-xl font-semibold mb-6">Profit Analysis by Category</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={profitByCategory} margin={{ top: 5, right: 20, left: 0, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="name" stroke="#9ca3af" tick={{fill: '#9ca3af'}} />
                <YAxis stroke="#9ca3af" tickFormatter={(v) => `$${v}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(10, 25, 47, 0.9)', borderColor: '#64B5F6', borderRadius: '8px' }}
                  cursor={{fill: 'rgba(100, 181, 246, 0.1)'}}
                />
                <Bar dataKey="profit" radius={[4, 4, 0, 0]}>
                  {profitByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Insights Section */}
      <section className="glass-panel p-6 mb-8 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/20 to-purple-900/20 opacity-50 transition-opacity group-hover:opacity-100"></div>
        <h3 className="text-2xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">Key Business Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
          <div className="flex items-start gap-3 bg-[#0A192F]/60 p-4 rounded-lg border border-gray-800 transition-all hover:border-accentCyan/50">
            <div className="mt-1 h-2 w-2 rounded-full bg-accentCyan"></div>
            <p className="text-gray-300"><span className="text-white font-medium">Technology Dominates Revenue:</span> The Technology category generates the highest revenue consistently across quarters.</p>
          </div>
          <div className="flex items-start gap-3 bg-[#0A192F]/60 p-4 rounded-lg border border-gray-800 transition-all hover:border-accentLight/50">
            <div className="mt-1 h-2 w-2 rounded-full bg-accentLight"></div>
            <p className="text-gray-300"><span className="text-white font-medium">Profit Margins Vary Heavily:</span> While Furniture drives sales, it has the lowest profit margins, even operating at a loss in some regions.</p>
          </div>
          <div className="flex items-start gap-3 bg-[#0A192F]/60 p-4 rounded-lg border border-gray-800 transition-all hover:border-purple-400/50">
            <div className="mt-1 h-2 w-2 rounded-full bg-purple-400"></div>
            <p className="text-gray-300"><span className="text-white font-medium">Eastern Region Leads:</span> The Eastern and Western regions comprise over 60% of total sales volume.</p>
          </div>
          <div className="flex items-start gap-3 bg-[#0A192F]/60 p-4 rounded-lg border border-gray-800 transition-all hover:border-green-400/50">
            <div className="mt-1 h-2 w-2 rounded-full bg-green-400"></div>
            <p className="text-gray-300"><span className="text-white font-medium">Q4 Peaks:</span> Sales historically peak during the Q4 festive seasons, with significant surges in late November.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-6 text-gray-500 text-sm border-t border-gray-800">
        <p>Retail Sales Data Visualization Dashboard &copy; 2026. Designed for Internship Submission.</p>
      </footer>
    </div>
  );
}
