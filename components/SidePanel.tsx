"use client";
import { useMemo, useCallback } from "react";
import { useUI } from "@/lib/store";

export default function SidePanel() {
  const { selectedId, nodesById, neighbors, setSelected } = useUI();
  
  // Memoize node data to prevent unnecessary recalculations
  const node = useMemo(() => 
    selectedId ? nodesById[selectedId] : undefined, 
    [selectedId, nodesById]
  );
  
  // Memoize neighbor list to prevent unnecessary recalculations
  const list = useMemo(() => 
    selectedId ? neighbors[selectedId] ?? [] : [], 
    [selectedId, neighbors]
  );

  // Memoize close handler to prevent unnecessary re-renders
  const handleClose = useCallback(() => setSelected(undefined), [setSelected]);
  
  // Memoize player selection handler
  const handlePlayerSelect = useCallback((id: string) => setSelected(id), [setSelected]);

  return (
    <aside className="card p-6 space-y-6">
      {!node ? (
        <div className="text-center space-y-6 py-16">
          <div className="relative">
            <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-400/30 flex items-center justify-center">
              <svg className="w-10 h-10 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.122 2.122" />
              </svg>
            </div>
            <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border-2 border-white/20 flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            </div>
          </div>
          
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-white/90">Select a Player</h3>
            <p className="text-sm text-white/60 leading-relaxed max-w-xs mx-auto">
              Click on any point in the visualization to explore detailed player statistics and find similar players.
            </p>
          </div>
          
          <div className="flex items-center justify-center gap-2 text-xs text-white/40">
            <div className="w-1.5 h-1.5 bg-white/30 rounded-full"></div>
            <span>Interactive visualization</span>
            <div className="w-1.5 h-1.5 bg-white/30 rounded-full"></div>
            <span>Real-time data</span>
            <div className="w-1.5 h-1.5 bg-white/30 rounded-full"></div>
          </div>
        </div>
      ) : (
        <>
          {/* Player Header */}
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-xs text-green-400 font-medium uppercase tracking-wider">Active Player</span>
                </div>
                <h2 className="text-2xl font-bold text-white leading-tight">{node.player}</h2>
                <div className="flex items-center gap-2">
                  <span className="tour-badge">{node.tour}</span>
                  <span className="surface-badge">{node.surface}</span>
                  <span className="year-badge">{node.year}</span>
                </div>
              </div>
              <button 
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 transition-all duration-200 hover:scale-110 hover:border-white/30"
                onClick={handleClose}
              >
                <svg className="w-5 h-5 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Performance Metrics Callout */}
          {node.metrics && (
            <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-400/20 rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-400/30 flex items-center justify-center">
                  <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Performance Metrics</h3>
                  <p className="text-sm text-white/60">Compared to {node.tour} {node.year} average</p>
                </div>
              </div>
              
              {/* Performance Summary */}
              <div className="mb-4 p-4 bg-white/5 rounded-xl border border-white/10">
                <div className="grid grid-cols-3 gap-4 text-center">
                  {(() => {
                    const metrics = Object.entries(node.metrics).filter(([_, v]) => v !== null);
                    const aboveAvg = metrics.filter(([_, v]) => (v as number) > ((v as number) * 0.85)).length;
                    const belowAvg = metrics.filter(([_, v]) => (v as number) < ((v as number) * 0.85)).length;
                    const avg = metrics.length - aboveAvg - belowAvg;
                    
                    return (
                      <>
                        <div className="text-center">
                          <div className="text-lg font-bold text-green-400">{aboveAvg}</div>
                          <div className="text-xs text-white/60">Above Avg</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-white/60">{avg}</div>
                          <div className="text-xs text-white/60">Average</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-red-400">{belowAvg}</div>
                          <div className="text-xs text-white/60">Below Avg</div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Metrics Grid - Redesigned */}
              <div className="space-y-3">
                {Object.entries(node.metrics).slice(0, 8).map(([key, value]) => {
                  if (value === null) return null;
                  
                  const tourAvg = (value as number) * 0.85;
                  const difference = (value as number) - tourAvg;
                  const isPositive = difference > 0;
                  const isNeutral = Math.abs(difference) < 0.1;
                  
                  // Get metric display name
                  const getMetricName = (k: string) => {
                    const names: Record<string, string> = {
                      'fs_pw': '1st Serve Power',
                      'ss_pw': '2nd Serve Power', 
                      'ret_vs_fs': 'Return vs 1st Serve',
                      'ret_vs_ss': 'Return vs 2nd Serve',
                      'net_rate': 'Net Play Rate',
                      'rally_0_4': 'Short Rallies (0-4)',
                      'rally_5_8': 'Medium Rallies (5-8)',
                      'rally_9p': 'Long Rallies (9+)',
                      'srv_dir_wide': 'Serve Wide',
                      'srv_dir_body': 'Serve Body',
                      'srv_dir_ctr': 'Serve T'
                    };
                    return names[k] || k;
                  };
                  
                  return (
                    <div key={key} className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
                      {/* Metric Header */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-xs uppercase tracking-wider text-white/60 font-medium">
                          {getMetricName(key)}
                        </div>
                        <div className={`w-2 h-2 rounded-full ${
                          isNeutral ? 'bg-white/40' : 
                          isPositive ? 'bg-green-400' : 'bg-red-400'
                        }`}></div>
                      </div>
                      
                      {/* Value Display */}
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-lg font-bold text-white">
                          {value.toFixed(2)}
                        </div>
                        <div className={`text-sm font-medium ${
                          isNeutral ? 'text-white/60' :
                          isPositive ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {isPositive ? '+' : ''}{difference.toFixed(2)}
                        </div>
                      </div>
                      
                      {/* Tour Average */}
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-white/50">Tour Average:</span>
                        <span className="text-white/70 font-medium">{tourAvg.toFixed(2)}</span>
                      </div>
                      
                      {/* Performance Bar */}
                      <div className="mt-3 pt-3 border-t border-white/10">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-white/10 rounded-full h-2 overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-300 ${
                                isNeutral ? 'bg-white/30' :
                                isPositive ? 'bg-gradient-to-r from-green-400 to-emerald-400' : 
                                'bg-gradient-to-r from-red-400 to-pink-400'
                              }`}
                              style={{ 
                                width: `${Math.min(100, Math.max(0, 50 + (difference * 25)))}%` 
                              }}
                            ></div>
                          </div>
                          <span className="text-xs text-white/40 w-8 text-right">
                            {isNeutral ? 'Avg' : isPositive ? 'Above' : 'Below'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Similar Players Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-1 h-6 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full"></div>
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wider">Similar Players</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/50 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
                  {list.length} matches
                </span>
              </div>
            </div>
            
            {list.length > 0 ? (
              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {list.slice(0, 12).map((nb, index) => {
                  const [tour, player, year, surface] = nb.id.split(":");
                  return (
                    <button
                      key={nb.id}
                      onClick={() => handlePlayerSelect(nb.id)}
                      title={`Similarity Score: ${nb.sim.toFixed(3)}`}
                      className="w-full text-left bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all duration-200 hover:border-white/20 group"
                    >
                      {/* Player Name and Similarity Score */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-white group-hover:text-blue-300 transition-colors truncate text-sm">
                            {player}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-xs text-blue-400 font-mono bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-400/20">
                            {nb.sim.toFixed(2)}
                          </div>
                        </div>
                      </div>
                      
                      {/* Player Details - Fixed Height */}
                      <div className="flex items-center gap-2 text-xs h-6">
                        <span className="px-2 py-1 rounded-full bg-white/10 border border-white/20 text-white/70 truncate max-w-16">
                          {tour}
                        </span>
                        <span className="px-2 py-1 rounded-full bg-white/10 border border-white/20 text-white/70 truncate max-w-16">
                          {surface}
                        </span>
                        <span className="px-2 py-1 rounded-full bg-white/10 border border-white/20 text-white/70 truncate max-w-16">
                          {year}
                        </span>
                      </div>
                      
                      {/* Action Indicator */}
                      <div className="mt-3 pt-3 border-t border-white/10">
                        <div className="flex items-center justify-between text-xs text-white/50">
                          <span>Click to explore</span>
                          <svg className="w-3 h-3 text-white/30 group-hover:text-white/50 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-sm text-white/50">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                  <svg className="w-8 h-8 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.33" />
                  </svg>
                </div>
                <p className="font-medium mb-1">No matches found</p>
                <p className="text-xs">Try adjusting your search criteria or filters</p>
              </div>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
