import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ExtractLinksResponse } from "@shared/schema";
import { Link as LinkIcon, Search, Download, Copy, Send } from "lucide-react";

export function LinkExtractor() {
  const [url, setUrl] = useState("");
  const [extractedLinks, setExtractedLinks] = useState<string[]>([]);
  const { toast } = useToast();

  const extractLinksMutation = useMutation({
    mutationFn: async (url: string): Promise<ExtractLinksResponse> => {
      const response = await apiRequest("POST", "/api/extract-links", { url });
      return response.json();
    },
    onSuccess: (data) => {
      setExtractedLinks(data.links);
      toast({
        title: "Links extracted successfully",
        description: `Found ${data.count} links from the webpage.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error extracting links",
        description: "Failed to extract links from the provided URL. Please check the URL and try again.",
        variant: "destructive",
      });
    },
  });

  const handleExtractLinks = () => {
    if (!url.trim()) {
      toast({
        title: "URL required",
        description: "Please enter a valid URL to extract links from.",
        variant: "destructive",
      });
      return;
    }

    try {
      new URL(url);
    } catch {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL (including http:// or https://).",
        variant: "destructive",
      });
      return;
    }

    extractLinksMutation.mutate(url);
  };

  const handleCopyToClipboard = () => {
    const linkText = extractedLinks.join('\n');
    navigator.clipboard.writeText(linkText).then(() => {
      toast({
        title: "Copied to clipboard",
        description: "All extracted links have been copied to your clipboard.",
      });
    });
  };

  const handleSendToScouting = () => {
    const existingLinks = JSON.parse(localStorage.getItem("linkscouterpro-links") || "[]");
    const now = new Date().toLocaleDateString();
    
    const newLinks = extractedLinks
      .filter(link => !existingLinks.some((existing: any) => existing.url === link))
      .map(link => ({
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        url: link,
        domain: new URL(link).hostname,
        isClicked: false,
        dateAdded: now,
      }));

    if (newLinks.length > 0) {
      localStorage.setItem("linkscouterpro-links", JSON.stringify([...newLinks, ...existingLinks]));
      toast({
        title: "Links sent to scouting list",
        description: `Added ${newLinks.length} new links to your scouting list.`,
      });
    } else {
      toast({
        title: "No new links",
        description: "All extracted links are already in your scouting list.",
      });
    }
  };

  const downloadAsFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Input Section */}
      <div className="glass-morphism dark:glass-morphism-dark rounded-xl p-6">
        <h2 className="text-lg font-poppins font-semibold text-white mb-4 flex items-center">
          <LinkIcon className="w-5 h-5 mr-2 text-brand-gold" />
          🔗 Link Extractor
        </h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">Paste Website URL:</label>
            <Input
              type="text"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="bg-white bg-opacity-10 border-white border-opacity-20 text-white placeholder-gray-400"
            />
          </div>
          
          <Button
            onClick={handleExtractLinks}
            disabled={extractLinksMutation.isPending}
            className="w-full bg-brand-gold text-brand-teal hover:bg-brand-gold/90 font-poppins font-medium"
          >
            <Search className="w-4 h-4 mr-2" />
            {extractLinksMutation.isPending ? "EXTRACTING..." : "🔍 EXTRACT LINKS"}
          </Button>
        </div>
      </div>

      {/* Results Section */}
      <div className="glass-morphism dark:glass-morphism-dark rounded-xl p-6">
        <h3 className="text-lg font-poppins font-semibold text-white mb-4">🔗 Extraction Results</h3>
        
        <div className="space-y-4">
          {extractedLinks.length > 0 ? (
            <>
              <div className="bg-white bg-opacity-5 rounded-lg p-4">
                <p className="text-green-400 font-medium mb-3">✅ Found {extractedLinks.length} links:</p>
                <div className="max-h-40 overflow-y-auto space-y-1 text-sm">
                  {extractedLinks.slice(0, 8).map((link, index) => (
                    <div key={index} className="text-gray-300">- {link}</div>
                  ))}
                  {extractedLinks.length > 8 && (
                    <div className="text-gray-300">+ {extractedLinks.length - 8} more links...</div>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={() => downloadAsFile(extractedLinks.join('\n'), 'extracted-links.txt', 'text/plain')}
                  className="bg-blue-600 text-white hover:bg-blue-700 font-poppins font-medium text-xs"
                >
                  📄 TXT
                </Button>
                <Button
                  onClick={() => downloadAsFile(extractedLinks.map(link => `"${link}"`).join('\n'), 'extracted-links.csv', 'text/csv')}
                  className="bg-green-600 text-white hover:bg-green-700 font-poppins font-medium text-xs"
                >
                  📊 CSV
                </Button>
                <Button
                  onClick={() => downloadAsFile(extractedLinks.join('\t'), 'extracted-links.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')}
                  className="bg-emerald-600 text-white hover:bg-emerald-700 font-poppins font-medium text-xs"
                >
                  📈 XLSX
                </Button>
                <Button
                  onClick={() => {
                    const htmlContent = `
                      <!DOCTYPE html>
                      <html><head><title>Extracted Links</title></head>
                      <body><h1>Extracted Links</h1>
                      <ul>${extractedLinks.map(link => `<li><a href="${link}">${link}</a></li>`).join('')}</ul>
                      </body></html>
                    `;
                    downloadAsFile(htmlContent, 'extracted-links.html', 'text/html');
                  }}
                  className="bg-red-600 text-white hover:bg-red-700 font-poppins font-medium text-xs"
                >
                  📋 PDF
                </Button>
              </div>
              
              <div className="grid grid-cols-1 gap-2">
                <Button
                  onClick={handleCopyToClipboard}
                  className="bg-purple-600 text-white hover:bg-purple-700 font-poppins font-medium text-sm"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  📋 COPY TO CLIPBOARD
                </Button>
                <Button
                  onClick={handleSendToScouting}
                  className="bg-brand-gold text-brand-teal hover:bg-brand-gold/90 font-poppins font-medium text-sm"
                >
                  <Send className="w-4 h-4 mr-2" />
                  ➕ SEND TO SCOUTING LIST
                </Button>
              </div>
            </>
          ) : (
            <div className="bg-white bg-opacity-5 rounded-lg p-4 text-center">
              <p className="text-gray-400">Enter a URL above and click "Extract Links" to find all links on that webpage.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
