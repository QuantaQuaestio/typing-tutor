// src/data/snippets.js
const snippets = [
  // 1) GCD (Euclid)
  `function g(a, b) {
  while (b) [a, b] = [b, a % b];
  return a;
}`,
  // 2) Binary search — iterative
  `function bs(a, t) {
  let l = 0, r = a.length - 1;
  while (l <= r) {
    const m = (l + r) >> 1;
    if (a[m] < t) l = m + 1;
    else if (a[m] > t) r = m - 1;
    else return m;
  }
  return -1;
}`,
  // 3) Popcount (Brian Kernighan) — bit hack
  `function pc(n) {
  let c = 0;
  while (n) { n &= n - 1; c++; }
  return c;
}`,
  // 4) DSU find (path compression) — adds ?: and ===
  `function find(p, i) {
  return (p[i] = p[i] === i ? i : find(p, p[i]));
}`,
  // 5) Single number (XOR fold) — adds ^
  `function single(a) {
  let x = 0;
  for (const v of a) x ^= v;
  return x;
}`,
  // 6) Reverse integer — adds * / | (floor via |0)
  `function rev(n) {
  let r = 0;
  while (n) { r = r * 10 + n % 10; n = (n / 10) | 0; }
  return r;
}`,
  // 7) Split on whitespace — adds regex /\\s+/
  `function words(s) {
  return s.trim().split(/\\s+/);
}`,
  // 8) Template literal — adds \` and \${}
  `function greet(n) {
  return \`hi \${n}\`;
}`,
  // 9) Fast power (mod exp)
  `function p(base, exp, mod) {
  let res = 1;
  base %= mod;
  while (exp) {
    if (exp & 1) res = (res * base) % mod;
    base = (base * base) % mod;
    exp >>= 1;
  }
  return res;
}`,

  // 10) Kadane (max subarray)
  `function kad(a) {
  let best = a[0], sum = 0;
  for (const x of a) {
    sum = Math.max(x, sum + x);
    best = Math.max(best, sum);
  }
  return best;
}`,

  // 11) Two-sum (sorted) — two pointers
  `function two(a, t) {
  let i = 0, j = a.length - 1;
  while (i < j) {
    const s = a[i] + a[j];
    if (s === t) return [i, j];
    if (s < t) i++;
    else j--;
  }
}`,

  // 12) Palindrome check
  `function isP(s) {
  s = s.replace(/\\W/g, '').toLowerCase();
  return s === [...s].reverse().join('');
}`,
];

export default snippets;
