'use client';

import { useState, useEffect } from 'react';
import { getAnalysisData } from '@/actions/analyze';
import { PCAData } from '@/utils/dataProcessor';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, ScatterChart, Scatter, ZAxis } from 'recharts';
import { Moon, Sun, Settings, BarChart2, Users, LayoutDashboard, SlidersHorizontal, CheckSquare, RefreshCw } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export default function Dashboard() {
  const [data, setData] = useState<PCAData | null>(null);
  const [numFactors, setNumFactors] = useState(3);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  
  // Scatter Plot Axes
  const [scatterX, setScatterX] = useState<number>(0);
  const [scatterY, setScatterY] = useState<number>(1);
  
  // Tabs
  const [activeTab, setActiveTab] = useState<'overview' | 'demographics' | 'validation' | 'varimax'>('overview');
  
  // Filters
  const [selectedGender, setSelectedGender] = useState<string>('All');
  const [selectedIncome, setSelectedIncome] = useState<string>('All');

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const isDark = document.documentElement.classList.contains('dark');
      setTheme(isDark ? 'dark' : 'light');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  useEffect(() => {
    setLoading(true);
    getAnalysisData(numFactors, selectedGender, selectedIncome)
      .then(res => {
        setData(res);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [numFactors, selectedGender, selectedIncome]);

  // Ensure scatter axes are valid when numFactors changes
  useEffect(() => {
    if (scatterX >= numFactors) setScatterX(0);
    if (scatterY >= numFactors) setScatterY(Math.min(1, numFactors - 1));
  }, [numFactors, scatterX, scatterY]);

  if (!data && loading) {
    return <div className="flex h-screen items-center justify-center"><div className="animate-pulse flex flex-col items-center"><div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div><p className="mt-4 text-muted-foreground font-medium">Processando dados...</p></div></div>;
  }

  if (!data) return <div className="p-8 text-red-500">Erro ao carregar dados.</div>;

  // The respondents from server are already filtered
  const filteredRespondents = data.respondents;

  // Get unique demographic options directly from server
  const genders = ['All', ...(data.allGenders || [])];
  const incomes = ['All', ...(data.allIncomes || [])];

  // Prepare data for Loadings Chart
  const loadingsChartData = data.variables.map((v, i) => {
    const obj: any = { name: `Q${i + 6}` };
    (data.loadings[i] || []).forEach((l, factorIdx) => {
      obj[`Fator ${factorIdx + 1}`] = parseFloat(l.toFixed(3));
    });
    return obj;
  });

  // Prepare data for Varimax Loadings Chart
  const varimaxChartData = data.variables.map((v, i) => {
    const obj: any = { name: `Q${i + 6}` };
    (data.rotatedLoadings[i] || []).forEach((l, factorIdx) => {
      obj[`Fator ${factorIdx + 1}`] = parseFloat(l.toFixed(3));
    });
    return obj;
  });

  // Prepare data for Scatter
  const scatterData = filteredRespondents.map(r => ({
    id: r.id,
    x: r.factors?.[scatterX] || 0,
    y: r.factors?.[scatterY] || 0,
    gender: r.gender,
    income: r.income
  }));

  // Prepare data for Demographics Tab
  const countBy = (key: keyof typeof data.respondents[0]) => {
    const counts: Record<string, number> = {};
    data.respondents.forEach(r => {
      const val = String(r[key]);
      counts[val] = (counts[val] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  };
  const genderData = countBy('gender');
  const ageData = countBy('age');
  const incomeData = countBy('income');
  const eduData = countBy('education');

  return (
    <div className="flex h-screen bg-background overflow-hidden selection:bg-primary/20">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex flex-col transition-colors duration-300 z-10 shadow-sm">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <LayoutDashboard className="w-5 h-5 text-primary" />
            EFA Analytics
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('overview')}
            className={cn("flex items-center gap-3 px-3 py-2 rounded-md font-medium transition-colors w-full", activeTab === 'overview' ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted")}
          >
            <BarChart2 className="w-4 h-4" />
            Visão Geral
          </button>
          <button 
            onClick={() => setActiveTab('demographics')}
            className={cn("flex items-center gap-3 px-3 py-2 rounded-md font-medium transition-colors w-full", activeTab === 'demographics' ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted")}
          >
            <Users className="w-4 h-4" />
            Demografia
          </button>
          <button 
            onClick={() => setActiveTab('validation')}
            className={cn("flex items-center gap-3 px-3 py-2 rounded-md font-medium transition-colors w-full", activeTab === 'validation' ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted")}
          >
            <CheckSquare className="w-4 h-4" />
            Validação (KMO)
          </button>
          <button 
            onClick={() => setActiveTab('varimax')}
            className={cn("flex items-center gap-3 px-3 py-2 rounded-md font-medium transition-colors w-full", activeTab === 'varimax' ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted")}
          >
            <RefreshCw className="w-4 h-4" />
            Rotação Varimax
          </button>
        </nav>
        <div className="p-4 border-t border-border flex flex-col gap-4">
          <button 
            onClick={toggleTheme}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            {theme === 'light' ? 'Modo Escuro' : 'Modo Claro'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8 relative">
        <div className="max-w-6xl mx-auto space-y-8">
          
          <header className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-light tracking-tight text-foreground">Análise Fatorial SHEIN</h2>
              <p className="text-muted-foreground mt-2 font-medium">Extração baseada em {data.respondents.length} respostas.</p>
            </div>
            
            <div className="flex items-center gap-4 bg-card p-2 rounded-xl shadow-sm border border-border">
              <div className="flex items-center gap-3 px-3 border-r border-border">
                <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
                <label className="text-sm font-medium text-muted-foreground">Fatores:</label>
                <select 
                  value={numFactors} 
                  onChange={e => setNumFactors(Number(e.target.value))}
                  className="bg-transparent text-sm font-semibold text-foreground outline-none cursor-pointer"
                >
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                  <option value={4}>4</option>
                  <option value={5}>5</option>
                </select>
              </div>
              <div className="flex items-center gap-3 px-3">
                <label className="text-sm font-medium text-muted-foreground">Gênero:</label>
                <select 
                  value={selectedGender} 
                  onChange={e => setSelectedGender(e.target.value)}
                  className="bg-transparent text-sm font-semibold text-foreground outline-none max-w-[100px] truncate cursor-pointer"
                >
                  {genders.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
            </div>
          </header>

          {activeTab === 'overview' ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="col-span-1 p-6 flex flex-col justify-center">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Variância Explicada</h3>
                  <div className="text-4xl font-light text-foreground">
                    {(data.explainedVariance.reduce((a, b) => a + b, 0) * 100).toFixed(1)}%
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">Variância acumulada pelos {numFactors} fatores extraídos.</p>
                </Card>

                <Card className="col-span-1 md:col-span-2 p-6 h-80 flex flex-col">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Cargas Fatoriais (Loadings)</h3>
                  <div className="flex-1 w-full min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={loadingsChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                        <RechartsTooltip 
                          cursor={{fill: 'var(--muted)'}}
                          contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px', color: 'var(--foreground)', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                        />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                        {Array.from({length: numFactors}).map((_, i) => (
                          <Bar key={i} dataKey={`Fator ${i + 1}`} fill={i === 0 ? 'var(--primary)' : i === 1 ? '#94a3b8' : '#cbd5e1'} radius={[2, 2, 0, 0]} />
                        ))}
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <Card className="col-span-1 p-6 h-96 flex flex-col">
                  <div className="flex flex-col gap-2 mb-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Dispersão de Scores</h3>
                      <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-md">{filteredRespondents.length} Filtrados</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-medium">
                      <label className="flex items-center gap-2">Eixo X: 
                        <select value={scatterX} onChange={e => setScatterX(Number(e.target.value))} className="bg-transparent border border-border rounded outline-none p-1 text-foreground">
                          {Array.from({length: numFactors}).map((_, i) => <option key={i} value={i}>Fator {i + 1}</option>)}
                        </select>
                      </label>
                      <label className="flex items-center gap-2">Eixo Y: 
                        <select value={scatterY} onChange={e => setScatterY(Number(e.target.value))} className="bg-transparent border border-border rounded outline-none p-1 text-foreground">
                          {Array.from({length: numFactors}).map((_, i) => <option key={i} value={i}>Fator {i + 1}</option>)}
                        </select>
                      </label>
                    </div>
                  </div>
                  
                  <div className="flex-1 w-full min-h-0">
                    {numFactors >= 2 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: -20 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                          <XAxis type="number" dataKey="x" name={`Fator ${scatterX + 1}`} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                          <YAxis type="number" dataKey="y" name={`Fator ${scatterY + 1}`} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                          <ZAxis type="number" range={[50, 50]} />
                          <RechartsTooltip cursor={{strokeDasharray: '3 3'}} contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px', color: 'var(--foreground)' }} />
                          <Scatter name="Respondentes" data={scatterData} fill="var(--primary)" fillOpacity={0.6} />
                        </ScatterChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground text-sm">Selecione pelo menos 2 fatores.</div>
                    )}
                  </div>
                </Card>

                <Card className="col-span-1 p-6 flex flex-col">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Matriz de Cargas Fatoriais</h3>
                  <div className="flex-1 overflow-auto rounded-lg border border-border min-h-0">
                    <table className="w-full text-sm text-left text-foreground">
                      <thead className="text-xs uppercase bg-muted/50 text-muted-foreground sticky top-0">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Variável</th>
                          {Array.from({length: numFactors}).map((_, i) => (
                            <th key={i} className="px-4 py-3 font-semibold">Fator {i + 1}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {data.variables.map((v, i) => (
                          <tr key={i} className="border-b border-border hover:bg-muted/30 transition-colors">
                            <td className="px-4 py-3 font-medium truncate max-w-[200px]" title={v}>{`Q${i + 6}`}</td>
                            {(data.loadings[i] || []).map((l, fIdx) => (
                              <td key={fIdx} className={cn("px-4 py-3", Math.abs(l) > 0.5 ? "text-primary font-semibold" : "text-muted-foreground")}>
                                {l.toFixed(3)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </div>
            </>
          ) : activeTab === 'demographics' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6 h-80 flex flex-col">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Distribuição por Gênero</h3>
                <div className="flex-1 w-full min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={genderData} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                      <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                      <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} width={80} />
                      <RechartsTooltip cursor={{fill: 'var(--muted)'}} contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px', color: 'var(--foreground)' }} />
                      <Bar dataKey="count" fill="var(--primary)" radius={[0, 4, 4, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
              
              <Card className="p-6 h-80 flex flex-col">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Distribuição por Renda</h3>
                <div className="flex-1 w-full min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={incomeData} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                      <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                      <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} width={120} />
                      <RechartsTooltip cursor={{fill: 'var(--muted)'}} contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px', color: 'var(--foreground)' }} />
                      <Bar dataKey="count" fill="#94a3b8" radius={[0, 4, 4, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="p-6 h-80 flex flex-col">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Faixa Etária</h3>
                <div className="flex-1 w-full min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ageData} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                      <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                      <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} width={100} />
                      <RechartsTooltip cursor={{fill: 'var(--muted)'}} contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px', color: 'var(--foreground)' }} />
                      <Bar dataKey="count" fill="var(--primary)" radius={[0, 4, 4, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
              
              <Card className="p-6 h-80 flex flex-col">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Escolaridade</h3>
                <div className="flex-1 w-full min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={eduData} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                      <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                      <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} width={140} />
                      <RechartsTooltip cursor={{fill: 'var(--muted)'}} contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px', color: 'var(--foreground)' }} />
                      <Bar dataKey="count" fill="#94a3b8" radius={[0, 4, 4, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          ) : activeTab === 'validation' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-8 flex flex-col justify-center items-center text-center gap-4">
                <CheckSquare className={cn("w-12 h-12", data.kmo > 0.6 ? "text-green-500" : "text-red-500")} />
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Índice KMO (Kaiser-Meyer-Olkin)</h3>
                  <div className="text-5xl font-light text-foreground mb-2">
                    {data.kmo.toFixed(3)}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {data.kmo > 0.8 ? "Excelente: Os dados são altamente adequados para a Análise Fatorial." : 
                     data.kmo > 0.6 ? "Aceitável: Os dados são adequados para a Análise Fatorial." : 
                     "Inadequado: A base não possui correlações fortes suficientes."}
                  </p>
                </div>
              </Card>

              <Card className="p-8 flex flex-col justify-center items-center text-center gap-4">
                <BarChart2 className={cn("w-12 h-12", data.bartlett.pValue < 0.05 ? "text-green-500" : "text-red-500")} />
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Teste de Esfericidade de Bartlett</h3>
                  <div className="text-4xl font-light text-foreground mb-4">
                    p {data.bartlett.pValue < 0.001 ? "< 0.001" : `= ${data.bartlett.pValue.toFixed(3)}`}
                  </div>
                  <div className="flex gap-4 justify-center text-sm text-muted-foreground mb-4">
                    <span>Qui-Quadrado: {data.bartlett.chiSq.toFixed(1)}</span>
                    <span>GL: {data.bartlett.df}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {data.bartlett.pValue < 0.05 ? "Significativo: Rejeita a hipótese nula de matriz identidade." : "Não Significativo: As variáveis não estão correlacionadas na população."}
                  </p>
                </div>
              </Card>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              <Card className="col-span-1 p-6 h-96 flex flex-col">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Cargas Fatoriais Rotacionadas (Varimax)</h3>
                <div className="flex-1 w-full min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={varimaxChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                      <RechartsTooltip 
                        cursor={{fill: 'var(--muted)'}}
                        contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px', color: 'var(--foreground)' }} 
                      />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                      {Array.from({length: numFactors}).map((_, i) => (
                        <Bar key={i} dataKey={`Fator ${i + 1}`} fill={i === 0 ? 'var(--primary)' : i === 1 ? '#94a3b8' : '#cbd5e1'} radius={[2, 2, 0, 0]} />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
              
              <Card className="col-span-1 p-6 flex flex-col">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Matriz de Cargas Rotacionadas</h3>
                <div className="flex-1 overflow-auto rounded-lg border border-border min-h-0">
                  <table className="w-full text-sm text-left text-foreground">
                    <thead className="text-xs uppercase bg-muted/50 text-muted-foreground sticky top-0 z-10">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Variável</th>
                        {Array.from({length: numFactors}).map((_, i) => (
                          <th key={i} className="px-4 py-3 font-semibold">Fator ${i + 1}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.variables.map((v, i) => (
                        <tr key={i} className="border-b border-border hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3 font-medium truncate max-w-[200px]" title={v}>{`Q${i + 6}`}</td>
                          {(data.rotatedLoadings[i] || []).map((l, fIdx) => (
                            <td key={fIdx} className={cn("px-4 py-3", Math.abs(l) > 0.5 ? "text-primary font-semibold" : "text-muted-foreground")}>
                              {l.toFixed(3)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("bg-card text-card-foreground rounded-2xl border border-border shadow-sm", className)}>
      {children}
    </div>
  );
}
