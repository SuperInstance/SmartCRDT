/**
 * Modular arithmetic for the Paillier cryptosystem
 */

/**
 * Computes (base^exp) mod mod, four bits of the exponent at a time
 *
 * Not constant-time: do not use it where an attacker can measure how long it takes.
 *
 * @throws RangeError for a negative exponent, which has no answer without an inverse
 */
export function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  if (exp < 0n) {
    throw new RangeError("modPow needs an exponent of zero or more");
  }

  const powers = [1n % mod];
  for (let i = 1; i < 16; i++) {
    powers.push((powers[i - 1] * (base % mod)) % mod);
  }

  let result = powers[0];
  for (const digit of exp.toString(16)) {
    for (let i = 0; i < 4; i++) {
      result = (result * result) % mod;
    }
    const power = parseInt(digit, 16);
    if (power) {
      result = (result * powers[power]) % mod;
    }
  }
  return result;
}

/** The remainder of x that lies in [0, n), also for a negative x */
export function modulo(x: bigint, n: bigint): bigint {
  const remainder = x % n;
  return remainder < 0n ? remainder + n : remainder;
}
