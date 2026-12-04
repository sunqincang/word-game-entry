// A small seeded random source (xorshift32): the same seed deals the same
// letters in the same cells, which is what makes the screenshot scenes
// repeatable. The seed is a 32-bit integer; zero is swapped for one.

export function makeRandom(seed) {
  let s = (seed | 0) || 1;
  return function next() {
    s ^= (s << 13) & 0xffffffff;
    s ^= s >>> 17;
    s ^= (s << 5) & 0xffffffff;
    s >>>= 0;
    return s / 4294967296;
  };
}

// Pick an integer in [0, count) from the random source.
export function pickInt(random, count) {
  return Math.floor(random() * count);
}

// Pick one element of an array at random.
export function pickOne(random, list) {
  return list[pickInt(random, list.length)];
}
