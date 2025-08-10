import { useState, useEffect, useRef } from "react";
import { Link, LinkStats } from "@shared/schema";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { StatsDashboard } from "./stats-dashboard";
import { LinkItem } from "./link-item";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { exportToTXT, exportToCSV, exportToXLSX, exportToPDF } from "@/lib/export-utils";
import { Search, Upload, ExternalLink, Trash2, Download, FileText, X, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export function ScoutingList() {
  const [links, setLinks] = useLocalStorage<Link[]>("linkscouterpro-links", []);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<"all" | "clicked" | "unclicked">("all");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [newLinksText, setNewLinksText] = useState("");
  const [uploadedFileContent, setUploadedFileContent] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedCount, setProcessedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const stats: LinkStats = {
    totalLinks: links.length,
    clickedLinks: links.filter(link => link.isClicked).length,
    unclickedLinks: links.filter(link => !link.isClicked).length,
    dateAdded: links.length > 0 ? links[0].dateAdded : new Date().toLocaleDateString(),
    lastActivity: links.find(link => link.lastActivity)?.lastActivity,
  };

  const filteredLinks = links.filter(link => {
    const matchesSearch = searchTerm === "" || 
      link.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
      link.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      link.niche?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filter === "all" || 
      (filter === "clicked" && link.isClicked) ||
      (filter === "unclicked" && !link.isClicked);
    
    return matchesSearch && matchesFilter;
  });

  const extractValidUrls = (text: string): string[] => {
    // More flexible URL extraction - handles various formats
    const urlRegexes = [
      /https?:\/\/[^\s<>"']+/gi, // Standard http/https URLs
      /www\.[^\s<>"']+\.[a-z]{2,}/gi, // www.example.com format
      /[a-zA-Z0-9.-]+\.[a-z]{2,}(?:\/[^\s<>"']*)?/gi, // domain.com format
    ];
    
    let allMatches: string[] = [];
    
    urlRegexes.forEach(regex => {
      const matches = text.match(regex) || [];
      allMatches = [...allMatches, ...matches];
    });
    
    // Clean and validate URLs
    const cleanedUrls = allMatches
      .map(url => {
        let cleanUrl = url.trim();
        // Add protocol if missing
        if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
          cleanUrl = 'https://' + cleanUrl;
        }
        return cleanUrl;
      })
      .filter((url, index, self) => {
        // Remove duplicates
        if (self.indexOf(url) !== index) return false;
        
        // Validate URL format
        try {
          const urlObj = new URL(url);
          // Basic domain validation
          return urlObj.hostname.includes('.') && urlObj.hostname.length > 3;
        } catch {
          return false;
        }
      });
    
    return cleanedUrls;
  };

  const getDomainFromUrl = (url: string): string => {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  };

  const fetchMetadata = async (url: string) => {
    try {
      const response = await fetch(`/api/metadata?url=${encodeURIComponent(url)}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching metadata:', error);
      return { title: undefined, niche: undefined };
    }
  };

  const handleAddLinks = async () => {
    console.log('handleAddLinks called');
    console.log('newLinksText:', newLinksText);
    console.log('uploadedFileContent:', uploadedFileContent);
    console.log('uploadedFileName:', uploadedFileName);
    console.log('Current links count:', links.length);
    
    // Combine URLs from both text input and uploaded file
    const textFromInput = newLinksText.trim();
    const textFromFile = uploadedFileContent.trim();
    const combinedText = [textFromInput, textFromFile].filter(Boolean).join('\n');
    
    console.log('Combined text:', combinedText);
    
    if (!combinedText) {
      toast({
        title: "No content to process",
        description: "Please paste URLs or upload a file with links.",
        variant: "destructive",
      });
      return;
    }

    const urls = extractValidUrls(combinedText);
    console.log('Extracted URLs:', urls);
    
    if (urls.length === 0) {
      toast({
        title: "No valid URLs found",
        description: "Please provide valid URLs to add to your scouting list.",
        variant: "destructive",
      });
      return;
    }

    // Remove duplicates within the new URLs and against existing links
    const uniqueUrls = urls.filter((url, index, self) => {
      // Remove duplicates within new URLs
      if (self.indexOf(url) !== index) return false;
      // Remove URLs that already exist in the list
      return !links.some(existingLink => existingLink.url === url);
    });

    console.log('Unique URLs after filtering:', uniqueUrls);

    if (uniqueUrls.length === 0) {
      toast({
        title: "No new links to add",
        description: "All URLs are already in your scouting list.",
      });
      return;
    }

    const newLinks: Link[] = [];
    const now = new Date().toLocaleDateString();
    
    setIsProcessing(true);
    setProcessedCount(0);
    setTotalCount(uniqueUrls.length);
    
    toast({
      title: "Processing links...",
      description: `Fetching metadata for ${uniqueUrls.length} links.`,
    });

    for (let i = 0; i < uniqueUrls.length; i++) {
      const url = uniqueUrls[i];
      const metadata = await fetchMetadata(url);
      const newLink = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        url,
        domain: getDomainFromUrl(url),
        title: metadata?.title || 'Unknown Title',
        niche: metadata?.niche || 'General',
        isClicked: false,
        dateAdded: now,
      };
      console.log('Created new link:', newLink);
      newLinks.push(newLink);
      setProcessedCount(i + 1);
    }

    console.log('All new links created:', newLinks);
    console.log('Current links before update:', links);
    
    const updatedLinks = [...newLinks, ...links];
    console.log('Updated links array:', updatedLinks);
    console.log('Calling setLinks with', updatedLinks.length, 'links');
    
    setLinks(updatedLinks);
    setIsProcessing(false);
    setProcessedCount(0);
    setTotalCount(0);
    
    // Force a re-render check
    setTimeout(() => {
      console.log('After setLinks - current links count:', links.length);
    }, 100);
    
    toast({
      title: "Links added successfully",
      description: `Added ${newLinks.length} new links${uploadedFileName ? ` from ${uploadedFileName}` : ''} to your scouting list.`,
    });

    // Reset all inputs
    setNewLinksText("");
    setUploadedFileContent("");
    setUploadedFileName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsUploadOpen(false);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    
    try {
      let content = '';
      
      if (fileExtension === 'txt' || fileExtension === 'csv') {
        content = await file.text();
      } else if (fileExtension === 'xlsx') {
        // For XLSX files, we'll read as text for now
        // In a production app, you'd use a library like SheetJS
        content = await file.text();
      } else {
        toast({
          title: "Unsupported file type",
          description: "Please upload a .txt, .csv, or .xlsx file.",
          variant: "destructive",
        });
        return;
      }

      // Store file content for processing when "Add Links" is clicked
      setUploadedFileContent(content);
      setUploadedFileName(file.name);
      
      // Preview how many URLs were found
      const urls = extractValidUrls(content);
      toast({
        title: "File loaded successfully",
        description: `Found ${urls.length} URLs in ${file.name}. Click "Add Links" to process them.`,
      });

    } catch (error) {
      toast({
        title: "Error reading file",
        description: "Failed to read the uploaded file. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleToggleClick = (id: string) => {
    setLinks(links.map(link => 
      link.id === id 
        ? { ...link, isClicked: !link.isClicked, lastActivity: new Date().toLocaleTimeString() }
        : link
    ));
  };

  const handleUpdateNote = (id: string, note: string) => {
    setLinks(links.map(link => 
      link.id === id ? { ...link, note } : link
    ));
  };

  const handleOpenAllLinks = () => {
    const unclickedLinks = links.filter(link => !link.isClicked);
    if (unclickedLinks.length === 0) {
      toast({
        title: "No unclicked links",
        description: "All links have already been clicked.",
      });
      return;
    }

    unclickedLinks.forEach((link, index) => {
      setTimeout(() => {
        window.open(link.url, '_blank', 'noopener,noreferrer');
        handleToggleClick(link.id);
      }, index * 500); // 500ms delay between each link
    });

    toast({
      title: "Opening all links",
      description: `Opening ${unclickedLinks.length} unclicked links with 500ms delay.`,
    });
  };

  const handleClearAll = () => {
    setLinks([]);
    toast({
      title: "All data cleared",
      description: "All links have been removed from your scouting list.",
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Stats Panel */}
      <div className="lg:col-span-1">
        <StatsDashboard stats={stats} />
      </div>

      {/* Main Content Area */}
      <div className="lg:col-span-2 space-y-6">
        {/* Controls Row */}
        <div className="glass-morphism dark:glass-morphism-dark rounded-xl p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
              <DialogTrigger asChild>
                <Button className="bg-brand-gold text-brand-teal hover:bg-brand-gold/90 font-poppins font-medium">
                  <Upload className="w-4 h-4 mr-2" />
                  PASTE/UPLOAD LINKS
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-brand-teal border-brand-gold">
                <DialogHeader>
                  <DialogTitle className="text-white">Add Links</DialogTitle>
                </DialogHeader>
                <div className="space-y-6">
                  {/* File Upload Section */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-300">Upload File (.txt, .csv, .xlsx)</h4>
                    <div className="flex items-center space-x-3">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".txt,.csv,.xlsx"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <Button
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-purple-600 text-white hover:bg-purple-700 flex items-center space-x-2"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Choose File</span>
                      </Button>
                      <span className="text-xs text-gray-400">or paste URLs below</span>
                    </div>
                    {uploadedFileName && (
                      <div className="bg-green-600 bg-opacity-20 border border-green-600 rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-green-400 text-sm">📁 {uploadedFileName} loaded</p>
                            <p className="text-gray-300 text-xs">Ready to process when you click "Add Links"</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setUploadedFileContent("");
                              setUploadedFileName("");
                              if (fileInputRef.current) {
                                fileInputRef.current.value = '';
                              }
                            }}
                            className="text-red-400 hover:text-red-300 hover:bg-red-600 hover:bg-opacity-20"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Divider */}
                  <div className="flex items-center space-x-4">
                    <div className="flex-1 h-px bg-white bg-opacity-20"></div>
                    <span className="text-xs text-gray-400">OR</span>
                    <div className="flex-1 h-px bg-white bg-opacity-20"></div>
                  </div>

                  {/* Text Paste Section */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-300">Paste URLs</h4>
                    <Textarea
                      value={newLinksText}
                      onChange={(e) => setNewLinksText(e.target.value)}
                      placeholder="Paste URLs here (one per line or mixed with text)..."
                      className="bg-white bg-opacity-10 border-white border-opacity-20 text-white placeholder-gray-400 min-h-32"
                    />
                  </div>

                  {/* Processing Animation */}
                  {isProcessing && (
                    <div className="bg-blue-600 bg-opacity-20 border border-blue-600 rounded-lg p-4">
                      <div className="flex items-center space-x-3">
                        <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
                        <div className="flex-1">
                          <p className="text-blue-400 text-sm font-medium">Processing links...</p>
                          <p className="text-gray-300 text-xs">
                            {processedCount} of {totalCount} links processed
                          </p>
                          <div className="mt-2 bg-gray-700 rounded-full h-2">
                            <div 
                              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${(processedCount / totalCount) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex space-x-2">
                    <Button 
                      onClick={handleAddLinks} 
                      disabled={isProcessing}
                      className="bg-brand-gold text-brand-teal hover:bg-brand-gold/90 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          Processing...
                        </>
                      ) : (
                        'Add Links'
                      )}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setIsUploadOpen(false)} 
                      disabled={isProcessing}
                      className="border-white text-white hover:bg-white hover:text-brand-teal disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            
            <Button 
              onClick={handleOpenAllLinks}
              className="bg-blue-600 text-white hover:bg-blue-700 font-poppins font-medium"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              OPEN ALL
            </Button>
            
            <Button 
              onClick={handleClearAll}
              variant="destructive"
              className="bg-red-600 text-white hover:bg-red-700 font-poppins font-medium"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              CLEAR ALL
            </Button>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="glass-morphism dark:glass-morphism-dark rounded-xl p-6">
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="🔍 Search by domain, niche, or title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white bg-opacity-10 border-white border-opacity-20 text-white placeholder-gray-400"
              />
            </div>
            
            <div className="flex space-x-2">
              <Button
                variant={filter === "all" ? "default" : "secondary"}
                onClick={() => setFilter("all")}
                className={filter === "all" ? "bg-brand-gold text-brand-teal" : "bg-white bg-opacity-10 text-white hover:bg-brand-gold hover:text-brand-teal"}
              >
                All
              </Button>
              <Button
                variant={filter === "clicked" ? "default" : "secondary"}
                onClick={() => setFilter("clicked")}
                className={filter === "clicked" ? "bg-brand-gold text-brand-teal" : "bg-white bg-opacity-10 text-white hover:bg-brand-gold hover:text-brand-teal"}
              >
                Clicked
              </Button>
              <Button
                variant={filter === "unclicked" ? "default" : "secondary"}
                onClick={() => setFilter("unclicked")}
                className={filter === "unclicked" ? "bg-brand-gold text-brand-teal" : "bg-white bg-opacity-10 text-white hover:bg-brand-gold hover:text-brand-teal"}
              >
                Unclicked
              </Button>
            </div>
          </div>
        </div>

        {/* Link List */}
        <div className="glass-morphism dark:glass-morphism-dark rounded-xl p-6">
          <h3 className="text-lg font-poppins font-semibold text-white mb-4">Link List</h3>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredLinks.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                {links.length === 0 ? "No links added yet. Click 'PASTE/UPLOAD LINKS' to get started." : "No links match your current filter."}
              </div>
            ) : (
              filteredLinks.map((link) => (
                <LinkItem
                  key={link.id}
                  link={link}
                  onToggleClick={handleToggleClick}
                  onUpdateNote={handleUpdateNote}
                />
              ))
            )}
          </div>
        </div>

        {/* Export Section */}
        <div className="glass-morphism dark:glass-morphism-dark rounded-xl p-6">
          <h3 className="text-lg font-poppins font-semibold text-white mb-4 flex items-center">
            <Download className="w-5 h-5 mr-2 text-brand-gold" />
            📄 Download Export
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button 
              onClick={() => exportToTXT(links)}
              className="bg-blue-600 text-white hover:bg-blue-700 font-poppins font-medium"
            >
              TXT
            </Button>
            <Button 
              onClick={() => exportToCSV(links)}
              className="bg-green-600 text-white hover:bg-green-700 font-poppins font-medium"
            >
              CSV
            </Button>
            <Button 
              onClick={() => exportToXLSX(links)}
              className="bg-emerald-600 text-white hover:bg-emerald-700 font-poppins font-medium"
            >
              XLSX
            </Button>
            <Button 
              onClick={() => exportToPDF(links, stats)}
              className="bg-red-600 text-white hover:bg-red-700 font-poppins font-medium"
            >
              PDF
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
