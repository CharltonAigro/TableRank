// Glicko-2 rating system (Mark Glickman, http://www.glicko.net/glicko/glicko2.pdf)
// Each confirmed match is treated as its own one-game rating period.

const SCALE = 173.7178;
const TAU = 0.5; // system volatility constraint, typical range 0.3-1.2
const EPSILON = 0.000001;

export const GLICKO2_DEFAULTS = {
  rating: 1500,
  rd: 350,
  volatility: 0.06,
};

function toGlicko2Scale(rating, rd) {
  return { mu: (rating - GLICKO2_DEFAULTS.rating) / SCALE, phi: rd / SCALE };
}

function fromGlicko2Scale(mu, phi) {
  return { rating: mu * SCALE + GLICKO2_DEFAULTS.rating, rd: phi * SCALE };
}

function g(phi) {
  return 1 / Math.sqrt(1 + (3 * phi * phi) / (Math.PI * Math.PI));
}

function expectedScore(mu, muOpponent, phiOpponent) {
  return 1 / (1 + Math.exp(-g(phiOpponent) * (mu - muOpponent)));
}

function solveNewVolatility(phi, delta, v, sigma) {
  const a = Math.log(sigma * sigma);
  const phiSq = phi * phi;
  const deltaSq = delta * delta;

  const f = (x) => {
    const ex = Math.exp(x);
    const num = ex * (deltaSq - phiSq - v - ex);
    const den = 2 * (phiSq + v + ex) ** 2;
    return num / den - (x - a) / (TAU * TAU);
  };

  let A = a;
  let B;
  if (deltaSq > phiSq + v) {
    B = Math.log(deltaSq - phiSq - v);
  } else {
    let k = 1;
    while (f(a - k * TAU) < 0) k += 1;
    B = a - k * TAU;
  }

  let fA = f(A);
  let fB = f(B);
  while (Math.abs(B - A) > EPSILON) {
    const C = A + ((A - B) * fA) / (fB - fA);
    const fC = f(C);
    if (fC * fB < 0) {
      A = B;
      fA = fB;
    } else {
      fA /= 2;
    }
    B = C;
    fB = fC;
  }

  return Math.exp(A / 2);
}

// player/opponent: { rating, rd, volatility }, score: 1 (win) or 0 (loss)
function updateSingleMatch(player, opponent, score) {
  const { mu, phi } = toGlicko2Scale(player.rating, player.rd);
  const { mu: muOpp, phi: phiOpp } = toGlicko2Scale(opponent.rating, opponent.rd);

  const gPhiOpp = g(phiOpp);
  const e = expectedScore(mu, muOpp, phiOpp);

  const v = 1 / (gPhiOpp * gPhiOpp * e * (1 - e));
  const delta = v * gPhiOpp * (score - e);

  const newVolatility = solveNewVolatility(phi, delta, v, player.volatility);

  const phiStar = Math.sqrt(phi * phi + newVolatility * newVolatility);
  const newPhi = 1 / Math.sqrt(1 / (phiStar * phiStar) + 1 / v);
  const newMu = mu + newPhi * newPhi * gPhiOpp * (score - e);

  const { rating, rd } = fromGlicko2Scale(newMu, newPhi);
  return { rating, rd, volatility: newVolatility };
}

// outcome: 'A' or 'B' — id of the winning side
export function applyMatchResult(playerA, playerB, outcome) {
  const scoreA = outcome === 'A' ? 1 : 0;
  const scoreB = outcome === 'A' ? 0 : 1;

  return {
    a: updateSingleMatch(playerA, playerB, scoreA),
    b: updateSingleMatch(playerB, playerA, scoreB),
  };
}
