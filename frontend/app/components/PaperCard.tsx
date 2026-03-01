import { Paper } from "@/lib/mock-data";
import { LikeButton } from "./LikeButton";
import { MessageSquare, Share2 } from "lucide-react";

export function PaperCard({ paper }: { paper: Paper }) {
  return (
    <div className="bg-white rounded-lg border border-border-light shadow-sm p-5 mb-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-medium text-text-muted px-2 py-1 bg-gray-100 rounded-full">
          {paper.journal}
        </span>
        <span className="text-xs text-text-muted">{paper.publishedAt}</span>
      </div>
      
      <h3 className="text-lg font-bold text-primary mb-2 line-clamp-2">
        {paper.title}
      </h3>
      
      <div className="text-sm text-text-muted mb-4">
        {paper.authors.join(", ")}
      </div>
      
      {paper.aiSummary && (
        <div className="bg-blue-50 p-3 rounded-md mb-4 border border-blue-100">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded">AI解説</span>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed">
            {paper.aiSummary}
          </p>
          {paper.aiDiscussion && (
             <p className="text-sm text-gray-700 mt-2 pt-2 border-t border-blue-200">
               <span className="font-semibold text-blue-800">議論点: </span>
               {paper.aiDiscussion}
             </p>
          )}
        </div>
      )}
      
      <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-2">
        <div className="flex items-center space-x-6">
          <LikeButton initialCount={paper.likeCount} />
          
          <button className="flex items-center space-x-1 text-sm text-text-muted hover:text-primary transition-colors">
            <MessageSquare className="h-4 w-4" />
            <span>{paper.commentCount}</span>
          </button>
        </div>
        
        <button className="text-text-muted hover:text-primary transition-colors">
          <Share2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
