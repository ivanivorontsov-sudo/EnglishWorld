const EXPANSIONS: [RegExp, string][] = [
  [/\bcan't\b/g, "can not"],
  [/\bcannot\b/g, "can not"],
  [/\bwon't\b/g, "will not"],
  [/\bdon't\b/g, "do not"],
  [/\bdoesn't\b/g, "does not"],
  [/\bdidn't\b/g, "did not"],
  [/\bisn't\b/g, "is not"],
  [/\baren't\b/g, "are not"],
  [/\bwasn't\b/g, "was not"],
  [/\bweren't\b/g, "were not"],
  [/\bhaven't\b/g, "have not"],
  [/\bhasn't\b/g, "has not"],
  [/\bi'm\b/g, "i am"],
  [/\bi'd\b/g, "i would"],
  [/\bi've\b/g, "i have"],
  [/\bi'll\b/g, "i will"],
  [/\byou're\b/g, "you are"],
  [/\byou'll\b/g, "you will"],
  [/\bwe're\b/g, "we are"],
  [/\bwe'll\b/g, "we will"],
  [/\bthey're\b/g, "they are"],
  [/\bit's\b/g, "it is"],
  [/\bthat's\b/g, "that is"],
  [/\bwhat's\b/g, "what is"],
  [/\bwhere's\b/g, "where is"],
  [/\bthere's\b/g, "there is"],
  [/\blet's\b/g, "let us"],
];

const EXTRA = new Set(["please"]);

export function normalize(input: string): string {
  let text = input.toLowerCase().replace(/[’‘ʼ`]/g, "'");
  for (const [pattern, to] of EXPANSIONS) text = text.replace(pattern, to);
  return text.replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function tokens(value: string): string[] {
  return value.split(" ").filter(Boolean);
}

function sameEnough(got: string, target: string): boolean {
  if (!got || !target) return false;
  if (got === target) return true;
  const pool = tokens(got);
  for (const token of tokens(target)) {
    const index = pool.findIndex((item) => item === token);
    if (index === -1) return false;
    pool.splice(index, 1);
  }
  return pool.every((token) => EXTRA.has(token));
}

export function isMatch(user: string, answer: string, accept: string[] = []): boolean {
  const got = normalize(user);
  if (!got) return false;
  return [answer, ...accept].some((variant) => sameEnough(got, normalize(variant)));
}

export function containsPhrase(user: string, phrase: string): boolean {
  const got = normalize(user);
  const need = normalize(phrase);
  if (!got || !need) return false;
  return ` ${got} `.includes(` ${need} `);
}
