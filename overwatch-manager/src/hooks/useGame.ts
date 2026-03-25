import { useState, useCallback } from 'react';
import { GameState, Player, Team, MatchResult, ActiveTournament, TourneyResult } from '../types';
import { INITIAL_PLAYERS, INITIAL_TEAMS } from '../data/initialData';
import { buildChampionsClash, buildWorldFinals, buildLeaguePlayoffs, simMatch, transitionToPlayoffs } from '../utils/tournamentEngine';

const ROUND_ROBIN_8 = [
  [[0,7], [1,6], [2,5], [3,4]],
  [[0,6], [7,5], [1,4], [2,3]],
  [[0,5], [6,4], [7,3], [1,2]],
  [[0,4], [5,3], [6,2], [7,1]],
  [[0,3], [4,2], [5,1], [6,7]],
  [[0,2], [3,1], [4,7], [5,6]],
  [[0,1], [2,7], [3,6], [4,5]]
];

export function useGame() {
  const [gameState, setGameState] = useState<GameState>({
    week: 1,
    budget: 2000000,
    players: INITIAL_PLAYERS,
    teams: INITIAL_TEAMS,
    matchHistory: [],
    activeTournamentResult: null,
    activeTournament: null,
    tournamentResults: [],
  });

  const playerTeam = gameState.teams.find((t) => t.isPlayer)!;

  const buyPlayer = useCallback((playerId: string) => {
    setGameState((prev) => {
      const player = prev.players.find((p) => p.id === playerId);
      if (!player || player.teamId === playerTeam.id || prev.budget < player.price) {
        return prev;
      }

      return {
        ...prev,
        budget: prev.budget - player.price,
        players: prev.players.map((p) =>
          p.id === playerId ? { ...p, teamId: playerTeam.id, isStarter: false } : p
        ),
      };
    });
  }, [playerTeam.id]);

  const sellPlayer = useCallback((playerId: string) => {
    setGameState((prev) => {
      const player = prev.players.find((p) => p.id === playerId);
      if (!player || player.teamId !== playerTeam.id) {
        return prev;
      }

      return {
        ...prev,
        budget: prev.budget + Math.floor(player.price * 0.8), // Sell for 80% value
        players: prev.players.map((p) =>
          p.id === playerId ? { ...p, teamId: null, isStarter: false } : p
        ),
      };
    });
  }, [playerTeam.id]);

  const toggleStarter = useCallback((playerId: string) => {
    setGameState((prev) => {
      const player = prev.players.find((p) => p.id === playerId);
      if (!player || player.teamId !== playerTeam.id) return prev;

      const myPlayers = prev.players.filter((p) => p.teamId === playerTeam.id);
      const currentlyStarting = myPlayers.filter((p) => p.isStarter && p.role === player.role);

      let newPlayers = [...prev.players];

      if (player.isStarter) {
        // Just bench them
        newPlayers = newPlayers.map((p) => (p.id === playerId ? { ...p, isStarter: false } : p));
      } else {
        // Enforce limits: 1 Tank, 2 Damage, 2 Support
        const limit = player.role === 'Tank' ? 1 : 2;
        if (currentlyStarting.length >= limit) {
          // Bench the first one found to make room
          const toBench = currentlyStarting[0];
          newPlayers = newPlayers.map((p) => (p.id === toBench.id ? { ...p, isStarter: false } : p));
        }
        // Start the new player
        newPlayers = newPlayers.map((p) => (p.id === playerId ? { ...p, isStarter: true } : p));
      }

      return { ...prev, players: newPlayers };
    });
  }, [playerTeam.id]);

  const clearTournamentResult = useCallback(() => {
    setGameState(prev => ({ ...prev, activeTournamentResult: null }));
  }, []);

  const startLeaguePlayoffs = useCallback((league: string) => {
    setGameState(prev => {
      const tourney = buildLeaguePlayoffs(prev.teams, league);
      return { ...prev, activeTournament: tourney };
    });
  }, []);

  const startChampionsClash = useCallback(() => {
    setGameState(prev => {
      const tourney = buildChampionsClash(prev.teams, prev.players, 'Champions Clash');
      return { ...prev, activeTournament: tourney };
    });
  }, []);

  const startMidseason = useCallback(() => {
    setGameState(prev => {
      const tourney = buildChampionsClash(prev.teams, prev.players, 'Midseason Championship');
      return { ...prev, activeTournament: tourney };
    });
  }, []);

  const startWorldFinals = useCallback(() => {
    setGameState(prev => {
      const tourney = buildWorldFinals(prev.teams);
      return { ...prev, activeTournament: tourney };
    });
  }, []);

  const simulateNextTournamentMatch = useCallback(() => {
    setGameState(prev => {
      if (!prev.activeTournament || prev.activeTournament.stage === 'FINISHED') return prev;
      
      const tourney = JSON.parse(JSON.stringify(prev.activeTournament)) as ActiveTournament;
      
      const isGroupStage = tourney.stage === 'GROUP_STAGE';
      const matchDef = isGroupStage 
        ? tourney.groupMatches![tourney.currentMatchIndex]
        : tourney.playoffMatches[tourney.currentMatchIndex];
      
      const resolveTeamId = (tId: string | { ref: string; type: 'winner' | 'loser' }): string => {
        if (typeof tId === 'string') return tId;
        const refMatch = tourney.playoffMatches.find(m => m.id === tId.ref);
        if (!refMatch || !refMatch.result) throw new Error(`Match ref ${tId.ref} not finished`);
        return tId.type === 'winner' ? refMatch.result.winnerId : refMatch.result.loserId;
      };

      const t1Id = resolveTeamId(matchDef.t1Id);
      const t2Id = resolveTeamId(matchDef.t2Id);

      const t1 = prev.teams.find(t => t.id === t1Id)!;
      const t2 = prev.teams.find(t => t.id === t2Id)!;

      const myTeam = prev.teams.find(t => t.isPlayer)!;
      if (t1.id === myTeam.id || t2.id === myTeam.id) {
        const myPlayers = prev.players.filter(p => p.teamId === myTeam.id && p.isStarter);
        const tanks = myPlayers.filter(p => p.role === 'Tank').length;
        const dps = myPlayers.filter(p => p.role === 'Damage').length;
        const supports = myPlayers.filter(p => p.role === 'Support').length;

        if (tanks !== 1 || dps !== 2 || supports !== 2) {
          alert("Invalid starting roster! You need exactly 1 Tank, 2 Damage, and 2 Support.");
          return prev;
        }
      }

      const res = simMatch(t1, t2, prev.players, matchDef.isBo7);

      matchDef.result = {
        winnerId: res.winner.id,
        loserId: res.loser.id,
        score: res.score,
        s1: res.s1,
        s2: res.s2
      };

      tourney.logs.push(`${matchDef.name}: ${t1.name} vs ${t2.name} -> ${res.winner.name} wins ${res.score}`);

      if (matchDef.loserPlacement) {
        tourney.placements.push({ teamId: res.loser.id, ...matchDef.loserPlacement });
      }
      if (matchDef.winnerPlacement) {
        tourney.placements.push({ teamId: res.winner.id, ...matchDef.winnerPlacement });
        tourney.champion = res.winner;
        tourney.runnerUp = res.loser;
      }

      tourney.currentMatchIndex++;

      if (isGroupStage && tourney.currentMatchIndex >= tourney.groupMatches!.length) {
        transitionToPlayoffs(tourney, prev.teams);
      } else if (!isGroupStage && tourney.currentMatchIndex >= tourney.playoffMatches.length) {
        tourney.stage = 'FINISHED';
      }

      return { ...prev, activeTournament: tourney };
    });
  }, []);

  const finishTournament = useCallback(() => {
    setGameState(prev => {
      if (!prev.activeTournament || prev.activeTournament.stage !== 'FINISHED') return prev;
      
      const tourney = prev.activeTournament;
      const newTeams = prev.teams.map(t => ({ ...t }));
      
      tourney.placements.forEach(p => {
        const t = newTeams.find(team => team.id === p.teamId);
        if (t) t.circuitPoints += p.points;
      });

      const result: TourneyResult = {
        name: tourney.name,
        champion: tourney.champion!,
        runnerUp: tourney.runnerUp!,
        logs: tourney.logs,
        placements: tourney.placements,
        playoffMatches: tourney.playoffMatches,
        groupMatches: tourney.groupMatches,
        groups: tourney.groups
      };

      const newResults = [...prev.tournamentResults, result];

      // If this is a League Playoff, auto-simulate the other 5 leagues
      if (tourney.name.includes('Playoffs')) {
        const leagues = ['NA', 'EMEA', 'CHINA', 'KOREA', 'JAPAN', 'PACIFIC'];
        leagues.forEach(league => {
          if (league !== playerTeam.league) {
            const otherTourney = buildLeaguePlayoffs(newTeams, league);
            // Auto-simulate all matches
            otherTourney.playoffMatches.forEach(matchDef => {
              const resolveTeamId = (tId: string | { ref: string; type: 'winner' | 'loser' }): string => {
                if (typeof tId === 'string') return tId;
                const refMatch = otherTourney.playoffMatches.find(m => m.id === tId.ref);
                return tId.type === 'winner' ? refMatch.result!.winnerId : refMatch.result!.loserId;
              };
              const t1 = newTeams.find(t => t.id === resolveTeamId(matchDef.t1Id))!;
              const t2 = newTeams.find(t => t.id === resolveTeamId(matchDef.t2Id))!;
              const res = simMatch(t1, t2, prev.players, matchDef.isBo7);
              matchDef.result = { winnerId: res.winner.id, loserId: res.loser.id, score: res.score, s1: res.s1, s2: res.s2 };
              
              if (matchDef.loserPlacement) {
                otherTourney.placements.push({ teamId: res.loser.id, ...matchDef.loserPlacement });
                const t = newTeams.find(team => team.id === res.loser.id);
                if (t) t.circuitPoints += matchDef.loserPlacement.points;
              }
              if (matchDef.winnerPlacement) {
                otherTourney.placements.push({ teamId: res.winner.id, ...matchDef.winnerPlacement });
                otherTourney.champion = res.winner;
                otherTourney.runnerUp = res.loser;
                const t = newTeams.find(team => team.id === res.winner.id);
                if (t) t.circuitPoints += matchDef.winnerPlacement.points;
              }
            });
            newResults.push({
              name: otherTourney.name,
              champion: otherTourney.champion!,
              runnerUp: otherTourney.runnerUp!,
              logs: [],
              placements: otherTourney.placements,
              playoffMatches: otherTourney.playoffMatches
            });
          }
        });
      }

      return {
        ...prev,
        teams: newTeams,
        tournamentResults: newResults,
        activeTournamentResult: result,
        activeTournament: null,
      };
    });
  }, [playerTeam.league]);

  const simulateMatch = useCallback(() => {
    setGameState((prev) => {
      const myTeam = prev.teams.find((t) => t.isPlayer)!;
      const myPlayers = prev.players.filter((p) => p.teamId === myTeam.id && p.isStarter);
      
      // Validate roster
      const tanks = myPlayers.filter(p => p.role === 'Tank').length;
      const dps = myPlayers.filter(p => p.role === 'Damage').length;
      const supports = myPlayers.filter(p => p.role === 'Support').length;

      if (tanks !== 1 || dps !== 2 || supports !== 2) {
        alert("Invalid starting roster! You need exactly 1 Tank, 2 Damage, and 2 Support.");
        return prev;
      }

      const newTeams = prev.teams.map(t => ({ ...t }));
      const newMatchHistory = [...prev.matchHistory];

      const stageWeek = (prev.week - 1) % 16;
      const round = stageWeek % 7;
      const pairings = ROUND_ROBIN_8[round];

      const leagues = ['NA', 'EMEA', 'CHINA', 'KOREA', 'JAPAN', 'PACIFIC'];
      
      leagues.forEach(league => {
        const leagueTeams = newTeams.filter(t => t.league === league).sort((a, b) => a.id.localeCompare(b.id));
        
        pairings.forEach(([i, j]) => {
          const t1 = leagueTeams[i];
          const t2 = leagueTeams[j];
          
          const res = simMatch(t1, t2, prev.players, false);
          
          const winner = newTeams.find(t => t.id === res.winner.id)!;
          const loser = newTeams.find(t => t.id === res.loser.id)!;
          
          winner.wins += 1;
          winner.points += 1;
          winner.matchesPlayed += 1;
          winner.mapDiff += Math.abs(res.s1 - res.s2);
          
          loser.losses += 1;
          loser.matchesPlayed += 1;
          loser.mapDiff -= Math.abs(res.s1 - res.s2);

          if (t1.id === myTeam.id || t2.id === myTeam.id) {
            newMatchHistory.unshift({
              week: prev.week,
              homeTeamId: t1.id,
              awayTeamId: t2.id,
              homeScore: t1.id === res.winner.id ? Math.max(res.s1, res.s2) : Math.min(res.s1, res.s2),
              awayScore: t2.id === res.winner.id ? Math.max(res.s1, res.s2) : Math.min(res.s1, res.s2),
              logs: [`${res.winner.name} wins ${res.score}`],
            });
          }
        });
      });

      return {
        ...prev,
        week: prev.week + 1,
        teams: newTeams,
        matchHistory: newMatchHistory,
      };
    });
  }, []);

  const advanceWeek = useCallback(() => {
    setGameState(prev => ({ ...prev, week: prev.week + 1 }));
  }, []);

  return {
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
    advanceWeek,
  };
}
