import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download, Sparkles, TrendingUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ParsedData, generateBasicCharts } from '@/utils/excelParser';
import { ChartRenderer } from './ChartRenderer';
import { supabase } from '@/integrations/supabase/client';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface DashboardViewProps {
  data: ParsedData;
}

export const DashboardView = ({ data }: DashboardViewProps) => {
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [charts, setCharts] = useState<any[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    // Generate basic charts immediately
    const basicCharts = generateBasicCharts(data.headers, data.rows);
    setCharts(basicCharts);
  }, [data]);

  const analyzeWithAI = async () => {
    setAnalyzing(true);
    try {
      const { data: analysisData, error } = await supabase.functions.invoke('analyze-data', {
        body: {
          data: data.rows.slice(0, 100), // Send first 100 rows
          columns: data.headers
        }
      });

      if (error) {
        throw error;
      }

      setAiAnalysis(analysisData);
      if (analysisData.recommendedCharts) {
        setCharts(analysisData.recommendedCharts);
      }

      toast({
        title: "AI Analysis Complete",
        description: `Identified as: ${analysisData.dataType}`,
      });
    } catch (error: any) {
      console.error('AI analysis error:', error);
      toast({
        title: "Analysis Error",
        description: error.message || "Failed to analyze data with AI",
        variant: "destructive",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const exportToPDF = async () => {
    toast({
      title: "Generating PDF",
      description: "Please wait...",
    });

    try {
      const dashboardElement = document.getElementById('dashboard-content');
      if (!dashboardElement) return;

      const canvas = await html2canvas(dashboardElement, {
        scale: 2,
        logging: false,
        useCORS: true,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('dashboard-export.pdf');

      toast({
        title: "PDF Exported",
        description: "Your dashboard has been saved as PDF",
      });
    } catch (error) {
      console.error('PDF export error:', error);
      toast({
        title: "Export Failed",
        description: "Failed to generate PDF",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">
            {data.rows.length} rows · {data.headers.length} columns
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={analyzeWithAI} disabled={analyzing} variant="outline">
            <Sparkles className="mr-2 h-4 w-4" />
            {analyzing ? 'Analyzing...' : 'AI Analysis'}
          </Button>
          <Button onClick={exportToPDF}>
            <Download className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
        </div>
      </div>

      <Tabs defaultValue="charts" className="w-full">
        <TabsList>
          <TabsTrigger value="charts">Charts</TabsTrigger>
          <TabsTrigger value="data">Data Table</TabsTrigger>
          {aiAnalysis && <TabsTrigger value="insights">AI Insights</TabsTrigger>}
        </TabsList>

        <TabsContent value="charts" id="dashboard-content">
          {aiAnalysis?.kpis && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {aiAnalysis.kpis.map((kpi: any, idx: number) => (
                <Card key={idx}>
                  <CardHeader className="pb-2">
                    <CardDescription>{kpi.label}</CardDescription>
                    <CardTitle className="text-3xl">{kpi.value}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">{kpi.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {charts.map((chart, idx) => (
              <ChartRenderer
                key={idx}
                chart={chart}
                data={data.rows}
              />
            ))}
          </div>

          {charts.length === 0 && (
            <Card className="p-12 text-center">
              <TrendingUp className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No Charts Yet</h3>
              <p className="text-muted-foreground mb-4">
                Click "AI Analysis" to generate intelligent visualizations
              </p>
              <Button onClick={analyzeWithAI} disabled={analyzing}>
                <Sparkles className="mr-2 h-4 w-4" />
                Analyze Data
              </Button>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="data">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-auto max-h-[600px]">
                <table className="w-full">
                  <thead className="bg-muted sticky top-0">
                    <tr>
                      {data.headers.map((header, idx) => (
                        <th key={idx} className="px-4 py-3 text-left text-sm font-semibold">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.rows.slice(0, 100).map((row, idx) => (
                      <tr key={idx} className="border-b border-border">
                        {data.headers.map((header, cellIdx) => (
                          <td key={cellIdx} className="px-4 py-3 text-sm">
                            {String(row[header] || '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {aiAnalysis && (
          <TabsContent value="insights">
            <Card>
              <CardHeader>
                <CardTitle>AI Insights</CardTitle>
                <CardDescription>Data Type: {aiAnalysis.dataType}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  <p className="text-foreground">{aiAnalysis.insights}</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};
