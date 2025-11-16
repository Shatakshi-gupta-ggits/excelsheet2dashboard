import { useState } from 'react';
import { Upload, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { parseExcelFile, ParsedData } from '@/utils/excelParser';

interface FileUploadProps {
  onDataParsed: (data: ParsedData) => void;
}

export const FileUpload = ({ onDataParsed }: FileUploadProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const handleFile = async (file: File) => {
    if (!file.name.match(/\.(xlsx|xls|csv)$/i)) {
      toast({
        title: "Invalid file type",
        description: "Please upload an Excel (.xlsx, .xls) or CSV file",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    try {
      const parsed = await parseExcelFile(file);
      onDataParsed(parsed);
      toast({
        title: "File uploaded successfully",
        description: `Parsed ${parsed.rows.length} rows with ${parsed.headers.length} columns`,
      });
    } catch (error) {
      console.error('Error parsing file:', error);
      toast({
        title: "Error parsing file",
        description: error instanceof Error ? error.message : "Failed to parse the file",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <Card
      className={`border-2 border-dashed transition-all ${
        isDragging ? 'border-primary bg-primary/5' : 'border-border'
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <div className="rounded-full bg-primary/10 p-4 mb-4">
          {uploading ? (
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          ) : (
            <FileSpreadsheet className="h-8 w-8 text-primary" />
          )}
        </div>
        
        <h3 className="text-xl font-semibold mb-2">Upload Your Excel File</h3>
        <p className="text-muted-foreground mb-6 max-w-sm">
          Drag and drop your Excel or CSV file here, or click to browse
        </p>

        <input
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileInput}
          className="hidden"
          id="file-upload"
          disabled={uploading}
        />
        <label htmlFor="file-upload">
          <Button disabled={uploading} asChild>
            <span>
              <Upload className="mr-2 h-4 w-4" />
              {uploading ? 'Processing...' : 'Choose File'}
            </span>
          </Button>
        </label>

        <p className="text-xs text-muted-foreground mt-4">
          Supported formats: .xlsx, .xls, .csv
        </p>
      </div>
    </Card>
  );
};
