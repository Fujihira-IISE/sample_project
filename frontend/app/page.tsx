import { mockPapers } from "@/lib/mock-data";
import { PaperCard } from "@/app/components/PaperCard";

export default function Home() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {/* Feed */}
      <div className="md:col-span-2 space-y-4">
        {mockPapers.map((paper) => (
          <PaperCard key={paper.id} paper={paper} />
        ))}
      </div>
      
      {/* Trend/Sidebar */}
      <div className="hidden md:block md:col-span-1 space-y-4">
        <div className="sticky top-20 bg-white rounded-lg border border-border-light p-4">
          <h3 className="font-bold text-lg mb-2 text-primary">トレンド</h3>
          <ul className="space-y-2 text-sm text-text-muted">
            <li>
              <a href="#" className="hover:underline">#ClimateChange</a>
            </li>
            <li>
              <a href="#" className="hover:underline">#Microplastics</a>
            </li>
            <li>
              <a href="#" className="hover:underline">#Sustainability</a>
            </li>
          </ul>
        </div>
        
        <div className="sticky top-60 bg-white rounded-lg border border-border-light p-4">
          <h3 className="font-bold text-lg mb-2 text-primary">おすすめユーザー</h3>
          <ul className="space-y-3">
             <li className="flex items-center gap-2">
               <div className="w-8 h-8 rounded-full bg-gray-200" />
               <div className="flex-1">
                 <p className="text-sm font-medium">Dr. Suzuki</p>
                 <p className="text-xs text-text-muted">Env. Engineering</p>
               </div>
               <button className="text-xs text-primary font-medium hover:underline">Hi!</button>
             </li>
             <li className="flex items-center gap-2">
               <div className="w-8 h-8 rounded-full bg-gray-200" />
               <div className="flex-1">
                 <p className="text-sm font-medium">Prof. Johnson</p>
                 <p className="text-xs text-text-muted">Marine Bio.</p>
               </div>
               <button className="text-xs text-primary font-medium hover:underline">Hi!</button>
             </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
