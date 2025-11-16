import * as XLSX from 'xlsx';

export interface ParsedData {
  headers: string[];
  rows: Record<string, any>[];
  rawData: any[][];
}

export const parseExcelFile = async (file: File): Promise<ParsedData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        
        // Get the first sheet
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        if (jsonData.length === 0) {
          reject(new Error('Empty spreadsheet'));
          return;
        }

        // First row as headers
        const headers = (jsonData[0] as any[]).map(h => String(h || '').trim());
        
        // Convert remaining rows to objects
        const rows = jsonData.slice(1).map((row: any) => {
          const rowObj: Record<string, any> = {};
          headers.forEach((header, index) => {
            rowObj[header] = row[index] !== undefined ? row[index] : '';
          });
          return rowObj;
        });

        resolve({
          headers,
          rows: rows.filter(row => Object.values(row).some(v => v !== '')),
          rawData: jsonData as any[][]
        });
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsBinaryString(file);
  });
};

export const detectColumnTypes = (headers: string[], rows: Record<string, any>[]) => {
  const columnTypes: Record<string, 'date' | 'number' | 'text' | 'category'> = {};
  
  headers.forEach(header => {
    const values = rows.map(row => row[header]).filter(v => v !== '');
    
    if (values.length === 0) {
      columnTypes[header] = 'text';
      return;
    }

    // Check if date
    if (header.toLowerCase().includes('date') || 
        header.toLowerCase().includes('time') ||
        values.some(v => !isNaN(Date.parse(String(v))))) {
      columnTypes[header] = 'date';
      return;
    }

    // Check if number
    const numericValues = values.filter(v => !isNaN(Number(v)));
    if (numericValues.length > values.length * 0.8) {
      columnTypes[header] = 'number';
      return;
    }

    // Check if category (limited unique values)
    const uniqueValues = new Set(values);
    if (uniqueValues.size <= Math.max(10, values.length * 0.3)) {
      columnTypes[header] = 'category';
      return;
    }

    columnTypes[header] = 'text';
  });

  return columnTypes;
};

export const generateBasicCharts = (headers: string[], rows: Record<string, any>[]) => {
  const columnTypes = detectColumnTypes(headers, rows);
  const charts = [];

  const dateColumns = headers.filter(h => columnTypes[h] === 'date');
  const numberColumns = headers.filter(h => columnTypes[h] === 'number');
  const categoryColumns = headers.filter(h => columnTypes[h] === 'category');

  // Timeline chart if date + number columns exist
  if (dateColumns.length > 0 && numberColumns.length > 0) {
    charts.push({
      type: 'line',
      title: `${numberColumns[0]} over Time`,
      xAxis: dateColumns[0],
      yAxis: numberColumns[0],
      description: 'Trend analysis over time'
    });
  }

  // Distribution chart for categories
  if (categoryColumns.length > 0 && numberColumns.length > 0) {
    charts.push({
      type: 'bar',
      title: `${numberColumns[0]} by ${categoryColumns[0]}`,
      xAxis: categoryColumns[0],
      yAxis: numberColumns[0],
      description: 'Distribution across categories'
    });
  }

  // Pie chart for category distribution
  if (categoryColumns.length > 0) {
    charts.push({
      type: 'pie',
      title: `${categoryColumns[0]} Distribution`,
      xAxis: categoryColumns[0],
      yAxis: 'count',
      description: 'Breakdown by category'
    });
  }

  return charts;
};
