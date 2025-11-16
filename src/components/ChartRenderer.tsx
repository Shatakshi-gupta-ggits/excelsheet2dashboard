import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';

interface ChartRendererProps {
  chart: {
    type: 'bar' | 'line' | 'pie' | 'area';
    title: string;
    xAxis: string;
    yAxis: string;
    description?: string;
  };
  data: Record<string, any>[];
}

const COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
];

export const ChartRenderer = ({ chart, data }: ChartRendererProps) => {
  // Prepare data based on chart type
  const prepareData = () => {
    if (chart.yAxis === 'count') {
      // Count occurrences for pie/bar charts
      const counts: Record<string, number> = {};
      data.forEach(row => {
        const key = String(row[chart.xAxis] || 'Unknown');
        counts[key] = (counts[key] || 0) + 1;
      });
      
      return Object.entries(counts).map(([name, value]) => ({
        name,
        value,
        [chart.xAxis]: name,
        [chart.yAxis]: value,
      }));
    }

    // For numeric data, aggregate by xAxis
    const aggregated: Record<string, { sum: number; count: number }> = {};
    
    data.forEach(row => {
      const key = String(row[chart.xAxis] || 'Unknown');
      const value = Number(row[chart.yAxis]) || 0;
      
      if (!aggregated[key]) {
        aggregated[key] = { sum: 0, count: 0 };
      }
      aggregated[key].sum += value;
      aggregated[key].count += 1;
    });

    return Object.entries(aggregated)
      .map(([name, { sum, count }]) => ({
        name,
        [chart.xAxis]: name,
        [chart.yAxis]: sum / count, // Average
        value: sum / count,
      }))
      .sort((a, b) => {
        // Try to sort by date/number if possible
        const aVal = new Date(a.name).getTime();
        const bVal = new Date(b.name).getTime();
        if (!isNaN(aVal) && !isNaN(bVal)) {
          return aVal - bVal;
        }
        return 0;
      })
      .slice(0, 20); // Limit to 20 data points
  };

  const chartData = prepareData();

  const renderChart = () => {
    switch (chart.type) {
      case 'bar':
        return (
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="name" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px'
              }} 
            />
            <Legend />
            <Bar dataKey={chart.yAxis} fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
          </BarChart>
        );

      case 'line':
        return (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="name" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px'
              }} 
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey={chart.yAxis} 
              stroke="hsl(var(--chart-1))" 
              strokeWidth={2}
              dot={{ fill: 'hsl(var(--chart-1))' }}
            />
          </LineChart>
        );

      case 'area':
        return (
          <AreaChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="name" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px'
              }} 
            />
            <Legend />
            <Area 
              type="monotone" 
              dataKey={chart.yAxis} 
              stroke="hsl(var(--chart-1))" 
              fill="hsl(var(--chart-1))"
              fillOpacity={0.6}
            />
          </AreaChart>
        );

      case 'pie':
        return (
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={(entry) => entry.name}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px'
              }} 
            />
            <Legend />
          </PieChart>
        );

      default:
        return null;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{chart.title}</CardTitle>
        {chart.description && (
          <CardDescription>{chart.description}</CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          {renderChart()}
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
