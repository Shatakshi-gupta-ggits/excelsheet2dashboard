import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { DashboardView } from '@/components/DashboardView';
import { ParsedData } from '@/utils/excelParser';
import { BarChart3, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Index = () => {
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);

  const handleDataParsed = (data: ParsedData) => {
    setParsedData(data);
  };

  const handleReset = () => {
    setParsedData(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary p-2">
                <BarChart3 className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Excel Dashboard Converter</h1>
                <p className="text-sm text-muted-foreground">
                  Transform spreadsheets into visual insights
                </p>
              </div>
            </div>
            {parsedData && (
              <Button onClick={handleReset} variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                New Upload
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {!parsedData ? (
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold mb-3">
                Upload Your Data
              </h2>
              <p className="text-muted-foreground text-lg">
                Our AI will analyze your spreadsheet and create beautiful visualizations automatically
              </p>
            </div>
            <FileUpload onDataParsed={handleDataParsed} />
            
            <div className="mt-12 grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="rounded-full bg-primary/10 w-12 h-12 flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold text-primary">1</span>
                </div>
                <h3 className="font-semibold mb-2">Upload File</h3>
                <p className="text-sm text-muted-foreground">
                  Drop your Excel or CSV file
                </p>
              </div>
              <div className="text-center">
                <div className="rounded-full bg-primary/10 w-12 h-12 flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold text-primary">2</span>
                </div>
                <h3 className="font-semibold mb-2">AI Analysis</h3>
                <p className="text-sm text-muted-foreground">
                  Automatic data type detection
                </p>
              </div>
              <div className="text-center">
                <div className="rounded-full bg-primary/10 w-12 h-12 flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold text-primary">3</span>
                </div>
                <h3 className="font-semibold mb-2">Export</h3>
                <p className="text-sm text-muted-foreground">
                  Download as professional PDF
                </p>
              </div>
            </div>
          </div>
        ) : (
          <DashboardView data={parsedData} />
        )}
      </main>

      <footer className="py-4 text-center text-sm text-muted-foreground">
        made with heart by shatakshi gupta
      </footer>
    </div>
  );
};

export default Index;
