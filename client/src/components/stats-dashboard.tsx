import { LinkStats } from "@shared/schema";
import { Calendar, Link, CheckCircle, XCircle, Clock } from "lucide-react";

interface StatsDashboardProps {
  stats: LinkStats;
}

export function StatsDashboard({ stats }: StatsDashboardProps) {
  return (
    <div className="glass-morphism dark:glass-morphism-dark rounded-xl p-6 animate-slide-up">
      <h2 className="text-lg font-poppins font-semibold text-white mb-4 flex items-center">
        <div className="w-5 h-5 mr-2 text-brand-gold">📊</div>
        Stats Dashboard
      </h2>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between p-3 bg-white bg-opacity-10 rounded-lg">
          <span className="text-gray-300 text-sm flex items-center">
            <Calendar className="w-4 h-4 mr-2" />
            Date Added
          </span>
          <span className="text-white font-poppins font-medium">{stats.dateAdded}</span>
        </div>
        
        <div className="flex items-center justify-between p-3 bg-white bg-opacity-10 rounded-lg">
          <span className="text-gray-300 text-sm flex items-center">
            <Link className="w-4 h-4 mr-2" />
            Total Links
          </span>
          <span className="text-brand-gold font-poppins font-bold text-lg">{stats.totalLinks}</span>
        </div>
        
        <div className="flex items-center justify-between p-3 bg-white bg-opacity-10 rounded-lg">
          <span className="text-gray-300 text-sm flex items-center">
            <CheckCircle className="w-4 h-4 mr-2" />
            Clicked
          </span>
          <span className="text-green-400 font-poppins font-bold text-lg">{stats.clickedLinks}</span>
        </div>
        
        <div className="flex items-center justify-between p-3 bg-white bg-opacity-10 rounded-lg">
          <span className="text-gray-300 text-sm flex items-center">
            <XCircle className="w-4 h-4 mr-2" />
            Unclicked
          </span>
          <span className="text-red-400 font-poppins font-bold text-lg">{stats.unclickedLinks}</span>
        </div>
        
        {stats.lastActivity && (
          <div className="flex items-center justify-between p-3 bg-white bg-opacity-10 rounded-lg">
            <span className="text-gray-300 text-sm flex items-center">
              <Clock className="w-4 h-4 mr-2" />
              Last Activity
            </span>
            <span className="text-white font-poppins font-medium">{stats.lastActivity}</span>
          </div>
        )}
      </div>
    </div>
  );
}
