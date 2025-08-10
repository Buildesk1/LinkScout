import { Link } from "@shared/schema";

export async function exportToTXT(links: Link[]): Promise<void> {
  const content = links.map(link => link.url).join('\n');
  downloadFile(content, 'links.txt', 'text/plain');
}

export async function exportToCSV(links: Link[]): Promise<void> {
  const headers = ['URL', 'Domain', 'Title', 'Niche', 'Clicked', 'Note', 'Date Added'];
  const csvContent = [
    headers.join(','),
    ...links.map(link => [
      `"${link.url}"`,
      `"${link.domain}"`,
      `"${link.title || ''}"`,
      `"${link.niche || ''}"`,
      link.isClicked ? 'Yes' : 'No',
      `"${link.note || ''}"`,
      `"${link.dateAdded}"`
    ].join(','))
  ].join('\n');
  
  downloadFile(csvContent, 'links.csv', 'text/csv');
}

export async function exportToXLSX(links: Link[]): Promise<void> {
  // For XLSX export, we'll use a simple CSV format with .xlsx extension
  // In a real implementation, you'd use a library like SheetJS
  const headers = ['URL', 'Domain', 'Title', 'Niche', 'Clicked', 'Note', 'Date Added'];
  const csvContent = [
    headers.join('\t'),
    ...links.map(link => [
      link.url,
      link.domain,
      link.title || '',
      link.niche || '',
      link.isClicked ? 'Yes' : 'No',
      link.note || '',
      link.dateAdded
    ].join('\t'))
  ].join('\n');
  
  downloadFile(csvContent, 'links.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}

export async function exportToPDF(links: Link[], stats: any): Promise<void> {
  // For PDF export, we'll create a simple HTML that can be printed to PDF
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>LinkScouter Pro Export</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { border-bottom: 2px solid #e8c93f; padding-bottom: 10px; margin-bottom: 20px; }
        .stats { background: #f5f5f5; padding: 15px; margin: 20px 0; border-radius: 5px; }
        .link-item { border-bottom: 1px solid #ddd; padding: 10px 0; }
        .clicked { color: green; }
        .unclicked { color: red; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>LinkScouter Pro Export</h1>
        <p>Generated on ${new Date().toLocaleDateString()}</p>
      </div>
      
      <div class="stats">
        <h2>Statistics</h2>
        <p><strong>Total Links:</strong> ${stats.totalLinks}</p>
        <p><strong>Clicked Links:</strong> ${stats.clickedLinks}</p>
        <p><strong>Unclicked Links:</strong> ${stats.unclickedLinks}</p>
        <p><strong>Date Added:</strong> ${stats.dateAdded}</p>
      </div>
      
      <h2>Links</h2>
      ${links.map(link => `
        <div class="link-item">
          <p><strong>URL:</strong> ${link.url}</p>
          <p><strong>Domain:</strong> ${link.domain}</p>
          <p><strong>Title:</strong> ${link.title || 'N/A'}</p>
          <p><strong>Niche:</strong> ${link.niche || 'N/A'}</p>
          <p><strong>Status:</strong> <span class="${link.isClicked ? 'clicked' : 'unclicked'}">${link.isClicked ? 'Clicked' : 'Unclicked'}</span></p>
          ${link.note ? `<p><strong>Note:</strong> ${link.note}</p>` : ''}
        </div>
      `).join('')}
    </body>
    </html>
  `;
  
  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'links-export.html';
  a.click();
  URL.revokeObjectURL(url);
}

function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
