import { Team, Player, TourneyResult, ActiveTournament, PlayoffMatchDef } from '../types';

function getTeamOvr(team: Team, players: Player[]): number {
  const roster = players.filter(p => p.teamId === team.id && p.isStarter);
  if (roster.length === 5) {
    return roster.reduce((sum, p) => sum + p.overall, 0) / 5;
  }
  return 70; // Penalty for invalid roster
}

export function simMatch(t1: Team, t2: Team, players: Player[], isBo7: boolean = false) {
  const o1 = getTeamOvr(t1, players);
  const o2 = getTeamOvr(t2, players);
  let s1 = 0, s2 = 0;
  const needed = isBo7 ? 4 : 3;
  while (s1 < needed && s2 < needed) {
    if (o1 + Math.random() * 20 > o2 + Math.random() * 20) s1++;
    else s2++;
  }
  const winnerScore = Math.max(s1, s2);
  const loserScore = Math.min(s1, s2);
  return { winner: s1 > s2 ? t1 : t2, loser: s1 > s2 ? t2 : t1, score: `${winnerScore}-${loserScore}`, s1, s2 };
}

export function buildLeaguePlayoffs(teams: Team[], league: string): ActiveTournament {
  const leagueTeams = teams.filter(t => t.league === league).sort((a, b) => b.points - a.points || b.wins - a.wins);
  const top4 = leagueTeams.slice(0, 4);
  
  return {
    name: `${league} Playoffs`,
    stage: 'PLAYOFFS',
    currentMatchIndex: 0,
    logs: [`=== ${league} Playoffs ===`],
    placements: [],
    playoffMatches: [
      { id: 'ub1', name: 'UB SF 1', t1Id: top4[0].id, t2Id: top4[3].id, isBo7: false },
      { id: 'ub2', name: 'UB SF 2', t1Id: top4[1].id, t2Id: top4[2].id, isBo7: false },
      { id: 'ubf', name: 'UB Final', t1Id: { ref: 'ub1', type: 'winner' }, t2Id: { ref: 'ub2', type: 'winner' }, isBo7: false },
      { id: 'lb1', name: 'LB SF', t1Id: { ref: 'ub1', type: 'loser' }, t2Id: { ref: 'ub2', type: 'loser' }, isBo7: false, loserPlacement: { points: 10, placement: '4th' } },
      { id: 'lbf', name: 'LB Final', t1Id: { ref: 'ubf', type: 'loser' }, t2Id: { ref: 'lb1', type: 'winner' }, isBo7: false, loserPlacement: { points: 20, placement: '3rd' } },
      { id: 'gf', name: 'Grand Final', t1Id: { ref: 'ubf', type: 'winner' }, t2Id: { ref: 'lbf', type: 'winner' }, isBo7: true, loserPlacement: { points: 30, placement: '2nd' }, winnerPlacement: { points: 50, placement: 'Champion' } },
    ]
  };
}

export function buildChampionsClash(teams: Team[], players: Player[], name: string): ActiveTournament {
  const logs: string[] = [];
  logs.push(`=== ${name} ===`);
  
  // 1. Qualify
  const leagues = ['NA', 'EMEA', 'CHINA', 'KOREA', 'JAPAN', 'PACIFIC'];
  const qualified: Team[] = [];
  const groupA: Team[] = [];
  const groupB: Team[] = [];

  leagues.forEach(l => {
    const leagueTeams = teams.filter(t => t.league === l).sort((a, b) => b.points - a.points || b.wins - a.wins);
    const top2 = leagueTeams.slice(0, 2);
    qualified.push(...top2);
    // Randomly assign to A and B
    if (Math.random() > 0.5) {
      groupA.push(top2[0]); groupB.push(top2[1]);
    } else {
      groupA.push(top2[1]); groupB.push(top2[0]);
    }
  });

  logs.push(`Qualified Teams: ${qualified.map(t => t.name).join(', ')}`);

  // 2. Group Stage Setup
  const groupMatches: PlayoffMatchDef[] = [];
  
  const setupGroupMatches = (group: Team[], groupName: string) => {
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        groupMatches.push({
          id: `grp_${groupName}_${i}_${j}`,
          name: `Group ${groupName}`,
          t1Id: group[i].id,
          t2Id: group[j].id,
          isBo7: false
        });
      }
    }
  };

  setupGroupMatches(groupA, 'A');
  setupGroupMatches(groupB, 'B');

  return {
    name,
    stage: 'GROUP_STAGE',
    currentMatchIndex: 0,
    logs,
    placements: [],
    groups: [
      { name: 'A', teams: groupA.map(t => t.id) },
      { name: 'B', teams: groupB.map(t => t.id) }
    ],
    groupMatches,
    playoffMatches: [] // Will be populated after group stage
  };
}

