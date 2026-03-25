import { useState } from 'react';
import { useGame } from './hooks/useGame';
import { League } from './types';
import { Users, ShoppingCart, Trophy, Play, DollarSign, Shield, Crosshair, Heart, Target, Activity, Zap, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TournamentBracket } from './components/TournamentBracket';

type Tab = 'squad' | 'market' | 'league' | 'match';

export default function App() {
  const { 
    gameState, 
    playerTeam, 
    buyPlayer, 
    sellPlayer, 
    toggleStarter, 
    simulateMatch, 
    clearTournamentResult,
    startLeaguePlayoffs,
    startChampionsClash,
    startMidseason,
    startWorldFinals,
    simulateNextTournamentMatch,
    finishTournament,
    advanceWeek
  } = useGame();
  const [activeTab, setActiveTab] = useState<Tab>('squad');
  const [selectedLeague, setSelectedLeague] = useState<League | 'GLOBAL'>('GLOBAL');

  const leagues: (League | 'GLOBAL')[] = ['GLOBAL', 'NA', 'EMEA', 'CHINA', 'KOREA', 'JAPAN', 'PACIFIC'];

  const myPlayers = gameState.players.filter(p => p.teamId === playerTeam.id);
  const freeAgents = gameState.players.filter(p => p.teamId === null);
  
  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
  };

  const getRoleIcon = (role: string) => {
    switch(role) {
      case 'Tank': return <Shield className="w-4 h-4" />;
      case 'Damage': return <Crosshair className="w-4 h-4" />;
      case 'Support': return <Heart className="w-4 h-4" />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#003366] text-white flex flex-col shadow-xl z-10">
        <div className="p-6 border-b border-[#004080]">
          <h1 className="text-2xl font-bold text-[#D4AF37] tracking-tight uppercase">OW Manager</h1>
          <p className="text-sm text-blue-200 mt-1">{playerTeam.name}</p>
        </div>
        
        <div className="p-4 bg-[#002244] border-b border-[#004080] flex items-center justify-between">
          <div className="flex items-center text-[#D4AF37] font-semibold">
            <DollarSign className="w-5 h-5 mr-1" />
            {formatMoney(gameState.budget)}
          </div>
          <div className="text-sm text-blue-200 font-mono flex items-center gap-4">
            <span>Week {gameState.week}</span>
            {gameState.activeTournament && (
              <span className="bg-[#D4AF37] text-[#003366] px-2 py-0.5 rounded font-bold text-xs">
                {gameState.activeTournament.name}
              </span>
            )}
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('squad')}
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeTab === 'squad' ? 'bg-[#D4AF37] text-[#003366] font-bold' : 'hover:bg-[#004080] text-blue-100'}`}
          >
            <Users className="w-5 h-5 mr-3" /> Squad
          </button>
          <button 
            onClick={() => setActiveTab('market')}
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeTab === 'market' ? 'bg-[#D4AF37] text-[#003366] font-bold' : 'hover:bg-[#004080] text-blue-100'}`}
          >
            <ShoppingCart className="w-5 h-5 mr-3" /> Transfer Market
          </button>
          <button 
            onClick={() => setActiveTab('league')}
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeTab === 'league' ? 'bg-[#D4AF37] text-[#003366] font-bold' : 'hover:bg-[#004080] text-blue-100'}`}
          >
            <Trophy className="w-5 h-5 mr-3" /> Standings
          </button>
          <button 
            onClick={() => setActiveTab('match')}
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeTab === 'match' ? 'bg-[#D4AF37] text-[#003366] font-bold' : 'hover:bg-[#004080] text-blue-100'}`}
          >
            <Play className="w-5 h-5 mr-3" /> Play Match
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen">
        <AnimatePresence mode="wait">
          
          {/* SQUAD TAB */}
          {activeTab === 'squad' && (
            <motion.div 
              key="squad"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-5xl mx-auto"
            >
              <h2 className="text-3xl font-bold text-[#003366] mb-6 border-b-2 border-[#D4AF37] pb-2 inline-block">Team Roster</h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Starters */}
                <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
                  <div className="bg-[#003366] text-white p-4 flex justify-between items-center">
                    <h3 className="font-bold text-lg">Starting Lineup</h3>
                    <span className="text-xs bg-[#D4AF37] text-[#003366] px-2 py-1 rounded font-bold">5 / 5 Required</span>
                  </div>
                  <div className="p-4 space-y-3">
                    {['Tank', 'Damage', 'Support'].map(role => {
                      const rolePlayers = myPlayers.filter(p => p.isStarter && p.role === role);
                      const required = role === 'Tank' ? 1 : 2;
                      
                      return (
                        <div key={role} className="mb-4">
                          <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center">
                            {getRoleIcon(role)} <span className="ml-2">{role} ({rolePlayers.length}/{required})</span>
                          </h4>
                          {rolePlayers.length === 0 ? (
                            <div className="text-sm text-slate-400 italic p-3 bg-slate-50 rounded border border-dashed border-slate-300">Empty Slot</div>
                          ) : (
                            rolePlayers.map(p => (
                              <div key={p.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-100 mb-2">
                                <div>
                                  <div className="font-bold text-[#003366]">{p.name}</div>
                                  <div className="text-xs text-slate-500 font-medium mb-1">OVR: {p.overall}</div>
                                  <div className="flex space-x-3 text-[10px] text-slate-500">
                                    <span className="flex items-center" title="Accuracy"><Target className="w-3 h-3 mr-1 text-blue-500"/>{p.accuracy}</span>
                                    <span className="flex items-center" title="Healing"><Activity className="w-3 h-3 mr-1 text-green-500"/>{p.healing}</span>
                                    <span className="flex items-center" title="Ult Charge"><Zap className="w-3 h-3 mr-1 text-yellow-500"/>{p.ultCharge}</span>
                                  </div>
                                </div>
                                <button 
                                  onClick={() => toggleStarter(p.id)}
                                  className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-1 rounded transition-colors"
                                >
                                  Bench
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Bench */}
                <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
                  <div className="bg-slate-100 text-slate-700 p-4 border-b border-slate-200">
                    <h3 className="font-bold text-lg">Bench & Reserves</h3>
                  </div>
                  <div className="p-4 space-y-2 max-h-[600px] overflow-y-auto">
                    {myPlayers.filter(p => !p.isStarter).length === 0 ? (
                      <div className="text-center text-slate-400 py-8">No players on bench</div>
                    ) : (
                      myPlayers.filter(p => !p.isStarter).map(p => (
                        <div key={p.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-slate-200 hover:border-blue-300 transition-colors">
                          <div className="flex items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white mr-3 ${p.role === 'Tank' ? 'bg-blue-600' : p.role === 'Damage' ? 'bg-red-500' : 'bg-green-500'}`}>
                              {getRoleIcon(p.role)}
                            </div>
                            <div>
                              <div className="font-bold text-slate-800">{p.name}</div>
                              <div className="text-xs text-slate-500 mb-1">OVR: <span className="font-bold text-[#003366]">{p.overall}</span></div>
                              <div className="flex space-x-3 text-[10px] text-slate-500">
                                <span className="flex items-center" title="Accuracy"><Target className="w-3 h-3 mr-1 text-blue-500"/>{p.accuracy}</span>
                                <span className="flex items-center" title="Healing"><Activity className="w-3 h-3 mr-1 text-green-500"/>{p.healing}</span>
                                <span className="flex items-center" title="Ult Charge"><Zap className="w-3 h-3 mr-1 text-yellow-500"/>{p.ultCharge}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <button 
                              onClick={() => toggleStarter(p.id)}
                              className="text-xs bg-[#003366] hover:bg-[#004080] text-white px-3 py-1 rounded transition-colors"
                            >
                              Start
                            </button>
                            <button 
                              onClick={() => sellPlayer(p.id)}
                              className="text-xs bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded transition-colors"
                            >
                              Sell
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* MARKET TAB */}
          {activeTab === 'market' && (
            <motion.div 
              key="market"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-5xl mx-auto"
            >
              <div className="flex justify-between items-end mb-6 border-b-2 border-[#D4AF37] pb-2">
                <h2 className="text-3xl font-bold text-[#003366]">Free Agents</h2>
                <div className="text-lg font-bold text-[#003366]">
                  Budget: <span className="text-[#D4AF37]">{formatMoney(gameState.budget)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {freeAgents.map(p => (
                  <div key={p.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-xl text-slate-800">{p.name}</h3>
                        <div className="flex items-center text-sm text-slate-500 mt-1">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mr-2 ${
                            p.role === 'Tank' ? 'bg-blue-100 text-blue-800' : 
                            p.role === 'Damage' ? 'bg-red-100 text-red-800' : 
                            'bg-green-100 text-green-800'
                          }`}>
                            {p.role}
                          </span>
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-[#003366] text-[#D4AF37] flex items-center justify-center font-bold text-xl border-2 border-[#D4AF37]">
                        {p.overall}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 mt-4 mb-2 text-center text-sm">
                      <div className="bg-slate-50 p-2 rounded border border-slate-100">
                        <div className="text-slate-400 text-[10px] font-bold mb-1 flex items-center justify-center"><Target className="w-3 h-3 mr-1"/> ACC</div>
                        <div className="font-semibold text-slate-700">{p.accuracy}</div>
                      </div>
                      <div className="bg-slate-50 p-2 rounded border border-slate-100">
                        <div className="text-slate-400 text-[10px] font-bold mb-1 flex items-center justify-center"><Activity className="w-3 h-3 mr-1"/> HEAL</div>
                        <div className="font-semibold text-slate-700">{p.healing}</div>
                      </div>
                      <div className="bg-slate-50 p-2 rounded border border-slate-100">
                        <div className="text-slate-400 text-[10px] font-bold mb-1 flex items-center justify-center"><Zap className="w-3 h-3 mr-1"/> ULT</div>
                        <div className="font-semibold text-slate-700">{p.ultCharge}</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mt-4">
                      <div className="font-mono font-bold text-slate-700">
                        {formatMoney(p.price)}
                      </div>
                      <button 
                        onClick={() => buyPlayer(p.id)}
                        disabled={gameState.budget < p.price}
                        className={`px-4 py-2 rounded-lg font-bold text-sm transition-colors ${
                          gameState.budget >= p.price 
                            ? 'bg-[#D4AF37] text-[#003366] hover:bg-yellow-400' 
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Sign Player
                      </button>
                    </div>
                  </div>
                ))}
                {freeAgents.length === 0 && (
                  <div className="col-span-full text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-200">
                    No free agents available at the moment.
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* LEAGUE TAB */}
          {activeTab === 'league' && (
            <motion.div 
              key="league"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-4xl mx-auto"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 border-b-2 border-[#D4AF37] pb-2">
                <h2 className="text-3xl font-bold text-[#003366] mb-4 md:mb-0">League Standings</h2>
                
                <div className="flex space-x-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
                  {leagues.map(l => (
                    <button
                      key={l}
                      onClick={() => setSelectedLeague(l)}
                      className={`px-4 py-1.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${
                        selectedLeague === l 
                          ? 'bg-[#D4AF37] text-[#003366]' 
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#003366] text-white">
                      <th className="p-4 font-semibold">Pos</th>
                      <th className="p-4 font-semibold">Team</th>
                      <th className="p-4 font-semibold text-center">P</th>
                      <th className="p-4 font-semibold text-center">W</th>
                      <th className="p-4 font-semibold text-center">L</th>
                      <th className="p-4 font-semibold text-center">Diff</th>
                      <th className="p-4 font-semibold text-center text-[#D4AF37]">Pts</th>
                      <th className="p-4 font-semibold text-center text-purple-400">Circuit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...gameState.teams]
                      .filter(t => selectedLeague === 'GLOBAL' || t.league === selectedLeague)
                      .sort((a, b) => {
                        if (selectedLeague === 'GLOBAL') {
                          return b.circuitPoints - a.circuitPoints || b.wins - a.wins || b.mapDiff - a.mapDiff;
                        }
                        return b.wins - a.wins || b.mapDiff - a.mapDiff;
                      })
                      .map((team, index) => (
                        <tr key={team.id} className={`border-b border-slate-100 last:border-0 ${team.isPlayer ? 'bg-blue-50' : 'hover:bg-slate-50'}`}>
                          <td className="p-4 font-medium text-slate-500">{index + 1}</td>
                          <td className={`p-4 font-bold ${team.isPlayer ? 'text-[#003366]' : 'text-slate-700'}`}>
                            {team.name} {team.isPlayer && <span className="ml-2 text-xs bg-[#D4AF37] text-[#003366] px-2 py-0.5 rounded-full">YOU</span>}
                          </td>
                          <td className="p-4 text-center text-slate-600">{team.matchesPlayed}</td>
                          <td className="p-4 text-center text-green-600 font-medium">{team.wins}</td>
                          <td className="p-4 text-center text-red-600 font-medium">{team.losses}</td>
                          <td className={`p-4 text-center font-bold ${team.mapDiff > 0 ? 'text-green-600' : team.mapDiff < 0 ? 'text-red-600' : 'text-slate-600'}`}>
                            {team.mapDiff > 0 ? '+' : ''}{team.mapDiff}
                          </td>
                          <td className="p-4 text-center font-bold text-lg text-[#003366]">{team.wins}</td>
                          <td className="p-4 text-center font-bold text-purple-600">{team.circuitPoints}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* MATCH TAB */}
          {activeTab === 'match' && (
            <motion.div 
              key="match"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-4xl mx-auto"
            >
              <h2 className="text-3xl font-bold text-[#003366] mb-6 border-b-2 border-[#D4AF37] pb-2 inline-block">Match Day</h2>
              
              {gameState.activeTournament ? (
                <div className="bg-white rounded-xl shadow-md border border-slate-200 p-8 mb-8">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-black text-[#003366] uppercase tracking-wider">{gameState.activeTournament.name}</h3>
                    <div className="text-sm font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                      {gameState.activeTournament.stage === 'GROUP_STAGE' ? (
                        `Group Stage: ${gameState.activeTournament.currentMatchIndex + 1} / ${gameState.activeTournament.groupMatches?.length || 0}`
                      ) : (
                        `Playoffs: ${gameState.activeTournament.currentMatchIndex + 1} / ${gameState.activeTournament.playoffMatches.length}`
                      )}
                    </div>
                  </div>
                  
                  {gameState.activeTournament.stage === 'FINISHED' ? (
                    <div className="text-center py-8">
                      <Trophy className="w-16 h-16 text-[#D4AF37] mx-auto mb-4" />
                      <h4 className="text-xl font-bold text-slate-800 mb-6">Tournament Complete!</h4>
                      <button 
                        onClick={finishTournament}
                        className="bg-[#D4AF37] hover:bg-yellow-500 text-[#003366] text-xl font-black py-4 px-12 rounded-full shadow-lg transition-transform transform hover:scale-105 border-2 border-[#003366]"
                      >
                        FINISH TOURNAMENT
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <div className="w-full max-w-lg bg-slate-50 rounded-xl border border-slate-200 p-6 mb-8">
                        <h4 className="text-center text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Next Match</h4>
                        
                        {(() => {
                          const isGroupStage = gameState.activeTournament.stage === 'GROUP_STAGE';
                          const match = isGroupStage 
                            ? gameState.activeTournament.groupMatches![gameState.activeTournament.currentMatchIndex]
                            : gameState.activeTournament.playoffMatches[gameState.activeTournament.currentMatchIndex];
                          
                          // Helper to resolve team ID
                          const resolveTeamId = (tId: string | { ref: string; type: 'winner' | 'loser' }): string | undefined => {
                            if (typeof tId === 'string') return tId;
                            const refMatch = gameState.activeTournament.playoffMatches.find(m => m.id === tId.ref);
                            if (!refMatch || !refMatch.result) return undefined;
                            return tId.type === 'winner' ? refMatch.result.winnerId : refMatch.result.loserId;
                          };

                          const t1Id = resolveTeamId(match.t1Id);
                          const t2Id = resolveTeamId(match.t2Id);
                          
                          const t1 = t1Id ? gameState.teams.find(t => t.id === t1Id) : null;
                          const t2 = t2Id ? gameState.teams.find(t => t.id === t2Id) : null;
                          
                          return (
                            <div className="flex flex-col items-center">
                              <div className="text-xs font-bold text-blue-500 mb-2">{match.name} {match.isBo7 ? '(Bo7)' : '(Bo5)'}</div>
                              <div className="flex justify-between items-center w-full">
                                <div className="flex-1 text-right font-bold text-lg text-[#003366]">{t1?.name || 'TBD'}</div>
                                <div className="px-6 font-black text-2xl text-slate-400">VS</div>
                                <div className="flex-1 text-left font-bold text-lg text-[#003366]">{t2?.name || 'TBD'}</div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                      
                      <button 
                        onClick={simulateNextTournamentMatch}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xl font-bold py-4 px-12 rounded-full shadow-lg transition-transform transform hover:scale-105 border-2 border-blue-300"
                      >
                        SIMULATE MATCH
                      </button>
                    </div>
                  )}
                  
                  <TournamentBracket tournament={gameState.activeTournament} teams={gameState.teams} />
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-md border border-slate-200 p-8 text-center mb-8">
                  <h3 className="text-xl font-medium text-slate-600 mb-2">Week {gameState.week}</h3>
                  
                  {[15, 31, 47].includes(gameState.week) ? (
                    <>
                      <p className="text-blue-600 font-bold mb-8">Stage Playoffs! The top 4 teams in each league battle in a double-elimination bracket.</p>
                      <button 
                        onClick={() => startLeaguePlayoffs(playerTeam.league)}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xl font-bold py-4 px-12 rounded-full shadow-lg transition-transform transform hover:scale-105 border-2 border-blue-300"
                      >
                        START LEAGUE PLAYOFFS
                      </button>
                    </>
                  ) : gameState.week === 16 ? (
                    <>
                      <p className="text-purple-600 font-bold mb-8">It's time for the Champions Clash! Top 2 teams from each league will compete.</p>
                      <button 
                        onClick={startChampionsClash}
                        className="bg-purple-600 hover:bg-purple-700 text-white text-xl font-bold py-4 px-12 rounded-full shadow-lg transition-transform transform hover:scale-105 border-2 border-purple-300"
                      >
                        START CHAMPIONS CLASH
                      </button>
                    </>
                  ) : gameState.week === 32 ? (
                    <>
                      <p className="text-purple-600 font-bold mb-8">It's time for the Midseason Championship! Top 2 teams from each league will compete.</p>
                      <button 
                        onClick={startMidseason}
                        className="bg-purple-600 hover:bg-purple-700 text-white text-xl font-bold py-4 px-12 rounded-full shadow-lg transition-transform transform hover:scale-105 border-2 border-purple-300"
                      >
                        START MIDSEASON CHAMPIONSHIP
                      </button>
                    </>
                  ) : gameState.week === 48 ? (
                    <>
                      <p className="text-[#D4AF37] font-bold mb-8 text-lg">The Overwatch World Finals are here! The best teams of the year battle for glory.</p>
                      <button 
                        onClick={startWorldFinals}
                        className="bg-[#D4AF37] hover:bg-yellow-500 text-[#003366] text-xl font-black py-4 px-12 rounded-full shadow-lg transition-transform transform hover:scale-105 border-2 border-[#003366]"
                      >
                        START WORLD FINALS
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="text-slate-500 mb-8">Ensure your starting lineup is set (1 Tank, 2 Damage, 2 Support) before simulating the match.</p>
                      <button 
                        onClick={simulateMatch}
                        className="bg-[#003366] hover:bg-[#002244] text-white text-xl font-bold py-4 px-12 rounded-full shadow-lg transition-transform transform hover:scale-105 border-2 border-[#D4AF37]"
                      >
                        SIMULATE MATCH
                      </button>
                    </>
                  )}
                </div>
              )}

              {gameState.matchHistory.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold text-slate-800 mb-4">Latest Results</h3>
                  <div className="space-y-4">
                    {gameState.matchHistory.map((match, idx) => {
                      const homeTeam = gameState.teams.find(t => t.id === match.homeTeamId);
                      const awayTeam = gameState.teams.find(t => t.id === match.awayTeamId);
                      const isWin = match.homeScore > match.awayScore;
                      
                      return (
                        <div key={idx} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                          <div className={`p-4 flex justify-between items-center text-white ${isWin ? 'bg-green-600' : 'bg-red-600'}`}>
                            <div className="font-bold text-lg w-1/3 text-right">{homeTeam?.name}</div>
                            <div className="font-black text-3xl px-6 bg-white/20 rounded-lg py-1">
                              {match.homeScore} - {match.awayScore}
                            </div>
                            <div className="font-bold text-lg w-1/3 text-left">{awayTeam?.name}</div>
                          </div>
                          <div className="p-4 bg-slate-50 text-sm text-slate-600 font-mono">
                            {match.logs.map((log, i) => (
                              <div key={i} className="mb-1 border-b border-slate-200 pb-1 last:border-0">{log}</div>
                            ))}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>

        {/* TOURNAMENT RESULT MODAL */}
        <AnimatePresence>
          {gameState.activeTournamentResult && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden"
              >
                <div className="bg-gradient-to-r from-[#003366] to-purple-900 p-6 flex justify-between items-center text-white">
                  <div>
                    <h2 className="text-3xl font-black text-[#D4AF37] uppercase tracking-wider">{gameState.activeTournamentResult.name}</h2>
                    <p className="text-blue-200">Tournament Concluded</p>
                  </div>
                  <button onClick={clearTournamentResult} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                    <X className="w-6 h-6" />
                  </button>
                </div>
                
                <div className="p-6 overflow-y-auto flex-1 bg-slate-50">
                  <div className="flex flex-col md:flex-row gap-6 mb-8">
                    <div className="flex-1 bg-gradient-to-br from-yellow-100 to-yellow-50 border-2 border-[#D4AF37] rounded-xl p-6 text-center shadow-md transform hover:-translate-y-1 transition-transform">
                      <Trophy className="w-16 h-16 text-[#D4AF37] mx-auto mb-2" />
                      <h3 className="text-sm font-bold text-yellow-800 uppercase tracking-widest mb-1">Champion</h3>
                      <div className="text-3xl font-black text-[#003366]">{gameState.activeTournamentResult.champion.name}</div>
                    </div>
                    <div className="flex-1 bg-slate-100 border-2 border-slate-300 rounded-xl p-6 text-center shadow-md">
                      <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1 mt-4">Runner-Up</h3>
                      <div className="text-2xl font-bold text-slate-700">{gameState.activeTournamentResult.runnerUp.name}</div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6">
                    <div className="bg-slate-100 p-3 border-b border-slate-200 font-bold text-slate-700">Tournament Placements & Circuit Points</div>
                    <div className="p-0">
                      <table className="w-full text-left text-sm">
                        <tbody>
                          {gameState.activeTournamentResult.placements.map((p, i) => {
                            const t = gameState.teams.find(team => team.id === p.teamId);
                            return (
                              <tr key={i} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                                <td className="p-3 font-medium text-slate-800">{t?.name} {t?.isPlayer && <span className="ml-2 text-[10px] bg-[#D4AF37] text-[#003366] px-1.5 py-0.5 rounded font-bold">YOU</span>}</td>
                                <td className="p-3 text-slate-600">{p.placement}</td>
                                <td className="p-3 text-right font-bold text-purple-600">+{p.points} pts</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="bg-slate-900 rounded-xl p-4 shadow-inner">
                    <h4 className="text-slate-400 font-mono text-sm mb-3 border-b border-slate-700 pb-2">Simulation Logs</h4>
                    <div className="font-mono text-xs text-green-400 space-y-1 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                      {gameState.activeTournamentResult.logs.map((log, i) => (
                        <div key={i} className={log.startsWith('===') || log.startsWith('---') ? 'text-yellow-400 font-bold mt-2' : ''}>
                          {log}
                        </div>
                      ))}
                    </div>
                  </div>

                  {gameState.activeTournamentResult.playoffMatches && (
                    <TournamentBracket 
                      tournament={{
                        name: gameState.activeTournamentResult.name,
                        stage: 'FINISHED',
                        playoffMatches: gameState.activeTournamentResult.playoffMatches,
                        currentMatchIndex: gameState.activeTournamentResult.playoffMatches.length,
                        logs: gameState.activeTournamentResult.logs,
                        placements: gameState.activeTournamentResult.placements,
                        groupMatches: gameState.activeTournamentResult.groupMatches,
                        groups: gameState.activeTournamentResult.groups
                      }} 
                      teams={gameState.teams} 
                    />
                  )}
                </div>
                
                <div className="p-4 bg-white border-t border-slate-200 text-center">
                  <button 
                    onClick={() => {
                      clearTournamentResult();
                      advanceWeek();
                    }}
                    className="bg-[#003366] hover:bg-[#002244] text-white font-bold py-3 px-8 rounded-lg transition-colors"
                  >
                    Continue Season
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
