import { useState } from "react";
import { Link } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, Circle, ExternalLink, Edit3 } from "lucide-react";

interface LinkItemProps {
  link: Link;
  onToggleClick: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
}

export function LinkItem({ link, onToggleClick, onUpdateNote }: LinkItemProps) {
  const [note, setNote] = useState(link.note || "");
  const [isNoteOpen, setIsNoteOpen] = useState(false);

  const handleOpenLink = () => {
    window.open(link.url, '_blank', 'noopener,noreferrer');
    onToggleClick(link.id);
  };

  const handleSaveNote = () => {
    onUpdateNote(link.id, note);
    setIsNoteOpen(false);
  };

  return (
    <div className="bg-white bg-opacity-5 border border-white border-opacity-10 rounded-lg p-4 hover:bg-opacity-10 transition-all duration-200">
      <div className="flex items-start space-x-3">
        <button
          onClick={() => onToggleClick(link.id)}
          className="flex-shrink-0 mt-1"
        >
          {link.isClicked ? (
            <CheckCircle className="w-6 h-6 text-green-500" />
          ) : (
            <Circle className="w-6 h-6 text-gray-500" />
          )}
        </button>
        
        <div className="flex-1 min-w-0">
          <h4 className="text-white font-medium truncate">{link.domain}</h4>
          {link.title && (
            <p className="text-gray-300 text-sm mt-1">{link.title}</p>
          )}
          {link.niche && (
            <p className="text-brand-gold text-xs mt-1">{link.niche}</p>
          )}
          {link.note && (
            <p className="text-gray-400 text-xs mt-1 italic">Note: {link.note}</p>
          )}
          
          <div className="flex space-x-2 mt-3">
            <Button
              size="sm"
              onClick={handleOpenLink}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs"
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              OPEN
            </Button>
            
            <Dialog open={isNoteOpen} onOpenChange={setIsNoteOpen}>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  variant="secondary"
                  className="bg-gray-600 hover:bg-gray-700 text-white text-xs"
                >
                  <Edit3 className="w-3 h-3 mr-1" />
                  NOTE
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-brand-teal border-brand-gold">
                <DialogHeader>
                  <DialogTitle className="text-white">Add Note</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Add a note for this link..."
                    className="bg-white bg-opacity-10 border-white border-opacity-20 text-white placeholder-gray-400"
                  />
                  <div className="flex space-x-2">
                    <Button onClick={handleSaveNote} className="bg-brand-gold text-brand-teal hover:bg-brand-gold/90">
                      Save Note
                    </Button>
                    <Button variant="outline" onClick={() => setIsNoteOpen(false)} className="border-white text-white hover:bg-white hover:text-brand-teal">
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </div>
  );
}