export function transitionToPlayoffs(tourney: ActiveTournament, teams: Team[]) {
  if (tourney.stage !== 'GROUP_STAGE' || !tourney.groupMatches || !tourney.groups) return;

  const groupStandings = tourney.groups.map(g => {
    const st = g.teams.map(tId => ({ teamId: tId, wins: 0, losses: 0, mapDiff: 0 }));
    
    // Calculate standings from groupMatches
    const matches = tourney.groupMatches!.filter(m => m.name === `Group ${g.name}`);
    matches.forEach(m => {
      if (!m.result) return;
      const w = st.find(s => s.teamId === m.result!.winnerId)!;
      const l = st.find(s => s.teamId === m.result!.loserId)!;
      w.wins++; l.losses++;
      const diff = Math.abs(m.result!.s1 - m.result!.s2);
      w.mapDiff += diff; l.mapDiff -= diff;
    });

    st.sort((a, b) => b.wins - a.wins || b.mapDiff - a.mapDiff);
    
    tourney.logs.push(`Group ${g.name} Results: ` + st.map(s => {
      const t = teams.find(team => team.id === s.teamId);
      return `${t?.name} (${s.wins}-${s.losses})`;
    }).join(', '));
    
    return st;
  });

  tourney.logs.push(`--- Playoffs ---`);

  if (tourney.name === 'Overwatch World Finals') {
    // 4 groups
    groupStandings.forEach(st => {
      tourney.placements.push({ teamId: st[2].teamId, points: 10, placement: 'Group Stage' });
      tourney.placements.push({ teamId: st[3].teamId, points: 10, placement: 'Group Stage' });
    });

    const a1 = groupStandings[0][0].teamId, a2 = groupStandings[0][1].teamId;
    const b1 = groupStandings[1][0].teamId, b2 = groupStandings[1][1].teamId;
    const c1 = groupStandings[2][0].teamId, c2 = groupStandings[2][1].teamId;
    const d1 = groupStandings[3][0].teamId, d2 = groupStandings[3][1].teamId;

    tourney.playoffMatches = [
      { id: 'm1', name: 'UB QF 1', t1Id: a1, t2Id: d2, isBo7: false },
      { id: 'm2', name: 'UB QF 2', t1Id: b1, t2Id: c2, isBo7: false },
      { id: 'm3', name: 'UB QF 3', t1Id: c1, t2Id: b2, isBo7: false },
      { id: 'm4', name: 'UB QF 4', t1Id: d1, t2Id: a2, isBo7: false },
      { id: 'lbr1_1', name: 'LB R1 1', t1Id: { ref: 'm1', type: 'loser' }, t2Id: { ref: 'm2', type: 'loser' }, isBo7: false, loserPlacement: { points: 20, placement: '7th-8th' } },
      { id: 'lbr1_2', name: 'LB R1 2', t1Id: { ref: 'm3', type: 'loser' }, t2Id: { ref: 'm4', type: 'loser' }, isBo7: false, loserPlacement: { points: 20, placement: '7th-8th' } },
      { id: 'ubsf_1', name: 'UB SF 1', t1Id: { ref: 'm1', type: 'winner' }, t2Id: { ref: 'm2', type: 'winner' }, isBo7: false },
      { id: 'ubsf_2', name: 'UB SF 2', t1Id: { ref: 'm3', type: 'winner' }, t2Id: { ref: 'm4', type: 'winner' }, isBo7: false },
      { id: 'lbr2_1', name: 'LB R2 1', t1Id: { ref: 'ubsf_2', type: 'loser' }, t2Id: { ref: 'lbr1_1', type: 'winner' }, isBo7: false, loserPlacement: { points: 30, placement: '5th-6th' } },
      { id: 'lbr2_2', name: 'LB R2 2', t1Id: { ref: 'ubsf_1', type: 'loser' }, t2Id: { ref: 'lbr1_2', type: 'winner' }, isBo7: false, loserPlacement: { points: 30, placement: '5th-6th' } },
      { id: 'lbr3', name: 'LB R3', t1Id: { ref: 'lbr2_1', type: 'winner' }, t2Id: { ref: 'lbr2_2', type: 'winner' }, isBo7: false, loserPlacement: { points: 40, placement: '4th' } },
      { id: 'ubf', name: 'UB Final', t1Id: { ref: 'ubsf_1', type: 'winner' }, t2Id: { ref: 'ubsf_2', type: 'winner' }, isBo7: false },
      { id: 'lbf', name: 'LB Final', t1Id: { ref: 'ubf', type: 'loser' }, t2Id: { ref: 'lbr3', type: 'winner' }, isBo7: false, loserPlacement: { points: 50, placement: '3rd' } },
      { id: 'gf', name: 'Grand Final', t1Id: { ref: 'ubf', type: 'winner' }, t2Id: { ref: 'lbf', type: 'winner' }, isBo7: true, loserPlacement: { points: 70, placement: '2nd' }, winnerPlacement: { points: 100, placement: 'World Champion' } },
    ];
  } else {
    // Champions Clash (2 groups)
    const stA = groupStandings[0];
    const stB = groupStandings[1];

    [stA[4], stA[5], stB[4], stB[5]].forEach(s => tourney.placements.push({ teamId: s.teamId, points: 10, placement: 'Group Stage' }));

    const a1 = stA[0].teamId, a2 = stA[1].teamId, a3 = stA[2].teamId, a4 = stA[3].teamId;
    const b1 = stB[0].teamId, b2 = stB[1].teamId, b3 = stB[2].teamId, b4 = stB[3].teamId;

    tourney.playoffMatches = [
      { id: 'm1', name: 'UB QF 1', t1Id: a1, t2Id: b4, isBo7: false },
      { id: 'm2', name: 'UB QF 2', t1Id: b2, t2Id: a3, isBo7: false },
      { id: 'm3', name: 'UB QF 3', t1Id: b1, t2Id: a4, isBo7: false },
      { id: 'm4', name: 'UB QF 4', t1Id: a2, t2Id: b3, isBo7: false },
      { id: 'lbr1_1', name: 'LB R1 1', t1Id: { ref: 'm1', type: 'loser' }, t2Id: { ref: 'm2', type: 'loser' }, isBo7: false, loserPlacement: { points: 20, placement: '7th-8th' } },
      { id: 'lbr1_2', name: 'LB R1 2', t1Id: { ref: 'm3', type: 'loser' }, t2Id: { ref: 'm4', type: 'loser' }, isBo7: false, loserPlacement: { points: 20, placement: '7th-8th' } },
      { id: 'ubsf_1', name: 'UB SF 1', t1Id: { ref: 'm1', type: 'winner' }, t2Id: { ref: 'm2', type: 'winner' }, isBo7: false },
      { id: 'ubsf_2', name: 'UB SF 2', t1Id: { ref: 'm3', type: 'winner' }, t2Id: { ref: 'm4', type: 'winner' }, isBo7: false },
      { id: 'lbr2_1', name: 'LB R2 1', t1Id: { ref: 'ubsf_2', type: 'loser' }, t2Id: { ref: 'lbr1_1', type: 'winner' }, isBo7: false, loserPlacement: { points: 30, placement: '5th-6th' } },
      { id: 'lbr2_2', name: 'LB R2 2', t1Id: { ref: 'ubsf_1', type: 'loser' }, t2Id: { ref: 'lbr1_2', type: 'winner' }, isBo7: false, loserPlacement: { points: 30, placement: '5th-6th' } },
      { id: 'lbr3', name: 'LB R3', t1Id: { ref: 'lbr2_1', type: 'winner' }, t2Id: { ref: 'lbr2_2', type: 'winner' }, isBo7: false, loserPlacement: { points: 40, placement: '4th' } },
      { id: 'ubf', name: 'UB Final', t1Id: { ref: 'ubsf_1', type: 'winner' }, t2Id: { ref: 'ubsf_2', type: 'winner' }, isBo7: false },
      { id: 'lbf', name: 'LB Final', t1Id: { ref: 'ubf', type: 'loser' }, t2Id: { ref: 'lbr3', type: 'winner' }, isBo7: false, loserPlacement: { points: 50, placement: '3rd' } },
      { id: 'gf', name: 'Grand Final', t1Id: { ref: 'ubf', type: 'winner' }, t2Id: { ref: 'lbf', type: 'winner' }, isBo7: true, loserPlacement: { points: 70, placement: '2nd' }, winnerPlacement: { points: 100, placement: 'Champion' } },
    ];
  }

  tourney.stage = 'PLAYOFFS';
  tourney.currentMatchIndex = 0;
}

