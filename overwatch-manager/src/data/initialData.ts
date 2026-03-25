import { Player, Team } from '../types';

export const INITIAL_TEAMS: Team[] = [
  // NA
  { id: 't1', name: 'Titanium Eagles', league: 'NA', isPlayer: true, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't2', name: 'Dallas Fuel', league: 'NA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't3', name: 'San Francisco Shock', league: 'NA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't4', name: 'Toronto Defiant', league: 'NA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't25', name: 'Los Angeles Gladiators', league: 'NA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't26', name: 'Atlanta Reign', league: 'NA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't27', name: 'Houston Outlaws', league: 'NA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't28', name: 'Boston Uprising', league: 'NA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  // EMEA
  { id: 't5', name: 'London Spitfire', league: 'EMEA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't6', name: 'Paris Eternal', league: 'EMEA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't7', name: 'Twisted Minds', league: 'EMEA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't8', name: 'Spacestation', league: 'EMEA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't29', name: 'ENCE', league: 'EMEA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't30', name: 'Team Peps', league: 'EMEA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't31', name: 'Aww Yeah', league: 'EMEA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't32', name: 'Ex Oblivione', league: 'EMEA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  // CHINA
  { id: 't9', name: 'Shanghai Dragons', league: 'CHINA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't10', name: 'Hangzhou Spark', league: 'CHINA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't11', name: 'Chengdu Hunters', league: 'CHINA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't12', name: 'Guangzhou Charge', league: 'CHINA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't33', name: 'Team CC', league: 'CHINA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't34', name: 'Bilibili Gaming', league: 'CHINA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't35', name: 'T1w', league: 'CHINA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't36', name: 'LGE.Huya', league: 'CHINA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  // KOREA
  { id: 't13', name: 'Seoul Dynasty', league: 'KOREA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't14', name: 'Seoul Infernal', league: 'KOREA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't15', name: 'Runaway', league: 'KOREA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't16', name: 'WGS Phoenix', league: 'KOREA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't37', name: 'O2 Blast', league: 'KOREA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't38', name: 'Element Mystic', league: 'KOREA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't39', name: 'Gen.G', league: 'KOREA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't40', name: 'T1', league: 'KOREA', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  // JAPAN
  { id: 't17', name: 'ZETA DIVISION', league: 'JAPAN', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't18', name: 'VARREL', league: 'JAPAN', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't19', name: 'REJECT', league: 'JAPAN', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't20', name: 'Fennel', league: 'JAPAN', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't41', name: 'NORTHEPTION', league: 'JAPAN', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't42', name: 'IGZIST', league: 'JAPAN', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't43', name: 'Crest Gaming', league: 'JAPAN', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't44', name: 'Sengoku Gaming', league: 'JAPAN', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  // PACIFIC
  { id: 't21', name: 'Talon Esports', league: 'PACIFIC', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't22', name: 'Bleed Esports', league: 'PACIFIC', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't23', name: 'Paper Rex', league: 'PACIFIC', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't24', name: 'DAF', league: 'PACIFIC', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't45', name: 'Dire Wolves', league: 'PACIFIC', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't46', name: 'Ground Zero Gaming', league: 'PACIFIC', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't47', name: 'Mindfreak', league: 'PACIFIC', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
  { id: 't48', name: 'Kanga Esports', league: 'PACIFIC', isPlayer: false, points: 0, wins: 0, losses: 0, draws: 0, matchesPlayed: 0, circuitPoints: 0, mapDiff: 0 },
];

export const INITIAL_PLAYERS: Player[] = [
  // Player's initial team
  { id: 'p1', name: 'Super', role: 'Tank', overall: 85, price: 500000, teamId: 't1', isStarter: true, accuracy: 72, healing: 15, ultCharge: 88 },
  { id: 'p2', name: 'Proper', role: 'Damage', overall: 92, price: 800000, teamId: 't1', isStarter: true, accuracy: 94, healing: 10, ultCharge: 90 },
  { id: 'p3', name: 'Lip', role: 'Damage', overall: 90, price: 750000, teamId: 't1', isStarter: true, accuracy: 92, healing: 12, ultCharge: 85 },
  { id: 'p4', name: 'Viol2t', role: 'Support', overall: 88, price: 600000, teamId: 't1', isStarter: true, accuracy: 80, healing: 92, ultCharge: 89 },
  { id: 'p5', name: 'Chiyo', role: 'Support', overall: 86, price: 550000, teamId: 't1', isStarter: true, accuracy: 75, healing: 95, ultCharge: 84 },
  { id: 'p6', name: 'Smurf', role: 'Tank', overall: 89, price: 650000, teamId: 't1', isStarter: false, accuracy: 78, healing: 10, ultCharge: 91 },
  
  // Free Agents
  { id: 'f1', name: 'Fearless', role: 'Tank', overall: 87, price: 550000, teamId: null, isStarter: false, accuracy: 74, healing: 12, ultCharge: 86 },
  { id: 'f2', name: 'Leave', role: 'Damage', overall: 89, price: 700000, teamId: null, isStarter: false, accuracy: 88, healing: 15, ultCharge: 92 },
  { id: 'f3', name: 'Shu', role: 'Support', overall: 88, price: 650000, teamId: null, isStarter: false, accuracy: 82, healing: 89, ultCharge: 87 },
  { id: 'f4', name: 'Kevster', role: 'Damage', overall: 91, price: 850000, teamId: null, isStarter: false, accuracy: 90, healing: 10, ultCharge: 93 },
  { id: 'f5', name: 'Hanbin', role: 'Tank', overall: 90, price: 750000, teamId: null, isStarter: false, accuracy: 80, healing: 14, ultCharge: 94 },
  { id: 'f6', name: 'Fielder', role: 'Support', overall: 87, price: 600000, teamId: null, isStarter: false, accuracy: 76, healing: 96, ultCharge: 85 },
  { id: 'f7', name: 'Profit', role: 'Damage', overall: 93, price: 900000, teamId: null, isStarter: false, accuracy: 95, healing: 11, ultCharge: 96 },
  { id: 'f8', name: 'Guxue', role: 'Tank', overall: 86, price: 500000, teamId: null, isStarter: false, accuracy: 75, healing: 10, ultCharge: 88 },
  { id: 'f9', name: 'Mmonk', role: 'Support', overall: 84, price: 400000, teamId: null, isStarter: false, accuracy: 79, healing: 85, ultCharge: 82 },
  { id: 'f10', name: 'Sparkle', role: 'Damage', overall: 88, price: 650000, teamId: null, isStarter: false, accuracy: 85, healing: 12, ultCharge: 90 },
  
  // AI Teams (Simplified, just giving them a high overall average for simulation)
  { id: 'a1', name: 'Void', role: 'Tank', overall: 88, price: 600000, teamId: 't2', isStarter: true, accuracy: 77, healing: 11, ultCharge: 89 },
  { id: 'a2', name: 'Fits', role: 'Damage', overall: 85, price: 500000, teamId: 't2', isStarter: true, accuracy: 84, healing: 10, ultCharge: 83 },
  { id: 'a3', name: 'Stalk3r', role: 'Damage', overall: 87, price: 550000, teamId: 't2', isStarter: true, accuracy: 86, healing: 12, ultCharge: 86 },
  { id: 'a4', name: 'Creative', role: 'Support', overall: 84, price: 450000, teamId: 't2', isStarter: true, accuracy: 74, healing: 88, ultCharge: 81 },
  { id: 'a5', name: 'Vindaim', role: 'Support', overall: 86, price: 500000, teamId: 't2', isStarter: true, accuracy: 76, healing: 90, ultCharge: 85 },
];
