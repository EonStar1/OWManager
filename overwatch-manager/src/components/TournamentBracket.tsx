import React from 'react';
import { ActiveTournament, Team, PlayoffMatchDef } from '../types';

interface Props {
  tournament: ActiveTournament;
  teams: Team[];
}

export const TournamentBracket: React.FC<Props> = ({ tournament, teams }) => {
  // Helper to resolve team ID
  const resolveTeamId = (tId: string | { ref: string; type: 'winner' | 'loser' }): string | undefined => {
    if (typeof tId === 'string') return tId;
    const refMatch = tournament.playoffMatches.find(m => m.id === tId.ref);
    if (!refMatch || !refMatch.result) return undefined;
    return tId.type === 'winner' ? refMatch.result.winnerId : refMatch.result.loserId;
  };

  const getTeamName = (tId: string | { ref: string; type: 'winner' | 'loser' }) => {
    if (typeof tId === 'string') {
      const team = teams.find(t => t.id === tId);
      return team ? team.name : 'Unknown';
    }
    const resolvedId = resolveTeamId(tId);
    if (!resolvedId) {
      if (typeof tId === 'object') {
        const refMatch = tournament.playoffMatches.find(m => m.id === tId.ref);
        const matchName = refMatch ? refMatch.name : tId.ref;
        return `TBD (${tId.type === 'winner' ? 'W' : 'L'} of ${matchName})`;
      }
      return 'TBD';
    }
    const team = teams.find(t => t.id === resolvedId);
    return team ? team.name : 'Unknown';
  };

  const renderMatch = (match: PlayoffMatchDef, index: number, isGroupMatch: boolean = false) => {
    const isCurrent = isGroupMatch 
      ? tournament.stage === 'GROUP_STAGE' && index === tournament.currentMatchIndex
      : tournament.stage !== 'GROUP_STAGE' && index === tournament.currentMatchIndex;
    const isFinished = !!match.result;
    
    const t1Id = resolveTeamId(match.t1Id);
    const t2Id = resolveTeamId(match.t2Id);
    
    const t1Winner = isFinished && match.result?.winnerId === t1Id;
    const t2Winner = isFinished && match.result?.winnerId === t2Id;

    return (
      <div className={`p-3 rounded-lg border-2 mb-3 text-sm ${isCurrent ? 'border-blue-500 bg-blue-50 shadow-md' : isFinished ? 'border-slate-300 bg-slate-100' : 'border-slate-200 bg-white opacity-70'}`}>
        <div className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider border-b pb-1">{match.name}</div>
        <div className={`flex justify-between items-center py-1 ${t1Winner ? 'font-bold text-green-700' : ''}`}>
          <span className="truncate pr-2">{getTeamName(match.t1Id)}</span>
          <span>{match.result ? match.result.s1 : '-'}</span>
        </div>
        <div className={`flex justify-between items-center py-1 ${t2Winner ? 'font-bold text-green-700' : ''}`}>
          <span className="truncate pr-2">{getTeamName(match.t2Id)}</span>
          <span>{match.result ? match.result.s2 : '-'}</span>
        </div>
      </div>
    );
  };

  // Group matches by prefix
  const upperBracket = tournament.playoffMatches.filter(m => m.name.startsWith('UB'));
  const lowerBracket = tournament.playoffMatches.filter(m => m.name.startsWith('LB'));
  const grandFinal = tournament.playoffMatches.filter(m => m.name.startsWith('Grand') || m.name === 'GF');

  const getGroupStandings = (group: { name: string; teams: string[] }) => {
    const st = group.teams.map(tId => ({ teamId: tId, wins: 0, losses: 0, mapDiff: 0 }));
    const matches = tournament.groupMatches!.filter(m => m.name === `Group ${group.name}`);
    matches.forEach(m => {
      if (!m.result) return;
      const w = st.find(s => s.teamId === m.result!.winnerId)!;
      const l = st.find(s => s.teamId === m.result!.loserId)!;
      w.wins++; l.losses++;
      const diff = Math.abs(m.result!.s1 - m.result!.s2);
      w.mapDiff += diff; l.mapDiff -= diff;
    });
    st.sort((a, b) => b.wins - a.wins || b.mapDiff - a.mapDiff);
    return st;
  };

  return (
    <div className="w-full mt-8 bg-slate-50 p-6 rounded-xl border border-slate-200 overflow-x-auto">
      <h3 className="text-xl font-bold text-[#003366] mb-6">Tournament Bracket</h3>
      
      <div className="flex flex-col gap-8 min-w-[600px]">
        {/* Group Standings */}
        {tournament.groups && tournament.groups.length > 0 && (
          <div>
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Group Standings</h4>
            <div className="flex flex-wrap gap-6">
              {tournament.groups.map(g => {
                const standings = getGroupStandings(g);
                return (
                  <div key={g.name} className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm min-w-[200px]">
                    <h5 className="font-bold text-[#003366] mb-3 border-b pb-1">Group {g.name}</h5>
                    <div className="flex flex-col gap-2">
                      {standings.map((s, i) => (
                        <div key={s.teamId} className="flex justify-between items-center text-sm">
                          <span className="font-medium">
                            <span className="text-slate-400 mr-2">{i + 1}.</span>
                            {getTeamName(s.teamId)}
                          </span>
                          <span className="font-bold text-slate-600">{s.wins}-{s.losses}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Group Stage Matches */}
        {tournament.groupMatches && tournament.groupMatches.length > 0 && (
          <div>
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Group Stage Matches</h4>
            <div className="flex flex-wrap gap-4">
              {tournament.groupMatches.map((m, idx) => (
                <div key={m.id} className="w-48">
                  {renderMatch(m, idx, true)}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upper Bracket */}
        {upperBracket.length > 0 && (
          <div>
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Upper Bracket</h4>
            <div className="flex flex-wrap gap-4">
              {upperBracket.map((m) => {
                const idx = tournament.playoffMatches.findIndex(x => x.id === m.id);
                return (
                  <div key={m.id} className="w-48">
                    {renderMatch(m, idx)}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Lower Bracket */}
        {lowerBracket.length > 0 && (
          <div>
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Lower Bracket</h4>
            <div className="flex flex-wrap gap-4">
              {lowerBracket.map((m) => {
                const idx = tournament.playoffMatches.findIndex(x => x.id === m.id);
                return (
                  <div key={m.id} className="w-48">
                    {renderMatch(m, idx)}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Grand Final */}
        {grandFinal.length > 0 && (
          <div>
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Grand Final</h4>
            <div className="flex flex-wrap gap-4">
              {grandFinal.map((m) => {
                const idx = tournament.playoffMatches.findIndex(x => x.id === m.id);
                return (
                  <div key={m.id} className="w-64">
                    {renderMatch(m, idx)}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