export function buildWorldFinals(teams: Team[]): ActiveTournament {
  const logs: string[] = [];
  logs.push(`=== OVERWATCH WORLD FINALS ===`);
  
  // 1. Qualify
  const sortedByCircuit = [...teams].sort((a, b) => b.circuitPoints - a.circuitPoints);
  const globalTop4 = sortedByCircuit.slice(0, 4);
  const qualified: Team[] = [...globalTop4];
  
  const leagues = ['NA', 'EMEA', 'CHINA', 'KOREA', 'JAPAN', 'PACIFIC'];
  leagues.forEach(l => {
    const leagueTeams = teams.filter(t => t.league === l && !globalTop4.find(gt => gt.id === t.id))
                             .sort((a, b) => b.circuitPoints - a.circuitPoints);
    qualified.push(...leagueTeams.slice(0, 2));
  });

  logs.push(`Qualified Teams: ${qualified.map(t => t.name).join(', ')}`);

  // 2. Draw 4 Groups of 4 (Improved Seeding)
  const shuffled = [...qualified].sort(() => Math.random() - 0.5);
  const groups: Team[][] = [[], [], [], []];
  
  shuffled.forEach(team => {
    let bestGroupIdx = -1;
    let minSameLeagueCount = Infinity;
    
    // Shuffle indices to add randomness among equally good groups
    const groupIndices = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
    
    for (const idx of groupIndices) {
      if (groups[idx].length < 4) {
        const sameLeagueCount = groups[idx].filter(t => t.league === team.league).length;
        if (sameLeagueCount < minSameLeagueCount) {
          minSameLeagueCount = sameLeagueCount;
          bestGroupIdx = idx;
        }
      }
    }
    
    groups[bestGroupIdx].push(team);
  });

  const groupMatches: PlayoffMatchDef[] = [];
  const groupNames = ['A', 'B', 'C', 'D'];
  
  groups.forEach((g, idx) => {
    const groupName = groupNames[idx];
    for (let i = 0; i < g.length; i++) {
      for (let j = i + 1; j < g.length; j++) {
        groupMatches.push({
          id: `grp_${groupName}_${i}_${j}`,
          name: `Group ${groupName}`,
          t1Id: g[i].id,
          t2Id: g[j].id,
          isBo7: false
        });
      }
    }
  });

  return {
    name: 'Overwatch World Finals',
    stage: 'GROUP_STAGE',
    currentMatchIndex: 0,
    logs,
    placements: [],
    groups: groups.map((g, idx) => ({ name: groupNames[idx], teams: g.map(t => t.id) })),
    groupMatches,
    playoffMatches: [] // Will be populated after group stage
  };
}
