import type { GameTier, Language } from '../types';

export interface OneLineChallenge {
  id: string;
  language: Language;
  tier: GameTier;
  actionType: 'boost' | 'jump' | 'slide' | 'dash';
  prompt: string;
  placeholder: string;
  exampleAnswer: string;
  quickChips: string[];
  /** Flexible regexes or normalized exact forms that count as valid one-line code */
  acceptPatterns: RegExp[];
  conceptNote: string;
}

/**
 * Normalizes whitespace around punctuation so beginner spacing variations
 * (e.g. `int x=10;` vs `int x = 10;`) are accepted cleanly.
 */
export function normalizeCodeLine(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\s*([=+\-*/<>!;,(){}.:])\s*/g, '$1')
    .replace(/;+$/, '');
}

export function validateOneLineCode(input: string, challenge: OneLineChallenge): boolean {
  const trimmed = input.trim();
  if (!trimmed) return false;
  const norm = normalizeCodeLine(trimmed);
  const exampleNorm = normalizeCodeLine(challenge.exampleAnswer);
  if (norm.toLowerCase() === exampleNorm.toLowerCase()) return true;
  return challenge.acceptPatterns.some((re) => re.test(trimmed) || re.test(norm));
}

export const ONE_LINE_CHALLENGES: OneLineChallenge[] = [
  // ===================== C++ BEGINNER =====================
  {
    id: 'cpp-beg-1',
    language: 'cpp',
    tier: 'beginner',
    actionType: 'boost',
    prompt: 'Declare an integer speed set to 100',
    placeholder: 'int speed = 100;',
    exampleAnswer: 'int speed = 100;',
    quickChips: ['int speed = 100;', 'string speed = 100;', 'speed == 100;'],
    acceptPatterns: [/^int\s+speed\s*=\s*100\s*;?$/i, /^intspeed=100$/i],
    conceptNote: 'C++ integers use the int keyword.',
  },
  {
    id: 'cpp-beg-2',
    language: 'cpp',
    tier: 'beginner',
    actionType: 'jump',
    prompt: 'Print "GO" using cout',
    placeholder: 'cout << "GO";',
    exampleAnswer: 'cout << "GO";',
    quickChips: ['cout << "GO";', 'cin >> "GO";', 'print("GO");'],
    acceptPatterns: [/^(std::)?cout\s*<<\s*["']GO["'](\s*<<\s*(std::)?endl)?\s*;?$/i],
    conceptNote: 'cout streams text outward using <<.',
  },
  {
    id: 'cpp-beg-3',
    language: 'cpp',
    tier: 'beginner',
    actionType: 'slide',
    prompt: 'Declare a boolean turbo set to true',
    placeholder: 'bool turbo = true;',
    exampleAnswer: 'bool turbo = true;',
    quickChips: ['bool turbo = true;', 'int turbo = true;', 'turbo = "true";'],
    acceptPatterns: [/^bool\s+turbo\s*=\s*true\s*;?$/i],
    conceptNote: 'bool stores true or false values in C++.',
  },
  {
    id: 'cpp-beg-4',
    language: 'cpp',
    tier: 'beginner',
    actionType: 'dash',
    prompt: 'Declare a string hero set to "Kai"',
    placeholder: 'string hero = "Kai";',
    exampleAnswer: 'string hero = "Kai";',
    quickChips: ['string hero = "Kai";', 'char hero = "Kai";', 'int hero = "Kai";'],
    acceptPatterns: [/^(std::)?string\s+hero\s*=\s*"Kai"\s*;?$/i],
    conceptNote: 'std::string stores text sequences in double quotes.',
  },
  {
    id: 'cpp-beg-5',
    language: 'cpp',
    tier: 'beginner',
    actionType: 'boost',
    prompt: 'Increase fuel by 25 using +=',
    placeholder: 'fuel += 25;',
    exampleAnswer: 'fuel += 25;',
    quickChips: ['fuel += 25;', 'fuel == 25;', 'fuel -= 25;'],
    acceptPatterns: [/^fuel\s*\+=\s*25\s*;?$/, /^fuel\s*=\s*fuel\s*\+\s*25\s*;?$/],
    conceptNote: 'Compound assignment += adds to the current variable value.',
  },
  {
    id: 'cpp-beg-6',
    language: 'cpp',
    tier: 'beginner',
    actionType: 'jump',
    prompt: 'Increment gear by 1 using ++',
    placeholder: 'gear++;',
    exampleAnswer: 'gear++;',
    quickChips: ['gear++;', 'gear--;', 'gear == 1;'],
    acceptPatterns: [/^(gear\+\+|\+\+gear|gear\s*\+=\s*1|gear\s*=\s*gear\s*\+\s*1)\s*;?$/],
    conceptNote: 'The ++ operator increments a numeric variable by 1.',
  },

  // ===================== C++ FUNDAMENTALS =====================
  {
    id: 'cpp-fund-1',
    language: 'cpp',
    tier: 'fundamentals',
    actionType: 'boost',
    prompt: 'If fuel > 0, call boost()',
    placeholder: 'if (fuel > 0) boost();',
    exampleAnswer: 'if (fuel > 0) boost();',
    quickChips: ['if (fuel > 0) boost();', 'while (fuel < 0) boost();', 'if fuel > 0: boost()'],
    acceptPatterns: [/^if\s*\(\s*fuel\s*>\s*0\s*\)\s*\{?\s*boost\(\s*\)\s*;?\s*\}?$/],
    conceptNote: 'C++ if statements wrap their boolean condition in parentheses.',
  },
  {
    id: 'cpp-fund-2',
    language: 'cpp',
    tier: 'fundamentals',
    actionType: 'jump',
    prompt: 'Loop i from 0 while i < 3 to call jump()',
    placeholder: 'for (int i = 0; i < 3; i++) jump();',
    exampleAnswer: 'for (int i = 0; i < 3; i++) jump();',
    quickChips: [
      'for (int i = 0; i < 3; i++) jump();',
      'for (i in 3) jump();',
      'if (i < 3) jump();',
    ],
    acceptPatterns: [
      /^for\s*\(\s*int\s+i\s*=\s*0\s*;\s*i\s*<\s*3\s*;\s*(i\+\+|\+\+i)\s*\)\s*\{?\s*jump\(\s*\)\s*;?\s*\}?$/,
    ],
    conceptNote: 'Standard for loops declare initializer, condition, and step.',
  },
  {
    id: 'cpp-fund-3',
    language: 'cpp',
    tier: 'fundamentals',
    actionType: 'slide',
    prompt: 'Append 99 to vector<int> scores',
    placeholder: 'scores.push_back(99);',
    exampleAnswer: 'scores.push_back(99);',
    quickChips: ['scores.push_back(99);', 'scores.append(99);', 'scores.add(99);'],
    acceptPatterns: [/^scores\.push_back\s*\(\s*99\s*\)\s*;?$/],
    conceptNote: 'std::vector appends elements with .push_back().',
  },
  {
    id: 'cpp-fund-4',
    language: 'cpp',
    tier: 'fundamentals',
    actionType: 'dash',
    prompt: 'Declare pointer ptr to the address of speed',
    placeholder: 'int* ptr = &speed;',
    exampleAnswer: 'int* ptr = &speed;',
    quickChips: ['int* ptr = &speed;', 'int ptr = *speed;', 'int& ptr = speed;'],
    acceptPatterns: [/^int\s*\*\s*ptr\s*=\s*&\s*speed\s*;?$/],
    conceptNote: 'The & operator takes the memory address for an int* pointer.',
  },
  {
    id: 'cpp-fund-5',
    language: 'cpp',
    tier: 'fundamentals',
    actionType: 'boost',
    prompt: 'Return x * 2 from a function body',
    placeholder: 'return x * 2;',
    exampleAnswer: 'return x * 2;',
    quickChips: ['return x * 2;', 'cout << x * 2;', 'x * 2;'],
    acceptPatterns: [/^return\s+(x\s*\*\s*2|2\s*\*\s*x)\s*;?$/],
    conceptNote: 'return sends the computed value back to the caller.',
  },

  // ===================== C++ OOP =====================
  {
    id: 'cpp-oop-1',
    language: 'cpp',
    tier: 'oop',
    actionType: 'boost',
    prompt: 'Instantiate a Car object named gt with speed 200',
    placeholder: 'Car gt(200);',
    exampleAnswer: 'Car gt(200);',
    quickChips: ['Car gt(200);', 'new Car gt(200);', 'class gt(200);'],
    acceptPatterns: [/^Car\s+gt\s*\(\s*200\s*\)\s*;?$/, /^Car\s+gt\s*=\s*Car\s*\(\s*200\s*\)\s*;?$/],
    conceptNote: 'In C++, stack objects are constructed with ClassName obj(args);.',
  },
  {
    id: 'cpp-oop-2',
    language: 'cpp',
    tier: 'oop',
    actionType: 'jump',
    prompt: 'Call the ignite() method on object car',
    placeholder: 'car.ignite();',
    exampleAnswer: 'car.ignite();',
    quickChips: ['car.ignite();', 'Car::ignite();', 'ignite(car);'],
    acceptPatterns: [/^car\.ignite\s*\(\s*\)\s*;?$/],
    conceptNote: 'Member methods on object instances use the dot (.) operator.',
  },
  {
    id: 'cpp-oop-3',
    language: 'cpp',
    tier: 'oop',
    actionType: 'slide',
    prompt: 'Define class TurboCar inheriting publicly from Car',
    placeholder: 'class TurboCar : public Car {};',
    exampleAnswer: 'class TurboCar : public Car {};',
    quickChips: [
      'class TurboCar : public Car {};',
      'class TurboCar extends Car {}',
      'struct TurboCar -> Car;',
    ],
    acceptPatterns: [/^class\s+TurboCar\s*:\s*public\s+Car\s*\{\s*\}\s*;?$/],
    conceptNote: 'C++ inheritance uses `: public BaseClass`.',
  },
  {
    id: 'cpp-oop-4',
    language: 'cpp',
    tier: 'oop',
    actionType: 'dash',
    prompt: 'Assign parameter s to member speed using this->',
    placeholder: 'this->speed = s;',
    exampleAnswer: 'this->speed = s;',
    quickChips: ['this->speed = s;', 'this.speed = s;', 'self.speed = s;'],
    acceptPatterns: [/^this\s*->\s*speed\s*=\s*s\s*;?$/],
    conceptNote: 'Inside C++ methods, `this` is a pointer so members use `->`.',
  },
  {
    id: 'cpp-oop-5',
    language: 'cpp',
    tier: 'oop',
    actionType: 'boost',
    prompt: 'Call setter setGear(5) on object racer',
    placeholder: 'racer.setGear(5);',
    exampleAnswer: 'racer.setGear(5);',
    quickChips: ['racer.setGear(5);', 'racer.gear == 5;', 'setGear.racer(5);'],
    acceptPatterns: [/^racer\.setGear\s*\(\s*5\s*\)\s*;?$/],
    conceptNote: 'Encapsulation updates private state through public setter methods.',
  },

  // ===================== JAVASCRIPT BEGINNER =====================
  {
    id: 'js-beg-1',
    language: 'javascript',
    tier: 'beginner',
    actionType: 'boost',
    prompt: 'Declare constant maxSpeed equal to 240',
    placeholder: 'const maxSpeed = 240;',
    exampleAnswer: 'const maxSpeed = 240;',
    quickChips: ['const maxSpeed = 240;', 'int maxSpeed = 240;', 'maxSpeed == 240'],
    acceptPatterns: [/^(const|let)\s+maxSpeed\s*=\s*240\s*;?$/],
    conceptNote: 'Use const in JavaScript for values that will not be reassigned.',
  },
  {
    id: 'js-beg-2',
    language: 'javascript',
    tier: 'beginner',
    actionType: 'jump',
    prompt: 'Log "NITRO" to the console',
    placeholder: 'console.log("NITRO");',
    exampleAnswer: 'console.log("NITRO");',
    quickChips: ['console.log("NITRO");', 'cout << "NITRO";', 'log.console("NITRO")'],
    acceptPatterns: [/^console\.log\s*\(\s*["'`]NITRO["'`]\s*\)\s*;?$/i],
    conceptNote: 'console.log() outputs values in JavaScript.',
  },
  {
    id: 'js-beg-3',
    language: 'javascript',
    tier: 'beginner',
    actionType: 'slide',
    prompt: 'Declare mutable variable coins set to 10',
    placeholder: 'let coins = 10;',
    exampleAnswer: 'let coins = 10;',
    quickChips: ['let coins = 10;', 'int coins = 10;', 'const coins == 10'],
    acceptPatterns: [/^let\s+coins\s*=\s*10\s*;?$/],
    conceptNote: 'let creates a block-scoped variable whose value can change.',
  },
  {
    id: 'js-beg-4',
    language: 'javascript',
    tier: 'beginner',
    actionType: 'dash',
    prompt: 'Double speed and assign it back to speed',
    placeholder: 'speed = speed * 2;',
    exampleAnswer: 'speed = speed * 2;',
    quickChips: ['speed *= 2;', 'speed == speed * 2;', 'speed + 2;'],
    acceptPatterns: [
      /^speed\s*\*=\s*2\s*;?$/,
      /^speed\s*=\s*(speed\s*\*\s*2|2\s*\*\s*speed)\s*;?$/,
    ],
    conceptNote: 'Either speed *= 2 or speed = speed * 2 doubles the value.',
  },
  {
    id: 'js-beg-5',
    language: 'javascript',
    tier: 'beginner',
    actionType: 'boost',
    prompt: 'Check strict equality between gear and 4',
    placeholder: 'gear === 4',
    exampleAnswer: 'gear === 4',
    quickChips: ['gear === 4', 'gear = 4', 'gear !== 4'],
    acceptPatterns: [/^(gear\s*===\s*4|4\s*===\s*gear)\s*;?$/],
    conceptNote: 'Strict equality === checks both value and data type.',
  },

  // ===================== JAVASCRIPT FUNDAMENTALS =====================
  {
    id: 'js-fund-1',
    language: 'javascript',
    tier: 'fundamentals',
    actionType: 'boost',
    prompt: 'If nitro > 0, call boost()',
    placeholder: 'if (nitro > 0) boost();',
    exampleAnswer: 'if (nitro > 0) boost();',
    quickChips: ['if (nitro > 0) boost();', 'if nitro > 0 boost();', 'for (nitro > 0) boost();'],
    acceptPatterns: [/^if\s*\(\s*nitro\s*>\s*0\s*\)\s*\{?\s*boost\(\s*\)\s*;?\s*\}?$/],
    conceptNote: 'Conditionals execute the branch only when the test is truthy.',
  },
  {
    id: 'js-fund-2',
    language: 'javascript',
    tier: 'fundamentals',
    actionType: 'jump',
    prompt: 'Write an arrow function double that returns x * 2',
    placeholder: 'const double = (x) => x * 2;',
    exampleAnswer: 'const double = (x) => x * 2;',
    quickChips: [
      'const double = (x) => x * 2;',
      'function double => x * 2',
      'let double = x -> x * 2;',
    ],
    acceptPatterns: [
      /^(const|let)\s+double\s*=\s*\(?\s*x\s*\)?\s*=>\s*(\{\s*return\s+x\s*\*\s*2\s*;?\s*\}|x\s*\*\s*2|2\s*\*\s*x)\s*;?$/,
    ],
    conceptNote: 'Arrow functions offer concise syntax with implicit returns.',
  },
  {
    id: 'js-fund-3',
    language: 'javascript',
    tier: 'fundamentals',
    actionType: 'slide',
    prompt: 'Append 50 to array laps using push()',
    placeholder: 'laps.push(50);',
    exampleAnswer: 'laps.push(50);',
    quickChips: ['laps.push(50);', 'laps.push_back(50);', 'laps.add(50);'],
    acceptPatterns: [/^laps\.push\s*\(\s*50\s*\)\s*;?$/],
    conceptNote: 'JavaScript arrays add elements at the end with .push().',
  },
  {
    id: 'js-fund-4',
    language: 'javascript',
    tier: 'fundamentals',
    actionType: 'dash',
    prompt: 'Map array nums by multiplying every item n by 3',
    placeholder: 'nums.map((n) => n * 3)',
    exampleAnswer: 'nums.map((n) => n * 3)',
    quickChips: [
      'nums.map((n) => n * 3)',
      'nums.filter((n) => n * 3)',
      'nums.push((n) => n * 3)',
    ],
    acceptPatterns: [/^nums\.map\s*\(\s*\(?\s*n\s*\)?\s*=>\s*(n\s*\*\s*3|3\s*\*\s*n)\s*\)\s*;?$/],
    conceptNote: '.map() returns a new array transforming every element.',
  },
  {
    id: 'js-fund-5',
    language: 'javascript',
    tier: 'fundamentals',
    actionType: 'boost',
    prompt: 'Destructure speed from object car',
    placeholder: 'const { speed } = car;',
    exampleAnswer: 'const { speed } = car;',
    quickChips: ['const { speed } = car;', 'const [speed] = car;', 'let speed = { car };'],
    acceptPatterns: [/^(const|let)\s*\{\s*speed\s*\}\s*=\s*car\s*;?$/],
    conceptNote: 'Object destructuring unpacks named properties cleanly.',
  },

  // ===================== JAVASCRIPT OOP =====================
  {
    id: 'js-oop-1',
    language: 'javascript',
    tier: 'oop',
    actionType: 'boost',
    prompt: 'Create a new Racer instance named bolt with speed 180',
    placeholder: 'const bolt = new Racer(180);',
    exampleAnswer: 'const bolt = new Racer(180);',
    quickChips: [
      'const bolt = new Racer(180);',
      'Racer bolt(180);',
      'const bolt = Racer.create(180);',
    ],
    acceptPatterns: [/^(const|let)\s+bolt\s*=\s*new\s+Racer\s*\(\s*180\s*\)\s*;?$/],
    conceptNote: 'The new keyword invokes a class constructor in JavaScript.',
  },
  {
    id: 'js-oop-2',
    language: 'javascript',
    tier: 'oop',
    actionType: 'jump',
    prompt: 'Call the jump() method on object runner',
    placeholder: 'runner.jump();',
    exampleAnswer: 'runner.jump();',
    quickChips: ['runner.jump();', 'Runner::jump();', 'jump.runner();'],
    acceptPatterns: [/^runner\.jump\s*\(\s*\)\s*;?$/],
    conceptNote: 'Invoke methods on an object instance using dot notation.',
  },
  {
    id: 'js-oop-3',
    language: 'javascript',
    tier: 'oop',
    actionType: 'slide',
    prompt: 'Declare class CyberCar that extends Car',
    placeholder: 'class CyberCar extends Car {}',
    exampleAnswer: 'class CyberCar extends Car {}',
    quickChips: [
      'class CyberCar extends Car {}',
      'class CyberCar : public Car {}',
      'function CyberCar extends Car {}',
    ],
    acceptPatterns: [/^class\s+CyberCar\s+extends\s+Car\s*\{\s*\}\s*;?$/],
    conceptNote: 'ES6 classes inherit behavior using the extends keyword.',
  },
  {
    id: 'js-oop-4',
    language: 'javascript',
    tier: 'oop',
    actionType: 'dash',
    prompt: 'Call super(name) inside a child constructor',
    placeholder: 'super(name);',
    exampleAnswer: 'super(name);',
    quickChips: ['super(name);', 'parent(name);', 'base(name);'],
    acceptPatterns: [/^super\s*\(\s*name\s*\)\s*;?$/],
    conceptNote: 'super() initializes the parent class before accessing this.',
  },
  {
    id: 'js-oop-5',
    language: 'javascript',
    tier: 'oop',
    actionType: 'boost',
    prompt: 'Assign parameter s to this.speed inside a method',
    placeholder: 'this.speed = s;',
    exampleAnswer: 'this.speed = s;',
    quickChips: ['this.speed = s;', 'this->speed = s;', 'self.speed = s;'],
    acceptPatterns: [/^this\.speed\s*=\s*s\s*;?$/],
    conceptNote: 'Inside class methods, `this` refers to the current object instance.',
  },
];

export function getChallengesFor(language: Language, tier: GameTier): OneLineChallenge[] {
  return ONE_LINE_CHALLENGES.filter((c) => c.language === language && c.tier === tier);
}

export function computeNitroSpeed(currentSpeed: number, streak: number): number {
  const boost = 58 + Math.min(40, streak * 8);
  return Math.min(340, Math.round(currentSpeed + boost));
}

export function computeRunnerScoreGain(streak: number, obstacleCleared: boolean): number {
  const base = obstacleCleared ? 120 : 40;
  const mult = Math.min(4, 1 + Math.floor(streak / 2) * 0.5);
  return Math.round(base * mult);
}
