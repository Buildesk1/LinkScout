import { useState } from "react";
import { useTheme } from "@/components/theme-provider";
import { ScoutingList } from "@/components/scouting-list";
import { LinkExtractor } from "@/components/link-extractor";
import { Sun, Moon, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"scouting" | "extractor">("scouting");
  const { theme, setTheme } = useTheme();

  return (
    <div className="min-h-screen brand-gradient relative overflow-x-hidden">
      {/* Background Pattern */}
      <div className="fixed inset-0 opacity-10 brand-pattern pointer-events-none" />
      
      {/* Header */}
      <header className="relative z-10 p-4 glass-morphism dark:glass-morphism-dark">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img 
              src="https://www.attechservices.live/assets/images/logos/2.png" 
              alt="AT Tech Services Logo" 
              className="h-10 w-10 rounded-lg shadow-lg"
            />
            <div>
              <h1 className="text-xl font-poppins font-bold text-white">LinkScouter Pro</h1>
              <p className="text-xs text-gray-300">AT Tech Services</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              className="glass-morphism dark:glass-morphism-dark hover:bg-brand-gold hover:bg-opacity-20 text-white"
            >
              {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="glass-morphism dark:glass-morphism-dark hover:bg-brand-gold hover:bg-opacity-20 text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto p-4">
        {/* Tab Navigation */}
        <div className="mb-6">
          <div className="glass-morphism dark:glass-morphism-dark rounded-xl p-1 inline-flex">
            <Button
              variant={activeTab === "scouting" ? "default" : "ghost"}
              onClick={() => setActiveTab("scouting")}
              className={`px-6 py-3 rounded-lg font-poppins font-medium text-sm transition-all duration-200 ${
                activeTab === "scouting"
                  ? "bg-brand-gold text-brand-teal shadow-lg hover:bg-brand-gold/90"
                  : "text-white hover:bg-brand-gold hover:bg-opacity-20"
              }`}
            >
              Scouting List
            </Button>
            <Button
              variant={activeTab === "extractor" ? "default" : "ghost"}
              onClick={() => setActiveTab("extractor")}
              className={`px-6 py-3 rounded-lg font-poppins font-medium text-sm transition-all duration-200 ${
                activeTab === "extractor"
                  ? "bg-brand-gold text-brand-teal shadow-lg hover:bg-brand-gold/90"
                  : "text-white hover:bg-brand-gold hover:bg-opacity-20"
              }`}
            >
              Link Extractor
            </Button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="animate-fade-in">
          {activeTab === "scouting" ? <ScoutingList /> : <LinkExtractor />}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 mt-12 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="glass-morphism dark:glass-morphism-dark rounded-xl p-6">
            <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-8">
              <a 
                href="#" 
                className="flex items-center space-x-2 text-white hover:text-brand-gold transition-all duration-200 group"
              >
                <span className="text-xl group-hover:scale-110 transition-transform duration-200">❤️</span>
                <span className="font-poppins font-medium">Donate</span>
              </a>
              <div className="hidden md:block w-px h-6 bg-white bg-opacity-20"></div>
              <a 
                href="https://www.attechservices.live" 
                className="flex items-center space-x-2 text-white hover:text-brand-gold transition-all duration-200 group"
              >
                <span className="text-xl group-hover:scale-110 transition-transform duration-200">↩️</span>
                <span className="font-poppins font-medium">Back to Main Site</span>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
