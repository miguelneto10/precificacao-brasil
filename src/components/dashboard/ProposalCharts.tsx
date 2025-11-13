import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { formatCurrency } from '@/lib/utils';

interface Proposal {
  id: string;
  status: string;
  totalValue: number;
  createdAt: string;
}

interface ProposalChartsProps {
  proposals: Proposal[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

const statusLabels: Record<string, string> = {
  draft: 'Rascunho',
  pending_review: 'Pendente',
  in_review: 'Em Revisão',
  approved: 'Aprovada',
  rejected: 'Rejeitada',
  won: 'Ganha',
  lost: 'Perdida',
};

const ProposalCharts = ({ proposals }: ProposalChartsProps) => {
  // Dados para gráfico de status
  const statusData = Object.entries(
    proposals.reduce((acc, p) => {
      acc[p.status] = (acc[p.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([status, count]) => ({
    name: statusLabels[status] || status,
    quantidade: count,
  }));

  // Dados para gráfico de valor por status
  const valueByStatusData = Object.entries(
    proposals.reduce((acc, p) => {
      acc[p.status] = (acc[p.status] || 0) + (p.totalValue || 0);
      return acc;
    }, {} as Record<string, number>)
  ).map(([status, value]) => ({
    name: statusLabels[status] || status,
    value: value,
  }));

  // Dados para gráfico de evolução temporal (últimos 6 meses)
  const getMonthKey = (date: Date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  };

  const monthlyData = proposals.reduce((acc, p) => {
    const date = new Date(p.createdAt);
    const monthKey = getMonthKey(date);
    
    if (!acc[monthKey]) {
      acc[monthKey] = { quantidade: 0, valor: 0 };
    }
    
    acc[monthKey].quantidade += 1;
    acc[monthKey].valor += p.totalValue || 0;
    
    return acc;
  }, {} as Record<string, { quantidade: number; valor: number }>);

  const timelineData = Object.entries(monthlyData)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([date, data]) => ({
      date: new Date(date + '-01').toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }),
      quantidade: data.quantidade,
      valor: data.valor,
    }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Análise de Propostas</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="status" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="status">Distribuição</TabsTrigger>
            <TabsTrigger value="value">Valores</TabsTrigger>
            <TabsTrigger value="timeline">Evolução</TabsTrigger>
          </TabsList>

          <TabsContent value="status" className="mt-6">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis 
                  dataKey="name" 
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--foreground))' }}
                />
                <YAxis tick={{ fill: 'hsl(var(--foreground))' }} />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                  }}
                />
                <Legend />
                <Bar dataKey="quantidade" fill="hsl(var(--primary))" name="Quantidade" />
              </BarChart>
            </ResponsiveContainer>
          </TabsContent>

          <TabsContent value="value" className="mt-6">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={valueByStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${formatCurrency(entry.value)}`}
                  outerRadius={100}
                  fill="hsl(var(--primary))"
                  dataKey="value"
                >
                  {valueByStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </TabsContent>

          <TabsContent value="timeline" className="mt-6">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fill: 'hsl(var(--foreground))' }}
                />
                <YAxis 
                  yAxisId="left"
                  tick={{ fill: 'hsl(var(--foreground))' }}
                />
                <YAxis 
                  yAxisId="right" 
                  orientation="right"
                  tick={{ fill: 'hsl(var(--foreground))' }}
                />
                <Tooltip 
                  formatter={(value: number, name: string) => 
                    name === 'valor' ? formatCurrency(value) : value
                  }
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                  }}
                />
                <Legend />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="valor" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                  name="Valor Total"
                />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="quantidade" 
                  stroke="hsl(var(--chart-2))" 
                  strokeWidth={2}
                  name="Quantidade"
                />
              </LineChart>
            </ResponsiveContainer>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default ProposalCharts;
