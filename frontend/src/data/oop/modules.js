import { OOP_EXTRA_BLUEPRINTS, OOP_EXTRA_QUESTIONS } from './extraQuestions';
const BASE_OOP_MODULES = [
    {
        id: 'oop-01-fundamentals',
        path: 'oop',
        number: 1,
        title: 'OOP Fundamentals & Paradigm Shift',
        difficulty: 'Easy',
        estimatedMinutes: 20,
        subtopics: [
            'Procedural vs Object-Oriented Programming',
            'Benefits of OOP',
            'Real-world modeling with objects',
        ],
        explanation: 'Procedural programming separates data structures from functions that operate on them. As codebases scale, any function can accidentally corrupt shared state. Object-Oriented Programming bundles state (fields) and behavior (methods) together into self-protecting objects, making large software systems modular, extensible, and aligned with real-world domain entities.',
        definitions: [
            { term: 'Procedural Paradigm', meaning: 'Organizes programs into sequential routines operating on passive data structures.' },
            { term: 'Object-Oriented Paradigm', meaning: 'Organizes software around collaborating objects that encapsulate state and expose clean contracts.' },
        ],
        realWorldExamples: [
            'An e-commerce Order object owns its lineItems, status transitions, and tax calculations in one cohesive boundary.',
            'UI components encapsulate visual state and event handlers independently.',
        ],
        cppExample: `#include <iostream>
#include <string>
using namespace std;

class Order {
    double total = 0;
public:
    void addItem(double price) { if (price > 0) total += price; }
    double getTotal() const { return total; }
};

int main() {
    Order ord;
    ord.addItem(49.50); ord.addItem(20.50);
    cout << "Order Total: $" << ord.getTotal() << "\\n";
    return 0;
}`,
        jsExample: `class Order {
  #total = 0;
  addItem(price) {
    if (price > 0) this.#total += price;
  }
  getTotal() {
    return this.#total;
  }
}
const ord = new Order();
ord.addItem(49.5);
ord.addItem(20.5);
console.log("Order Total: $" + ord.getTotal());`,
        lineByLine: [
            { line: 'double total = 0; / #total = 0;', note: 'Private field cannot be corrupted directly from outside the class.' },
            { line: 'if (price > 0) total += price;', note: 'Domain invariant enforced at the single mutation entry point.' },
        ],
        expectedOutput: 'Order Total: $70',
        commonMistakes: [
            'Creating "anemic" classes with only public fields and zero validation logic.',
            'Over-engineering tiny scripts with unnecessary class hierarchies.',
        ],
        cppVsJsNote: 'C++ uses compile-time static classes with true memory layout; ES6 JS `class` is syntactic sugar over prototype chains with runtime `#private` fields.',
        mcqs: [
            {
                id: 'oop-01-q1',
                question: 'What core problem does OOP solve compared to large procedural codebases?',
                options: [
                    'It eliminates the need for RAM',
                    'It bundles state with the invariants/methods allowed to modify it',
                    'It removes all loops',
                    'It forces global variables',
                ],
                correctIndex: 1,
                explanation: 'Co-locating data and behavior prevents unrelated code from violating domain invariants.',
            },
            {
                id: 'oop-01-q2',
                question: 'Which ES2022 JavaScript syntax enforces true private class fields?',
                options: ['_field', 'private field', '#field', 'const field'],
                correctIndex: 2,
                explanation: 'Leading `#` creates engine-enforced private fields inaccessible outside the class body.',
            },
            {
                id: 'oop-01-q3',
                question: 'What are the four classic pillars of OOP?',
                options: [
                    'Loops, Arrays, Pointers, Recursion',
                    'Encapsulation, Abstraction, Inheritance, Polymorphism',
                    'Compilation, Linking, Execution, Debugging',
                    'HTML, CSS, JS, SQL',
                ],
                correctIndex: 1,
                explanation: 'Encapsulation, Abstraction, Inheritance, and Polymorphism form the four OOP pillars.',
            },
        ],
        exercises: [
            {
                id: 'oop-01-ex1',
                level: 'Short',
                title: 'Bounded Counter Class',
                prompt: 'Build a Counter class with increment(), decrement() (never below 0), and value().',
                expectedOutput: '1',
                hint: 'Guard decrement with `if (count > 0) count--;`.',
                cppSolution: `#include <iostream>
using namespace std;
class Counter {
    int c = 0;
public:
    void inc() { c++; }
    void dec() { if (c > 0) c--; }
    int val() const { return c; }
};
int main() { Counter k; k.dec(); k.inc(); cout << k.val() << "\\n"; return 0; }`,
                jsSolution: `class Counter {
  #c = 0;
  inc() { this.#c++; }
  dec() { if (this.#c > 0) this.#c--; }
  val() { return this.#c; }
}
const k = new Counter(); k.dec(); k.inc(); console.log(k.val());`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'oop-01-ex2',
                level: 'Intermediate',
                title: 'Thermostat Range Guard',
                prompt: 'Design a Thermostat clamping temperatures between 16°C and 30°C.',
                expectedOutput: '30',
                hint: 'Use Math.min/Math.max inside setTemp().',
                cppSolution: `#include <iostream>
#include <algorithm>
using namespace std;
class Thermostat {
    int t = 22;
public:
    void setTemp(int v) { t = clamp(v, 16, 30); }
    int getTemp() const { return t; }
};
int main() { Thermostat th; th.setTemp(45); cout << th.getTemp() << "\\n"; return 0; }`,
                jsSolution: `class Thermostat {
  #t = 22;
  setTemp(v) { this.#t = Math.min(30, Math.max(16, v)); }
  getTemp() { return this.#t; }
}
const th = new Thermostat(); th.setTemp(45); console.log(th.getTemp());`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'oop-01-ex3',
                level: 'Advanced',
                title: 'Domain Shopping Cart',
                prompt: 'Implement Cart with add(name, price), applyDiscount(percent), and total().',
                expectedOutput: '90',
                hint: 'Store items array and apply percentage discount cleanly.',
                cppSolution: `#include <iostream>
#include <vector>
using namespace std;
class Cart {
    vector<double> prices;
    double discount = 0;
public:
    void add(double p) { prices.push_back(p); }
    void setDiscount(double pct) { discount = pct; }
    double total() const { double s = 0; for (double p : prices) s += p; return s * (1.0 - discount / 100.0); }
};
int main() { Cart c; c.add(60); c.add(40); c.setDiscount(10); cout << c.total() << "\\n"; return 0; }`,
                jsSolution: `class Cart {
  #prices = []; #discount = 0;
  add(p) { this.#prices.push(p); }
  setDiscount(pct) { this.#discount = pct; }
  total() { return this.#prices.reduce((a, b) => a + b, 0) * (1 - this.#discount / 100); }
}
const c = new Cart(); c.add(60); c.add(40); c.setDiscount(10); console.log(c.total());`,
                complexity: 'Time: O(n) | Space: O(n)',
            },
        ],
    },
    {
        id: 'oop-02-classes-objects',
        path: 'oop',
        number: 2,
        title: 'Classes, Objects & `this` Binding',
        difficulty: 'Easy',
        estimatedMinutes: 25,
        subtopics: [
            'Defining classes & creating objects',
            'Attributes & methods',
            'The `this` pointer / keyword',
            'Static members & methods',
        ],
        explanation: 'A class is a blueprint defining structure and operations; an object is a concrete instance allocated from that blueprint. Instance attributes belong to each object separately, while `static` members are shared across all instances of the class. Inside methods, `this` refers to the invoking object instance (a pointer `this->field` in C++, an object reference `this.field` in JS).',
        definitions: [
            { term: 'Instance vs Static', meaning: 'Instance members vary per object; static members live once on the class itself (e.g., global ID counters).' },
            { term: 'this Keyword', meaning: 'Implicit reference to the receiver object on which the method was invoked.' },
        ],
        realWorldExamples: [
            'A User class using a static `nextId` counter to assign sequential unique IDs.',
            'Fluent method chaining (`builder.setHost(...).setPort(...)`) returning `*this` / `this`.',
        ],
        cppExample: `#include <iostream>
#include <string>
using namespace std;

class Developer {
    static int count;
    string name;
public:
    Developer(string name) : name(name) { count++; }
    void greet() const { cout << this->name << " (#" << count << ")\\n"; }
    static int totalDevs() { return count; }
};
int Developer::count = 0;

int main() {
    Developer a("Zabeeh"), b("Amina");
    a.greet();
    cout << "Total: " << Developer::totalDevs() << "\\n";
    return 0;
}`,
        jsExample: `class Developer {
  static count = 0;
  constructor(name) {
    this.name = name;
    Developer.count++;
  }
  greet() { console.log(\`\${this.name} (#\${Developer.count})\`); }
  static totalDevs() { return Developer.count; }
}
const a = new Developer("Zabeeh"), b = new Developer("Amina");
a.greet();
console.log("Total:", Developer.totalDevs());`,
        lineByLine: [
            { line: 'static int count; / static count = 0;', note: 'Shared across every Developer instance.' },
            { line: 'this->name / this.name', note: 'Disambiguates instance field from parameter name.' },
        ],
        expectedOutput: 'Zabeeh (#2)\nTotal: 2',
        commonMistakes: [
            'Forgetting to define a C++ static data member outside the class (linker undefined reference error).',
            'Detaching a JS class method as a callback (`setTimeout(obj.method, 100)`) and losing `this` binding unless bound or using an arrow function.',
        ],
        cppVsJsNote: 'In C++ `this` is a typed pointer (`T*`); in JS `this` is dynamically determined by the call site unless bound.',
        mcqs: [
            {
                id: 'oop-02-q1',
                question: 'How many copies of a `static` class attribute exist when 500 objects of that class are created?',
                options: ['500', '1', '0', '501'],
                correctIndex: 1,
                explanation: 'Static members are shared by the class itself, not duplicated per instance.',
            },
            {
                id: 'oop-02-q2',
                question: 'In C++, what is the type of `this` inside a non-const method of class `Car`?',
                options: ['Car', 'Car&', 'Car* const', 'void*'],
                correctIndex: 2,
                explanation: 'In C++, `this` is a constant pointer to the current object (`Car* const`).',
            },
            {
                id: 'oop-02-q3',
                question: 'What enables fluent method chaining like `query.where(...).limit(10)`?',
                options: ['Static methods', 'Returning `this` (or `*this` in C++) from mutator methods', 'Using global arrays', 'Private constructors'],
                correctIndex: 1,
                explanation: 'Returning the receiver instance allows chaining calls cleanly.',
            },
        ],
        exercises: [
            {
                id: 'oop-02-ex1',
                level: 'Short',
                title: 'Fluent StringBuilder',
                prompt: 'Implement a Builder class with `.add(str)` returning `this` and `.build()`.',
                expectedOutput: 'CodeVerse',
                hint: 'Return `*this` by reference in C++ or `this` in JS.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
class Builder {
    string s;
public:
    Builder& add(const string& t) { s += t; return *this; }
    string build() const { return s; }
};
int main() { cout << Builder().add("Code").add("Verse").build() << "\\n"; return 0; }`,
                jsSolution: `class Builder {
  #s = '';
  add(t) { this.#s += t; return this; }
  build() { return this.#s; }
}
console.log(new Builder().add("Code").add("Verse").build());`,
                complexity: 'Time: O(L) | Space: O(L)',
            },
            {
                id: 'oop-02-ex2',
                level: 'Intermediate',
                title: 'Auto-Incrementing Ticket IDs',
                prompt: 'Create a Ticket class assigning sequential IDs starting at 1001 using a static counter.',
                expectedOutput: '1001 1002',
                hint: 'Increment static counter inside the constructor.',
                cppSolution: `#include <iostream>
using namespace std;
class Ticket {
    static int nextId;
public:
    int id;
    Ticket() : id(nextId++) {}
};
int Ticket::nextId = 1001;
int main() { Ticket a, b; cout << a.id << " " << b.id << "\\n"; return 0; }`,
                jsSolution: `class Ticket {
  static nextId = 1001;
  constructor() { this.id = Ticket.nextId++; }
}
const a = new Ticket(), b = new Ticket();
console.log(a.id, b.id);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'oop-02-ex3',
                level: 'Advanced',
                title: '2D Vector Class with Static Dot Product',
                prompt: 'Create Vec2(x, y) with instance `.magnitudeSq()` and static `Vec2.dot(a, b)`.',
                expectedOutput: 'dot=11, magSq=13',
                hint: 'dot = a.x * b.x + a.y * b.y.',
                cppSolution: `#include <iostream>
using namespace std;
class Vec2 {
public:
    int x, y;
    Vec2(int x, int y) : x(x), y(y) {}
    int magSq() const { return x * x + y * y; }
    static int dot(const Vec2& a, const Vec2& b) { return a.x * b.x + a.y * b.y; }
};
int main() {
    Vec2 a(2, 3), b(1, 3);
    cout << "dot=" << Vec2::dot(a, b) << ", magSq=" << a.magSq() << "\\n";
    return 0;
}`,
                jsSolution: `class Vec2 {
  constructor(x, y) { this.x = x; this.y = y; }
  magSq() { return this.x * this.x + this.y * this.y; }
  static dot(a, b) { return a.x * b.x + a.y * b.y; }
}
const a = new Vec2(2, 3), b = new Vec2(1, 3);
console.log(\`dot=\${Vec2.dot(a, b)}, magSq=\${a.magSq()}\`);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    {
        id: 'oop-03-constructors',
        path: 'oop',
        number: 3,
        title: 'Constructors, Destructors & Copying',
        difficulty: 'Medium',
        estimatedMinutes: 30,
        subtopics: [
            'Default & Parameterized constructors',
            'Copy constructor & Deep vs Shallow copy',
            'Destructors (C++) & RAII',
            'Constructor overloading & JS default params',
        ],
        explanation: 'Constructors establish valid object invariants at birth. C++ supports multiple overloaded constructors, member initializer lists, copy constructors, and deterministic destructors (`~ClassName()`) invoked automatically when an object leaves scope (RAII). JavaScript allows only ONE `constructor()` per class (emulating overloading via default parameters or static factory methods) and relies on Garbage Collection instead of destructors.',
        definitions: [
            { term: 'Shallow vs Deep Copy', meaning: 'Shallow copy duplicates references/pointers (sharing nested state); deep copy clones the underlying data independently.' },
            { term: 'Destructor (~T)', meaning: 'C++ cleanup hook automatically releasing memory, file locks, or sockets at end-of-scope.' },
        ],
        realWorldExamples: [
            'C++ `std::lock_guard` acquires a mutex in its constructor and guarantees unlock in its destructor even if an exception is thrown.',
            'Cloning configuration objects deeply (`structuredClone`) so test mutations never pollute production defaults.',
        ],
        cppExample: `#include <iostream>
#include <string>
using namespace std;

class Session {
    string user;
public:
    Session(string u = "Guest") : user(move(u)) { cout << "Open: " << user << "\\n"; }
    ~Session() { cout << "Close: " << user << "\\n"; }
};

int main() {
    Session s("Zabeeh");
    return 0; // Destructor fires deterministically here
}`,
        jsExample: `class Session {
  constructor(user = "Guest") {
    this.user = user;
    console.log("Open:", this.user);
  }
  clone() { return new Session(this.user); }
  close() { console.log("Close:", this.user); }
}
const s = new Session("Zabeeh");
s.close();`,
        lineByLine: [
            { line: 'Session(string u = "Guest") : user(move(u))', note: 'Member initializer list initializes fields directly without default-construct + assign.' },
            { line: '~Session()', note: 'Deterministic destructor called automatically when scope exits.' },
        ],
        expectedOutput: 'Open: Zabeeh\nClose: Zabeeh',
        commonMistakes: [
            'Shallow-copying raw pointers in C++ without a custom copy constructor, causing Double Free crashes.',
            'Writing two `constructor()` declarations inside one JavaScript class (SyntaxError).',
        ],
        cppVsJsNote: 'C++ supports overloaded constructors + deterministic destructors (~T). JavaScript permits one constructor() and relies on explicit close()/dispose() + GC.',
        mcqs: [
            {
                id: 'oop-03-q1',
                question: 'When is a stack-allocated C++ object’s destructor called?',
                options: ['Never', 'Only when delete is called', 'Automatically when execution leaves its enclosing scope', 'At random GC intervals'],
                correctIndex: 2,
                explanation: 'Deterministic scope-bound destruction is the foundation of C++ RAII.',
            },
            {
                id: 'oop-03-q2',
                question: 'What bug happens if two C++ objects share a raw heap pointer via default shallow copy and both call `delete`?',
                options: ['Faster execution', 'Double-free memory corruption', 'Automatic reference counting', 'Compile warning only'],
                correctIndex: 1,
                explanation: 'Rule of Three/Five/Zero: manage resources with smart pointers or define deep-copy semantics.',
            },
            {
                id: 'oop-03-q3',
                question: 'How do you simulate multiple constructors cleanly in JavaScript?',
                options: ['Define two constructor() blocks', 'Use default parameters or static factory methods (e.g., User.fromJSON)', 'Use goto', 'Override Object.prototype'],
                correctIndex: 1,
                explanation: 'Static factories like `Point.fromPolar(r, theta)` give named, readable construction in JS.',
            },
        ],
        exercises: [
            {
                id: 'oop-03-ex1',
                level: 'Short',
                title: 'Rectangle with Default Dimensions',
                prompt: 'Create Rectangle(w=1, h=1) and print area for Rectangle() and Rectangle(4, 5).',
                expectedOutput: '1 20',
                hint: 'Use default parameter values in the constructor.',
                cppSolution: `#include <iostream>
using namespace std;
class Rect {
    int w, h;
public:
    Rect(int w = 1, int h = 1) : w(w), h(h) {}
    int area() const { return w * h; }
};
int main() { Rect a, b(4, 5); cout << a.area() << " " << b.area() << "\\n"; return 0; }`,
                jsSolution: `class Rect {
  constructor(w = 1, h = 1) { this.w = w; this.h = h; }
  area() { return this.w * this.h; }
}
console.log(new Rect().area(), new Rect(4, 5).area());`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'oop-03-ex2',
                level: 'Intermediate',
                title: 'Deep Copy Verification',
                prompt: 'Clone a Playlist object with an internal tracks array so pushing to the clone does not mutate the original.',
                expectedOutput: 'orig=2, clone=3',
                hint: 'Copy the array (`[...this.tracks]` in JS or `vector<string>` value copy in C++).',
                cppSolution: `#include <iostream>
#include <vector>
#include <string>
using namespace std;
class Playlist {
public:
    vector<string> tracks;
    Playlist(vector<string> t) : tracks(move(t)) {}
};
int main() {
    Playlist a({"Track1","Track2"});
    Playlist b = a; // std::vector performs deep copy automatically!
    b.tracks.push_back("Track3");
    cout << "orig=" << a.tracks.size() << ", clone=" << b.tracks.size() << "\\n";
    return 0;
}`,
                jsSolution: `class Playlist {
  constructor(tracks) { this.tracks = [...tracks]; }
  clone() { return new Playlist([...this.tracks]); }
}
const a = new Playlist(["Track1", "Track2"]);
const b = a.clone();
b.tracks.push("Track3");
console.log(\`orig=\${a.tracks.length}, clone=\${b.tracks.length}\`);`,
                complexity: 'Time: O(n) | Space: O(n)',
            },
            {
                id: 'oop-03-ex3',
                level: 'Advanced',
                title: 'Static Factory Method (Point from Polar)',
                prompt: 'Add static `Point.fromPolar(r, deg)` alongside `new Point(x, y)`.',
                expectedOutput: '(10, 0)',
                hint: 'Convert degrees to radians: `rad = deg * Math.PI / 180`.',
                cppSolution: `#include <iostream>
#include <cmath>
using namespace std;
class Point {
public:
    double x, y;
    Point(double x, double y) : x(x), y(y) {}
    static Point fromPolar(double r, double deg) {
        double rad = deg * 3.1415926535 / 180.0;
        return Point(round(r * cos(rad)), round(r * sin(rad)));
    }
};
int main() { auto p = Point::fromPolar(10, 0); cout << "(" << p.x << ", " << p.y << ")\\n"; return 0; }`,
                jsSolution: `class Point {
  constructor(x, y) { this.x = x; this.y = y; }
  static fromPolar(r, deg) {
    const rad = (deg * Math.PI) / 180;
    return new Point(Math.round(r * Math.cos(rad)), Math.round(r * Math.sin(rad)));
  }
}
const p = Point.fromPolar(10, 0);
console.log(\`(\${p.x}, \${p.y})\`);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    {
        id: 'oop-04-encapsulation',
        path: 'oop',
        number: 4,
        title: 'Encapsulation & Data Hiding',
        difficulty: 'Easy',
        estimatedMinutes: 25,
        subtopics: [
            'Access specifiers (public, private, protected)',
            'Data hiding & invariants',
            'Getters & setters with validation',
        ],
        explanation: 'Encapsulation restricts direct external access to internal representation so objects can never enter invalid states. C++ enforces `private`, `protected`, and `public` access specifiers at compile time; JavaScript provides `#private` fields and `get`/`set` accessors. Expose meaningful domain actions (`deposit`, `withdraw`) instead of blind setters on every field.',
        definitions: [
            { term: 'private / #field', meaning: 'Accessible only inside the declaring class itself.' },
            { term: 'protected', meaning: 'Accessible inside the declaring class and its derived subclasses (C++).' },
            { term: 'Invariant', meaning: 'A rule that must remain true at all times (e.g., bank balance >= 0).' },
        ],
        realWorldExamples: [
            'A BankAccount hides `#balance` so funds can only change via audited `deposit()` and `withdraw()` transactions.',
            'A PasswordManager stores only salted hashes privately and never exposes plaintext getters.',
        ],
        cppExample: `#include <iostream>
using namespace std;

class BankAccount {
private:
    double balance;
public:
    explicit BankAccount(double initial) : balance(initial >= 0 ? initial : 0) {}
    bool withdraw(double amt) {
        if (amt <= 0 || amt > balance) return false;
        balance -= amt;
        return true;
    }
    double getBalance() const { return balance; }
};

int main() {
    BankAccount acc(500);
    acc.withdraw(120);
    cout << "Balance: $" << acc.getBalance() << "\\n";
    return 0;
}`,
        jsExample: `class BankAccount {
  #balance;
  constructor(initial) { this.#balance = Math.max(0, initial); }
  withdraw(amt) {
    if (amt <= 0 || amt > this.#balance) return false;
    this.#balance -= amt;
    return true;
  }
  get balance() { return this.#balance; }
}
const acc = new BankAccount(500);
acc.withdraw(120);
console.log("Balance: $" + acc.balance);`,
        lineByLine: [
            { line: 'private: double balance; / #balance;', note: 'Prevents `acc.balance = -9999` tampering.' },
            { line: 'if (amt <= 0 || amt > balance) return false;', note: 'Rejects negative or overdraft withdrawals safely.' },
        ],
        expectedOutput: 'Balance: $380',
        commonMistakes: [
            'Making every field `private` and then blindly adding unvalidated `setX()` for every field — defeats encapsulation!',
            'Returning a non-const reference to a private internal container in C++, leaking direct write access.',
        ],
        cppVsJsNote: 'C++ has three compile-time access tiers (`public`, `protected`, `private`); JS has public properties and runtime-private `#fields` (no native `protected` keyword).',
        mcqs: [
            {
                id: 'oop-04-q1',
                question: 'Which C++ access specifier is default inside a `class` (as opposed to a `struct`)?',
                options: ['public', 'protected', 'private', 'static'],
                correctIndex: 2,
                explanation: 'Members of a C++ `class` default to `private`; members of a `struct` default to `public`.',
            },
            {
                id: 'oop-04-q2',
                question: 'Why is `account.withdraw(50)` better design than `account.setBalance(account.getBalance() - 50)`?',
                options: [
                    'It types fewer letters',
                    'It keeps balance invariants, audit logging, and overdraft checks atomic inside the class',
                    'setBalance is illegal in JS',
                    'withdraw uses less stack memory',
                ],
                correctIndex: 1,
                explanation: 'Behavioral methods protect invariants in one authoritative place.',
            },
            {
                id: 'oop-04-q3',
                question: 'In C++, what does marking a getter method `const` (`double getBalance() const`) guarantee?',
                options: ['Returns a constant 0', 'The method will not modify any non-mutable member fields', 'Runs at compile time', 'Cannot be overridden'],
                correctIndex: 1,
                explanation: 'const-correctness lets read-only methods be invoked safely on const objects/references.',
            },
        ],
        exercises: [
            {
                id: 'oop-04-ex1',
                level: 'Short',
                title: 'Validated Age Setter',
                prompt: 'Create Person with private age rejecting values < 0 or > 130.',
                expectedOutput: '22',
                hint: 'Ignore out-of-range updates inside setAge().',
                cppSolution: `#include <iostream>
using namespace std;
class Person {
    int age = 0;
public:
    void setAge(int a) { if (a >= 0 && a <= 130) age = a; }
    int getAge() const { return age; }
};
int main() { Person p; p.setAge(22); p.setAge(-5); cout << p.getAge() << "\\n"; return 0; }`,
                jsSolution: `class Person {
  #age = 0;
  setAge(a) { if (a >= 0 && a <= 130) this.#age = a; }
  getAge() { return this.#age; }
}
const p = new Person(); p.setAge(22); p.setAge(-5); console.log(p.getAge());`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'oop-04-ex2',
                level: 'Intermediate',
                title: 'Defensive Copy on Getter',
                prompt: 'Return a defensive copy of a private permissions list so caller mutations cannot corrupt internal state.',
                expectedOutput: '1',
                hint: 'Return `[...this.#perms]` in JS or by value / `const vector&` in C++.',
                cppSolution: `#include <iostream>
#include <vector>
#include <string>
using namespace std;
class Role {
    vector<string> perms = {"READ"};
public:
    vector<string> getPerms() const { return perms; }
    size_t count() const { return perms.size(); }
};
int main() { Role r; auto copy = r.getPerms(); copy.push_back("ADMIN"); cout << r.count() << "\\n"; return 0; }`,
                jsSolution: `class Role {
  #perms = ["READ"];
  getPerms() { return [...this.#perms]; }
  count() { return this.#perms.length; }
}
const r = new Role(); r.getPerms().push("ADMIN"); console.log(r.count());`,
                complexity: 'Time: O(n) | Space: O(n)',
            },
            {
                id: 'oop-04-ex3',
                level: 'Advanced',
                title: 'Rate-Limited API Key Vault',
                prompt: 'Encapsulate quota = 2 so `consume()` returns true twice and false on the third call.',
                expectedOutput: 'true true false',
                hint: 'Decrement private `#quota` only while > 0.',
                cppSolution: `#include <iostream>
using namespace std;
class KeyVault {
    int quota;
public:
    explicit KeyVault(int q) : quota(q) {}
    bool consume() { if (quota <= 0) return false; quota--; return true; }
};
int main() {
    KeyVault v(2);
    cout << boolalpha << v.consume() << " " << v.consume() << " " << v.consume() << "\\n";
    return 0;
}`,
                jsSolution: `class KeyVault {
  #quota;
  constructor(q) { this.#quota = q; }
  consume() { if (this.#quota <= 0) return false; this.#quota--; return true; }
}
const v = new KeyVault(2);
console.log(v.consume(), v.consume(), v.consume());`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    {
        id: 'oop-05-inheritance',
        path: 'oop',
        number: 5,
        title: 'Inheritance & Class Hierarchies',
        difficulty: 'Medium',
        estimatedMinutes: 30,
        subtopics: [
            'Single, Multilevel & Hierarchical inheritance',
            'Multiple inheritance & Diamond Problem (C++)',
            'Method overriding & super / Base::',
        ],
        explanation: 'Inheritance establishes an "is-a" relationship where a derived class reuses and specializes a base class’s contract. C++ supports single, multilevel, hierarchical, and multiple inheritance (solving the Diamond Problem via `virtual` base classes). JavaScript supports single inheritance via `extends` and `super()`, using mixins or composition for multi-behavior reuse.',
        definitions: [
            { term: 'Is-A Relationship', meaning: 'Derived type can substitute seamlessly anywhere the base type is expected.' },
            { term: 'Diamond Problem', meaning: 'Ambiguity when a C++ class inherits twice from the same grandparent; solved with `virtual public Base`.' },
        ],
        realWorldExamples: [
            'Vehicle -> ElectricCar / Truck sharing registration, mileage, and specialized fuel logic.',
            'Employee -> FullTimeEmployee / Contractor customizing `calculatePay()`.',
        ],
        cppExample: `#include <iostream>
#include <string>
using namespace std;

class Employee {
protected:
    string name;
public:
    explicit Employee(string n) : name(move(n)) {}
    virtual double pay() const { return 0; }
    virtual ~Employee() = default;
};

class Engineer : public Employee {
    double salary;
public:
    Engineer(string n, double s) : Employee(move(n)), salary(s) {}
    double pay() const override { return salary; }
};

int main() {
    Engineer e("Zabeeh", 8500);
    cout << "Monthly pay: $" << e.pay() << "\\n";
    return 0;
}`,
        jsExample: `class Employee {
  constructor(name) { this.name = name; }
  pay() { return 0; }
}

class Engineer extends Employee {
  constructor(name, salary) {
    super(name);
    this.salary = salary;
  }
  pay() { return this.salary; }
}
console.log("Monthly pay: $" + new Engineer("Zabeeh", 8500).pay());`,
        lineByLine: [
            { line: 'virtual ~Employee() = default;', note: 'Always declare a virtual destructor on C++ polymorphic base classes!' },
            { line: 'super(name);', note: 'JS requires calling super() before touching `this` in a subclass constructor.' },
        ],
        expectedOutput: 'Monthly pay: $8500',
        commonMistakes: [
            'Forgetting `virtual` destructor in a C++ base class when deleting derived objects through a base pointer (memory leak).',
            'Accessing `this` before calling `super()` in a JavaScript derived constructor (ReferenceError).',
        ],
        cppVsJsNote: 'C++ supports multiple inheritance (`class C : public A, public B`); JS supports single prototype inheritance (`extends`) + composition/mixins.',
        mcqs: [
            {
                id: 'oop-05-q1',
                question: 'How does C++ resolve duplicate grandparent subobjects in the Diamond Problem?',
                options: ['Using static_cast', 'Using virtual inheritance (`class B : virtual public A`)', 'Using private fields', 'It cannot be resolved'],
                correctIndex: 1,
                explanation: 'Virtual base inheritance guarantees only one shared grandparent subobject exists.',
            },
            {
                id: 'oop-05-q2',
                question: 'In a JavaScript subclass constructor, what happens if you access `this.x` before calling `super()`?',
                options: ['Sets x to undefined', 'Throws ReferenceError', 'Auto-calls super()', 'Logs a warning'],
                correctIndex: 1,
                explanation: 'The base constructor creates and binds `this`; touching `this` before `super()` throws ReferenceError.',
            },
            {
                id: 'oop-05-q3',
                question: 'Why must a C++ base class with virtual methods also have a `virtual` destructor?',
                options: [
                    'So deleting via a Base* runs the Derived destructor too',
                    'To speed up compilation',
                    'To allow static variables',
                    'To prevent method overriding',
                ],
                correctIndex: 0,
                explanation: 'Without a virtual destructor, `delete basePtr` invokes only ~Base(), leaking Derived resources.',
            },
        ],
        exercises: [
            {
                id: 'oop-05-ex1',
                level: 'Short',
                title: 'Animal -> Dog Override',
                prompt: 'Override `speak()` in Dog subclass to return "Woof" instead of "...".',
                expectedOutput: 'Woof',
                hint: 'Use `override` in C++ or redefine `speak()` in JS.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
class Animal { public: virtual string speak() const { return "..."; } virtual ~Animal() = default; };
class Dog : public Animal { public: string speak() const override { return "Woof"; } };
int main() { Dog d; cout << d.speak() << "\\n"; return 0; }`,
                jsSolution: `class Animal { speak() { return "..."; } }
class Dog extends Animal { speak() { return "Woof"; } }
console.log(new Dog().speak());`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'oop-05-ex2',
                level: 'Intermediate',
                title: 'SavingsAccount Calling Base Logic',
                prompt: 'Extend Account so SavingsAccount adds 5% interest on top of `balance`.',
                expectedOutput: '1050',
                hint: 'Call `super(balance)` and compute `this.balance * 1.05`.',
                cppSolution: `#include <iostream>
using namespace std;
class Account { protected: double bal; public: explicit Account(double b) : bal(b) {} };
class Savings : public Account {
public:
    explicit Savings(double b) : Account(b) {}
    void applyInterest() { bal *= 1.05; }
    double get() const { return bal; }
};
int main() { Savings s(1000); s.applyInterest(); cout << s.get() << "\\n"; return 0; }`,
                jsSolution: `class Account { constructor(bal) { this.bal = bal; } }
class Savings extends Account {
  constructor(bal) { super(bal); }
  applyInterest() { this.bal *= 1.05; }
}
const s = new Savings(1000); s.applyInterest(); console.log(s.bal);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'oop-05-ex3',
                level: 'Advanced',
                title: 'Virtual Diamond Inheritance (C++)',
                prompt: 'Create Device -> Printer & Scanner -> AllInOne using virtual inheritance so `id` is unambiguous.',
                expectedOutput: 'Device #7',
                hint: 'Inherit with `virtual public Device` in both intermediate classes.',
                cppSolution: `#include <iostream>
using namespace std;
struct Device { int id = 7; };
struct Printer : virtual public Device {};
struct Scanner : virtual public Device {};
struct AllInOne : Printer, Scanner {};
int main() { AllInOne m; cout << "Device #" << m.id << "\\n"; return 0; }`,
                jsSolution: `// In JS, compose capabilities instead of multiple inheritance
const withPrint = (o) => ({ ...o, print: () => 'ok' });
const withScan = (o) => ({ ...o, scan: () => 'ok' });
const m = withScan(withPrint({ id: 7 }));
console.log("Device #" + m.id);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    {
        id: 'oop-06-polymorphism',
        path: 'oop',
        number: 6,
        title: 'Polymorphism (Compile-Time & Runtime)',
        difficulty: 'Medium',
        estimatedMinutes: 30,
        subtopics: [
            'Compile-time polymorphism (overloading)',
            'Operator overloading (C++)',
            'Runtime polymorphism (virtual dispatch / vtable)',
            'Dynamic method dispatch in JavaScript',
        ],
        explanation: 'Polymorphism ("many forms") lets a single uniform interface drive multiple concrete implementations. C++ separates compile-time polymorphism (function/operator overloading, templates — zero runtime overhead) from runtime polymorphism (`virtual` functions dispatched via a vtable pointer). JavaScript dispatches every method call dynamically along the prototype chain, embracing duck typing.',
        definitions: [
            { term: 'vtable (Virtual Table)', meaning: 'Per-class lookup table of function pointers enabling C++ runtime polymorphism.' },
            { term: 'Duck Typing', meaning: 'In JS, any object implementing the expected method signature works seamlessly regardless of lineage.' },
        ],
        realWorldExamples: [
            'Payment processors (`Stripe`, `PayPal`, `Crypto`) all exposing `charge(amount)` through one checkout loop.',
            '2D/3D scene renderers calling `node.draw()` polymorphically across spheres, meshes, and lights.',
        ],
        cppExample: `#include <iostream>
#include <vector>
#include <memory>
using namespace std;

class Shape {
public:
    virtual double area() const = 0;
    virtual ~Shape() = default;
};
class Circle : public Shape {
    double r;
public:
    explicit Circle(double r) : r(r) {}
    double area() const override { return 3.14 * r * r; }
};
class Square : public Shape {
    double s;
public:
    explicit Square(double s) : s(s) {}
    double area() const override { return s * s; }
};

int main() {
    vector<unique_ptr<Shape>> shapes;
    shapes.push_back(make_unique<Circle>(2));
    shapes.push_back(make_unique<Square>(5));
    double total = 0;
    for (const auto& sh : shapes) total += sh->area();
    cout << "Total Area: " << total << "\\n";
    return 0;
}`,
        jsExample: `class Circle {
  constructor(r) { this.r = r; }
  area() { return 3.14 * this.r * this.r; }
}
class Square {
  constructor(s) { this.s = s; }
  area() { return this.s * this.s; }
}
const shapes = [new Circle(2), new Square(5)];
const total = shapes.reduce((sum, sh) => sum + sh.area(), 0);
console.log("Total Area:", total);`,
        lineByLine: [
            { line: 'virtual double area() const = 0;', note: 'Pure virtual function forces every concrete Shape to implement area().' },
            { line: 'sh->area()', note: 'Dynamic dispatch resolves Circle::area or Square::area at runtime.' },
        ],
        expectedOutput: 'Total Area: 37.56',
        commonMistakes: [
            'Object slicing in C++: storing `vector<Shape>` by value instead of `vector<unique_ptr<Shape>>` strips derived data and disables polymorphism!',
            'Omitting `override` in C++ and accidentally mistyping a signature, silently creating a new unrelated method.',
        ],
        cppVsJsNote: 'C++ requires `virtual` + pointers/references for runtime dispatch (and supports operator overloading like `operator+`); JS dispatches all methods dynamically by default.',
        mcqs: [
            {
                id: 'oop-06-q1',
                question: 'What happens in C++ if you store a `Derived` object inside a `vector<Base>` by value?',
                options: ['Runtime polymorphism works normally', 'Object slicing strips derived fields and reverts virtual dispatch to Base', 'Heap overflow', 'Compile error'],
                correctIndex: 1,
                explanation: 'Always store pointers or `std::unique_ptr<Base>` for polymorphic collections.',
            },
            {
                id: 'oop-06-q2',
                question: 'Why should you always write the `override` keyword on overridden C++ methods?',
                options: ['Makes the method run faster', 'Causes a compile error if the base signature does not match exactly', 'Makes the method static', 'Automatically generates a destructor'],
                correctIndex: 1,
                explanation: 'override catches subtle const/parameter typos at compile time.',
            },
            {
                id: 'oop-06-q3',
                question: 'Which feature is supported natively in C++ but NOT in JavaScript?',
                options: ['Method overriding', 'Operator overloading (e.g., `v1 + v2` for custom classes)', 'Classes', 'Static methods'],
                correctIndex: 1,
                explanation: 'C++ lets classes overload operators like +, ==, and <<; JS does not support custom operator overloading.',
            },
        ],
        exercises: [
            {
                id: 'oop-06-ex1',
                level: 'Short',
                title: 'Polymorphic Notification Dispatch',
                prompt: 'Create EmailNotifier and SmsNotifier sharing `.send(msg)` and invoke both in a loop.',
                expectedOutput: 'EMAIL: Hello\nSMS: Hello',
                hint: 'Store both instances in one array and call `.send("Hello")`.',
                cppSolution: `#include <iostream>
#include <vector>
#include <memory>
#include <string>
using namespace std;
struct Notifier { virtual string send(string m) const = 0; virtual ~Notifier() = default; };
struct Email : Notifier { string send(string m) const override { return "EMAIL: " + m; } };
struct Sms : Notifier { string send(string m) const override { return "SMS: " + m; } };
int main() {
    vector<unique_ptr<Notifier>> list; list.push_back(make_unique<Email>()); list.push_back(make_unique<Sms>());
    for (auto& n : list) cout << n->send("Hello") << "\\n";
    return 0;
}`,
                jsSolution: `class Email { send(m) { return "EMAIL: " + m; } }
class Sms { send(m) { return "SMS: " + m; } }
for (const n of [new Email(), new Sms()]) console.log(n.send("Hello"));`,
                complexity: 'Time: O(n) | Space: O(n)',
            },
            {
                id: 'oop-06-ex2',
                level: 'Intermediate',
                title: 'C++ Complex Number Operator+ Overload',
                prompt: 'Add two Complex numbers (2 + 3i) and (4 + 1i) cleanly.',
                expectedOutput: '6 + 4i',
                hint: 'Overload `operator+` in C++ or define `.add(other)` in JS.',
                cppSolution: `#include <iostream>
using namespace std;
struct Complex {
    int r, i;
    Complex operator+(const Complex& o) const { return {r + o.r, i + o.i}; }
};
int main() { Complex c = Complex{2,3} + Complex{4,1}; cout << c.r << " + " << c.i << "i\\n"; return 0; }`,
                jsSolution: `class Complex {
  constructor(r, i) { this.r = r; this.i = i; }
  add(o) { return new Complex(this.r + o.r, this.i + o.i); }
}
const c = new Complex(2, 3).add(new Complex(4, 1));
console.log(\`\${c.r} + \${c.i}i\`);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'oop-06-ex3',
                level: 'Advanced',
                title: 'Plugin Tax Engine',
                prompt: 'Compute total tax for an order of $200 across two polymorphic tax rules (5% State, 2% City).',
                expectedOutput: '14',
                hint: 'Sum rule.compute(amount) across an array of strategy objects.',
                cppSolution: `#include <iostream>
#include <vector>
#include <memory>
using namespace std;
struct TaxRule { virtual double calc(double a) const = 0; virtual ~TaxRule() = default; };
struct FlatPct : TaxRule { double p; explicit FlatPct(double p): p(p) {} double calc(double a) const override { return a * p; } };
int main() {
    vector<unique_ptr<TaxRule>> r; r.push_back(make_unique<FlatPct>(0.05)); r.push_back(make_unique<FlatPct>(0.02));
    double sum = 0; for (auto& x : r) sum += x->calc(200);
    cout << sum << "\\n";
    return 0;
}`,
                jsSolution: `const rules = [{ calc: (a) => a * 0.05 }, { calc: (a) => a * 0.02 }];
console.log(rules.reduce((s, r) => s + r.calc(200), 0));`,
                complexity: 'Time: O(k) | Space: O(k)',
            },
        ],
    },
    {
        id: 'oop-07-abstraction',
        path: 'oop',
        number: 7,
        title: 'Abstraction, Abstract Classes & Interfaces',
        difficulty: 'Medium',
        estimatedMinutes: 25,
        subtopics: [
            'Abstract classes & pure virtual functions (C++)',
            'Interfaces & contracts',
            'Hiding implementation complexity',
        ],
        explanation: 'Abstraction exposes WHAT an object does while concealing HOW it does it internally. In C++, an abstract class contains at least one pure virtual function (`= 0`) and cannot be instantiated directly; an interface is a class with ONLY pure virtual methods and a virtual destructor. In JavaScript, abstract base classes throw in the constructor (`if (new.target === Base) throw ...`) and in unimplemented methods.',
        definitions: [
            { term: 'Abstract Class', meaning: 'Incomplete base class defining shared skeleton logic plus mandatory abstract hooks for subclasses.' },
            { term: 'Interface Contract', meaning: 'Pure behavioral specification decoupling callers from concrete vendor or storage implementations.' },
        ],
        realWorldExamples: [
            'A `StorageAdapter` interface implemented by `LocalStorageAdapter`, `S3Adapter`, and `InMemoryTestAdapter`.',
            'A database driver hiding TCP sockets, connection pooling, and binary wire protocols behind `db.query(sql)`.',
        ],
        cppExample: `#include <iostream>
#include <string>
using namespace std;

class Storage {
public:
    virtual void save(const string& key, const string& val) = 0;
    virtual ~Storage() = default;
};

class MemoryStorage : public Storage {
public:
    void save(const string& k, const string& v) override {
        cout << "Saved [" << k << "=" << v << "] in RAM\\n";
    }
};

int main() {
    MemoryStorage store;
    store.save("theme", "midnight");
    return 0;
}`,
        jsExample: `class Storage {
  constructor() {
    if (new.target === Storage) throw new Error("Cannot instantiate abstract class Storage");
  }
  save() { throw new Error("Method save() must be implemented"); }
}
class MemoryStorage extends Storage {
  save(k, v) { console.log(\`Saved [\${k}=\${v}] in RAM\`); }
}
new MemoryStorage().save("theme", "midnight");`,
        lineByLine: [
            { line: 'if (new.target === Storage) throw ...', note: 'Prevents direct instantiation of an abstract JS base class.' },
            { line: 'virtual void save(...) = 0;', note: 'Forces subclasses to fulfill the interface contract at compile time.' },
        ],
        expectedOutput: 'Saved [theme=midnight] in RAM',
        commonMistakes: [
            'Leaking concrete database/library types in public interface signatures, breaking swapability.',
            'Trying to instantiate an abstract C++ class directly on the stack.',
        ],
        mcqs: [
            {
                id: 'oop-07-q1',
                question: 'What makes a C++ class abstract?',
                options: ['Having private fields', 'Containing at least one pure virtual function (`= 0`)', 'Using namespaces', 'Having a static method'],
                correctIndex: 1,
                explanation: 'A single pure virtual function prevents direct instantiation until overridden by a concrete subclass.',
            },
            {
                id: 'oop-07-q2',
                question: 'How can a JavaScript base class guard against direct instantiation?',
                options: ['`if (new.target === Base) throw new Error(...)`', '`abstract class Base`', '`private constructor()`', '`Object.freeze(Base)`'],
                correctIndex: 0,
                explanation: '`new.target` identifies the exact constructor invoked with `new`.',
            },
            {
                id: 'oop-07-q3',
                question: 'What is the primary architectural benefit of coding against an Interface rather than a concrete class?',
                options: ['Faster CPU clock', 'Ability to swap implementations (e.g., mock vs production) without modifying callers', 'Eliminates RAM usage', 'Removes type checking'],
                correctIndex: 1,
                explanation: 'Interfaces decouple high-level business logic from low-level implementation details.',
            },
        ],
        exercises: [
            {
                id: 'oop-07-ex1',
                level: 'Short',
                title: 'Abstract Logger Contract',
                prompt: 'Define abstract Logger with `log(msg)` and concrete ConsoleLogger printing `[LOG] Ready`.',
                expectedOutput: '[LOG] Ready',
                hint: 'Implement `log(msg)` in the concrete subclass.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
struct Logger { virtual void log(const string& m) = 0; virtual ~Logger() = default; };
struct ConsoleLogger : Logger { void log(const string& m) override { cout << "[LOG] " << m << "\\n"; } };
int main() { ConsoleLogger l; l.log("Ready"); return 0; }`,
                jsSolution: `class Logger { log() { throw new Error("Implement log"); } }
class ConsoleLogger extends Logger { log(m) { console.log("[LOG]", m); } }
new ConsoleLogger().log("Ready");`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'oop-07-ex2',
                level: 'Intermediate',
                title: 'Template Method Report Generator',
                prompt: 'Create abstract Report with concrete `generate()` calling abstract `body()`.',
                expectedOutput: 'HEADER | Sales OK | FOOTER',
                hint: 'Put shared framing in base `generate()` and delegate `body()` to subclass.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
class Report {
public:
    virtual string body() const = 0;
    string generate() const { return "HEADER | " + body() + " | FOOTER"; }
    virtual ~Report() = default;
};
class SalesReport : public Report { public: string body() const override { return "Sales OK"; } };
int main() { cout << SalesReport().generate() << "\\n"; return 0; }`,
                jsSolution: `class Report {
  body() { throw new Error("override body"); }
  generate() { return \`HEADER | \${this.body()} | FOOTER\`; }
}
class SalesReport extends Report { body() { return "Sales OK"; } }
console.log(new SalesReport().generate());`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'oop-07-ex3',
                level: 'Advanced',
                title: 'Swappable Cache Interface',
                prompt: 'Implement MapCache adhering to get(k)/set(k,v) interface and retrieve key "user".',
                expectedOutput: 'Zabeeh',
                hint: 'Back the concrete class with unordered_map or JS Map.',
                cppSolution: `#include <iostream>
#include <unordered_map>
#include <string>
using namespace std;
struct ICache { virtual void set(string k, string v) = 0; virtual string get(string k) = 0; virtual ~ICache() = default; };
class MapCache : public ICache {
    unordered_map<string,string> m;
public:
    void set(string k, string v) override { m[k] = v; }
    string get(string k) override { return m[k]; }
};
int main() { MapCache c; c.set("user", "Zabeeh"); cout << c.get("user") << "\\n"; return 0; }`,
                jsSolution: `class MapCache {
  #m = new Map();
  set(k, v) { this.#m.set(k, v); }
  get(k) { return this.#m.get(k); }
}
const c = new MapCache(); c.set("user", "Zabeeh"); console.log(c.get("user"));`,
                complexity: 'Time: O(1) | Space: O(n)',
            },
        ],
    },
    {
        id: 'oop-08-advanced',
        path: 'oop',
        number: 8,
        title: 'Advanced OOP: Composition, Aggregation & Friends',
        difficulty: 'Medium',
        estimatedMinutes: 30,
        subtopics: [
            'Composition vs Aggregation ("has-a")',
            'Favoring composition over inheritance',
            'Friend functions & classes (C++)',
            'Object relationships & lifecycle ownership',
        ],
        explanation: 'Not every code reuse problem is an "is-a" hierarchy. **Composition** models strong ownership ("Car owns Engine" — when Car dies, Engine dies), whereas **Aggregation** models weak shared reference ("University has Professors" — Professors exist independently). Favoring composition over deep inheritance avoids fragile base-class coupling. In C++, `friend` selectively grants a non-member function (such as `operator<<`) access to private fields.',
        definitions: [
            { term: 'Composition', meaning: 'Strong "owns-a" relationship where child lifecycle is strictly bound to parent.' },
            { term: 'Aggregation', meaning: 'Weak "uses-a / has-a" relationship where referenced objects outlive the container.' },
            { term: 'friend (C++)', meaning: 'Controlled exception allowing a trusted external function/class to inspect private members.' },
        ],
        realWorldExamples: [
            'A `Document` composes its `Page` objects (strong ownership), while a `Team` aggregates `User` profiles.',
            'React UI architecture favors composing small focused components rather than extending mega base classes.',
        ],
        cppExample: `#include <iostream>
#include <string>
using namespace std;

class Engine {
    int hp;
public:
    explicit Engine(int hp) : hp(hp) {}
    int horsepower() const { return hp; }
};

class Car {
    string model;
    Engine engine; // Strong Composition (Car owns Engine)
public:
    Car(string m, int hp) : model(move(m)), engine(hp) {}
    friend ostream& operator<<(ostream& os, const Car& c) {
        return os << c.model << " (" << c.engine.horsepower() << " HP)";
    }
};

int main() {
    Car c("GT-R", 565);
    cout << c << "\\n";
    return 0;
}`,
        jsExample: `class Engine {
  constructor(hp) { this.hp = hp; }
}
class Car {
  constructor(model, hp) {
    this.model = model;
    this.engine = new Engine(hp); // Composition
  }
  describe() { return \`\${this.model} (\${this.engine.hp} HP)\`; }
}
console.log(new Car("GT-R", 565).describe());`,
        lineByLine: [
            { line: 'Engine engine;', note: 'Car directly owns Engine’s lifetime — true composition.' },
            { line: 'friend ostream& operator<<', note: 'Grants stream formatting access to Car’s private fields cleanly.' },
        ],
        expectedOutput: 'GT-R (565 HP)',
        commonMistakes: [
            'Using inheritance for "has-a" relationships (e.g., `class Stack : public Vector` leaks unwanted vector methods!).',
            'Overusing `friend` everywhere, breaking encapsulation boundaries.',
        ],
        mcqs: [
            {
                id: 'oop-08-q1',
                question: 'Which relationship describes a `House` and its `Rooms` (rooms cannot exist independently of the house)?',
                options: ['Aggregation', 'Composition', 'Multiple Inheritance', 'Static binding'],
                correctIndex: 1,
                explanation: 'Composition binds the child’s lifetime strictly to its parent container.',
            },
            {
                id: 'oop-08-q2',
                question: 'Why is `class Stack` better implemented via composition (holding a private `vector`) rather than inheriting from `vector`?',
                options: [
                    'Prevents callers from breaking LIFO invariants using inherited random-access inserts/deletes',
                    'Vectors cannot be inherited in C++',
                    'Composition uses 0 bytes',
                    'Stacks require recursion',
                ],
                correctIndex: 0,
                explanation: 'Composition exposes only push/pop/top without leaking vector’s arbitrary erase().',
            },
            {
                id: 'oop-08-q3',
                question: 'What is the most idiomatic use of `friend` in C++?',
                options: ['Accessing globals', 'Overloading stream operator `operator<<`', 'Replacing constructors', 'Creating threads'],
                correctIndex: 1,
                explanation: 'Stream insertion takes `ostream` as the left operand, so a non-member `friend` function is standard.',
            },
        ],
        exercises: [
            {
                id: 'oop-08-ex1',
                level: 'Short',
                title: 'Composed Bounded Stack',
                prompt: 'Build a Stack wrapping an internal array/vector with push, pop, and size.',
                expectedOutput: '20',
                hint: 'Store private `vector<int> data` or `#data = []`.',
                cppSolution: `#include <iostream>
#include <vector>
using namespace std;
class Stack {
    vector<int> d;
public:
    void push(int x) { d.push_back(x); }
    int pop() { int v = d.back(); d.pop_back(); return v; }
};
int main() { Stack s; s.push(10); s.push(20); cout << s.pop() << "\\n"; return 0; }`,
                jsSolution: `class Stack {
  #d = [];
  push(x) { this.#d.push(x); }
  pop() { return this.#d.pop(); }
}
const s = new Stack(); s.push(10); s.push(20); console.log(s.pop());`,
                complexity: 'Time: O(1) | Space: O(n)',
            },
            {
                id: 'oop-08-ex2',
                level: 'Intermediate',
                title: 'Department Aggregation',
                prompt: 'Aggregate externally created Professor objects into a Department and count members.',
                expectedOutput: '2',
                hint: 'Pass professor references/objects into `dept.add(prof)`.',
                cppSolution: `#include <iostream>
#include <vector>
#include <string>
using namespace std;
struct Prof { string name; };
class Dept {
    vector<const Prof*> staff;
public:
    void add(const Prof* p) { staff.push_back(p); }
    size_t size() const { return staff.size(); }
};
int main() { Prof a{"Dr. Khan"}, b{"Dr. Sara"}; Dept cs; cs.add(&a); cs.add(&b); cout << cs.size() << "\\n"; return 0; }`,
                jsSolution: `class Dept {
  #staff = [];
  add(p) { this.#staff.push(p); }
  size() { return this.#staff.length; }
}
const cs = new Dept(); cs.add({ name: "Dr. Khan" }); cs.add({ name: "Dr. Sara" });
console.log(cs.size());`,
                complexity: 'Time: O(1) | Space: O(n)',
            },
            {
                id: 'oop-08-ex3',
                level: 'Advanced',
                title: 'Swappable Engine Dependency Injection',
                prompt: 'Inject an ElectricEngine or TurboEngine into Vehicle constructor to decouple propulsion.',
                expectedOutput: 'Silent Electric Drive',
                hint: 'Accept an engine strategy object in Vehicle’s constructor.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
struct Engine { virtual string drive() const = 0; virtual ~Engine() = default; };
struct Electric : Engine { string drive() const override { return "Silent Electric Drive"; } };
class Vehicle { const Engine& eng; public: explicit Vehicle(const Engine& e): eng(e) {} string go() const { return eng.drive(); } };
int main() { Electric e; Vehicle v(e); cout << v.go() << "\\n"; return 0; }`,
                jsSolution: `const electric = { drive: () => "Silent Electric Drive" };
class Vehicle { constructor(eng) { this.eng = eng; } go() { return this.eng.drive(); } }
console.log(new Vehicle(electric).go());`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    {
        id: 'oop-09-solid-patterns',
        path: 'oop',
        number: 9,
        title: 'Software Design Principles (SOLID & Patterns)',
        difficulty: 'Hard',
        estimatedMinutes: 40,
        subtopics: [
            'Single Responsibility Principle (SRP)',
            'Open / Closed Principle (OCP)',
            'Liskov Substitution Principle (LSP)',
            'Interface Segregation Principle (ISP)',
            'Dependency Inversion Principle (DIP)',
            'Core Patterns: Singleton, Factory, Observer',
        ],
        explanation: 'SOLID principles keep large object-oriented architectures resilient to change: give every class one reason to change (SRP), extend behavior via new classes rather than editing working conditionals (OCP), preserve parent contracts in subclasses (LSP), keep interfaces lean (ISP), and depend on abstractions instead of concrete drivers (DIP). Classic Gang-of-Four patterns (Singleton, Factory, Observer) apply these rules to recurring design problems.',
        definitions: [
            { term: 'SOLID', meaning: 'Five foundational principles preventing rigid, fragile, tightly-coupled architectures.' },
            { term: 'Observer Pattern', meaning: 'Publish-subscribe mechanism notifying dependent listeners automatically when subject state changes.' },
            { term: 'Factory Pattern', meaning: 'Centralizes object creation so callers request abstractions without hardcoding concrete constructors.' },
        ],
        realWorldExamples: [
            'EventEmitter / DOM addEventListener / Zustand store subscriptions are real-world Observer patterns.',
            'A `PaymentFactory.create("stripe")` decouples checkout UI from SDK instantiation details.',
        ],
        cppExample: `#include <iostream>
#include <vector>
#include <functional>
#include <string>
using namespace std;

// Observer Pattern (Decoupled Event Bus)
class EventBus {
    vector<function<void(const string&)>> listeners;
public:
    void subscribe(function<void(const string&)> fn) { listeners.push_back(move(fn)); }
    void publish(const string& event) const { for (const auto& fn : listeners) fn(event); }
};

int main() {
    EventBus bus;
    bus.subscribe([](const string& e) { cout << "[Audit] " << e << "\\n"; });
    bus.publish("ProblemSolved:#1");
    return 0;
}`,
        jsExample: `// Observer Pattern (Pub/Sub)
class EventBus {
  #listeners = [];
  subscribe(fn) { this.#listeners.push(fn); }
  publish(event) { for (const fn of this.#listeners) fn(event); }
}
const bus = new EventBus();
bus.subscribe((e) => console.log("[Audit]", e));
bus.publish("ProblemSolved:#1");`,
        lineByLine: [
            { line: 'subscribe(fn)', note: 'Registers observers without the publisher knowing concrete listener classes (DIP/OCP).' },
            { line: 'publish(event)', note: 'Broadcasts state transitions to all active subscribers.' },
        ],
        expectedOutput: '[Audit] ProblemSolved:#1',
        commonMistakes: [
            'Abusing Singleton as a hidden global variable, making unit tests order-dependent and hard to mock.',
            'Violating Liskov Substitution (e.g., `Square extends Rectangle` breaking independent `setWidth`/`setHeight`).',
        ],
        mcqs: [
            {
                id: 'oop-09-q1',
                question: 'Which SOLID principle states modules should be open for extension but closed for modification?',
                options: ['Single Responsibility', 'Open/Closed Principle', 'Interface Segregation', 'Liskov Substitution'],
                correctIndex: 1,
                explanation: 'OCP encourages adding new behavior via new polymorphic classes instead of modifying tested switch chains.',
            },
            {
                id: 'oop-09-q2',
                question: 'Which design pattern powers UI event listeners and reactive state stores?',
                options: ['Singleton', 'Observer', 'Adapter', 'Flyweight'],
                correctIndex: 1,
                explanation: 'Observer decouples event publishers from zero or more reactive subscribers.',
            },
            {
                id: 'oop-09-q3',
                question: 'What does Dependency Inversion (DIP) recommend?',
                options: [
                    'High-level modules should depend on abstractions, not concrete low-level implementations',
                    'Invert all boolean conditions',
                    'Make every class inherit from Object',
                    'Put SQL queries inside UI buttons',
                ],
                correctIndex: 0,
                explanation: 'Injecting abstract interfaces makes business logic independently testable and modular.',
            },
        ],
        exercises: [
            {
                id: 'oop-09-ex1',
                level: 'Short',
                title: 'Thread-Safe Singleton Config (Meyers Singleton)',
                prompt: 'Implement a Config Singleton returning the exact same instance twice.',
                expectedOutput: 'true',
                hint: 'Use a function-local static instance in C++ or static `#instance` in JS.',
                cppSolution: `#include <iostream>
using namespace std;
class Config {
    Config() = default;
public:
    static Config& instance() { static Config c; return c; }
};
int main() { cout << boolalpha << (&Config::instance() == &Config::instance()) << "\\n"; return 0; }`,
                jsSolution: `class Config {
  static #inst = null;
  static instance() { return (this.#inst ??= new Config()); }
}
console.log(Config.instance() === Config.instance());`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'oop-09-ex2',
                level: 'Intermediate',
                title: 'Transport Factory Pattern',
                prompt: 'Create `TransportFactory.create("ship" | "truck")` returning an object with `.deliver()`.',
                expectedOutput: 'Delivering by sea',
                hint: 'Centralize the constructor switch inside a static factory method.',
                cppSolution: `#include <iostream>
#include <memory>
#include <string>
using namespace std;
struct Transport { virtual string deliver() const = 0; virtual ~Transport() = default; };
struct Ship : Transport { string deliver() const override { return "Delivering by sea"; } };
struct Truck : Transport { string deliver() const override { return "Delivering by road"; } };
unique_ptr<Transport> createTransport(const string& t) {
    if (t == "ship") return make_unique<Ship>();
    return make_unique<Truck>();
}
int main() { cout << createTransport("ship")->deliver() << "\\n"; return 0; }`,
                jsSolution: `const TransportFactory = {
  create(type) {
    return type === "ship"
      ? { deliver: () => "Delivering by sea" }
      : { deliver: () => "Delivering by road" };
  },
};
console.log(TransportFactory.create("ship").deliver());`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'oop-09-ex3',
                level: 'Advanced',
                title: 'OCP Pricing Strategy Pipeline',
                prompt: 'Apply a pluggable DiscountStrategy to price = 250 without editing Checkout.',
                expectedOutput: '200',
                hint: 'Inject a strategy function/interface into `Checkout.total(price)`.',
                cppSolution: `#include <iostream>
#include <functional>
using namespace std;
class Checkout {
    function<double(double)> strategy;
public:
    explicit Checkout(function<double(double)> s) : strategy(move(s)) {}
    double total(double p) const { return strategy(p); }
};
int main() { Checkout c([](double p){ return p * 0.8; }); cout << c.total(250) << "\\n"; return 0; }`,
                jsSolution: `class Checkout {
  constructor(strategy) { this.strategy = strategy; }
  total(price) { return this.strategy(price); }
}
console.log(new Checkout((p) => p * 0.8).total(250));`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
];
export const OOP_SYSTEM_BLUEPRINTS = [
    ...BASE_OOP_SYSTEM_BLUEPRINTS,
    ...OOP_EXTRA_BLUEPRINTS,
];
export const OOP_MODULES = BASE_OOP_MODULES.map((mod) => {
    const extra = OOP_EXTRA_QUESTIONS[mod.id];
    if (!extra) return mod;
    return {
        ...mod,
        mcqs: [...mod.mcqs, ...extra.mcqs],
        exercises: [...mod.exercises, ...extra.exercises],
    };
});
const BASE_OOP_SYSTEM_BLUEPRINTS = [
    {
        id: 'bp-student-mgmt',
        title: 'Student Management System',
        summary: 'Models student profiles, course enrollments, weighted GPA calculation, and academic standing.',
        conceptsUsed: ['Encapsulation', 'Composition', 'Validation Invariants'],
        classes: [
            { name: 'Student', responsibility: 'Owns private ID, name, and enrolled grade records.', methods: ['enroll(course)', 'recordGrade(code, pts)', 'computeGPA()'] },
            { name: 'Course', responsibility: 'Stores course code, credit hours, and capacity.', methods: ['hasSeat()', 'creditHours()'] },
            { name: 'Registrar', responsibility: 'Coordinates enrollments and transcript generation.', methods: ['register(student, course)', 'printTranscript(id)'] },
        ],
        cppSnippet: `class Student {
    string name;
    vector<pair<int,double>> grades; // {credits, gradePoints}
public:
    explicit Student(string n) : name(move(n)) {}
    void addGrade(int cr, double gp) { grades.push_back({cr, gp}); }
    double gpa() const {
        double pts = 0; int cr = 0;
        for (auto [c, g] : grades) { pts += c * g; cr += c; }
        return cr ? pts / cr : 0.0;
    }
};`,
        jsSnippet: `class Student {
  #grades = [];
  constructor(name) { this.name = name; }
  addGrade(credits, gp) { this.#grades.push({ credits, gp }); }
  gpa() {
    const cr = this.#grades.reduce((s, g) => s + g.credits, 0);
    if (!cr) return 0;
    return this.#grades.reduce((s, g) => s + g.credits * g.gp, 0) / cr;
  }
}`,
        debugChallenge: {
            buggyCode: `double gpa() {
  double sum = 0;
  for (auto g : grades) sum += g.gp;
  return sum / grades.size(); // Bug when grades is empty OR unequal credits!
}`,
            question: 'Identify the two defects in this GPA calculation method.',
            answer: '1) Division by zero when `grades` is empty; 2) Unweighted average ignores credit hours per course.',
        },
        outputPrediction: {
            code: `const s = new Student("Ali");
s.addGrade(3, 4.0);
s.addGrade(1, 2.0);
console.log(s.gpa().toFixed(2));`,
            predictedOutput: '3.50',
            why: '(3 * 4.0 + 1 * 2.0) / (3 + 1) = 14 / 4 = 3.50.',
        },
    },
    {
        id: 'bp-bank-account',
        title: 'Bank Account & Ledger System',
        summary: 'Enforces atomic deposits, overdraft-protected withdrawals, interest policies, and immutable transaction audit logs.',
        conceptsUsed: ['Encapsulation', 'Inheritance', 'Polymorphism'],
        classes: [
            { name: 'Account (Abstract)', responsibility: 'Maintains private balance and ledger history.', methods: ['deposit(amt)', 'withdraw(amt)', 'monthlyInterest()'] },
            { name: 'SavingsAccount', responsibility: 'Applies annual APY and minimum balance rules.', methods: ['monthlyInterest()'] },
            { name: 'CheckingAccount', responsibility: 'Allows configurable overdraft limit.', methods: ['withdraw(amt)'] },
        ],
        cppSnippet: `class Account {
protected:
    double balance = 0;
public:
    explicit Account(double b) : balance(b) {}
    void deposit(double a) { if (a > 0) balance += a; }
    virtual bool withdraw(double a) {
        if (a <= 0 || a > balance) return false;
        balance -= a; return true;
    }
    virtual ~Account() = default;
};`,
        jsSnippet: `class Account {
  #balance;
  #log = [];
  constructor(initial) { this.#balance = Math.max(0, initial); }
  deposit(a) { if (a > 0) { this.#balance += a; this.#log.push(+\`+\${a}\`); } }
  withdraw(a) {
    if (a <= 0 || a > this.#balance) return false;
    this.#balance -= a; this.#log.push(-a); return true;
  }
  get balance() { return this.#balance; }
}`,
        debugChallenge: {
            buggyCode: `withdraw(amount) {
  if (amount <= this.balance) this.balance -= amount;
}`,
            question: 'How could an attacker exploit this `withdraw` method to print free money?',
            answer: 'Passing a negative amount like `withdraw(-1000)` passes `amount <= balance` and ADDS 1000 to the balance! Always check `amount > 0`.',
        },
        outputPrediction: {
            code: `const acc = new Account(200);
console.log(acc.withdraw(250), acc.withdraw(50), acc.balance);`,
            predictedOutput: 'false true 150',
            why: '250 exceeds 200 (returns false), 50 succeeds (returns true), leaving balance 150.',
        },
    },
    {
        id: 'bp-library-mgmt',
        title: 'Library Management System',
        summary: 'Tracks book copies, member borrowing limits, due-date fine calculations, and ISBN catalog indexing.',
        conceptsUsed: ['Aggregation', 'Encapsulation', 'SRP'],
        classes: [
            { name: 'Book', responsibility: 'Holds ISBN, title, author, and checkout status.', methods: ['checkout()', 'returnCopy()'] },
            { name: 'Member', responsibility: 'Tracks active borrowed ISBNs with max quota.', methods: ['canBorrow()', 'borrow(isbn)'] },
            { name: 'LibraryCatalog', responsibility: 'Indexes books by ISBN in O(1) and calculates overdue fines.', methods: ['findByIsbn(isbn)', 'issueBook(member, isbn)'] },
        ],
        cppSnippet: `class Book {
    string isbn, title;
    bool available = true;
public:
    Book(string i, string t) : isbn(move(i)), title(move(t)) {}
    bool checkout() { if (!available) return false; available = false; return true; }
    void returnBook() { available = true; }
};`,
        jsSnippet: `class Library {
  #books = new Map();
  addBook(isbn, title) { this.#books.set(isbn, { title, available: true }); }
  borrow(isbn) {
    const b = this.#books.get(isbn);
    if (!b || !b.available) return false;
    b.available = false;
    return true;
  }
}`,
        debugChallenge: {
            buggyCode: `borrow(isbn) {
  const book = this.#books.get(isbn);
  book.available = false;
  return true;
}`,
            question: 'What two runtime/logic bugs occur in this naive `borrow` implementation?',
            answer: '1) Crashes with TypeError if `isbn` is not found (`book` is undefined); 2) Allows double-borrowing an already checked-out book.',
        },
        outputPrediction: {
            code: `const lib = new Library();
lib.addBook("978-1", "CLRS");
console.log(lib.borrow("978-1"), lib.borrow("978-1"));`,
            predictedOutput: 'true false',
            why: 'First borrow succeeds and sets available=false; second borrow is rejected.',
        },
    },
    {
        id: 'bp-employee-mgmt',
        title: 'Employee Payroll & Hierarchy System',
        summary: 'Uses polymorphism to compute compensation across salaried engineers, hourly contractors, and commission-based sales leads.',
        conceptsUsed: ['Polymorphism', 'Open/Closed Principle', 'Abstract Base Class'],
        classes: [
            { name: 'Employee (Abstract)', responsibility: 'Shared ID, name, and pure virtual `calculatePay()`.', methods: ['calculatePay()'] },
            { name: 'SalariedEmployee', responsibility: 'Fixed monthly salary + annual bonus.', methods: ['calculatePay()'] },
            { name: 'HourlyContractor', responsibility: 'Hourly rate × hours with 1.5x overtime > 40h.', methods: ['calculatePay()'] },
        ],
        cppSnippet: `class HourlyContractor : public Employee {
    double rate; int hrs;
public:
    HourlyContractor(string n, double r, int h) : Employee(move(n)), rate(r), hrs(h) {}
    double pay() const override {
        return hrs <= 40 ? hrs * rate : 40 * rate + (hrs - 40) * rate * 1.5;
    }
};`,
        jsSnippet: `class HourlyContractor {
  constructor(rate, hrs) { this.rate = rate; this.hrs = hrs; }
  pay() {
    return this.hrs <= 40
      ? this.hrs * this.rate
      : 40 * this.rate + (this.hrs - 40) * this.rate * 1.5;
  }
}`,
        debugChallenge: {
            buggyCode: `double payroll(vector<Employee> staff) { // Passed by value!
  double sum = 0;
  for (auto e : staff) sum += e.pay();
  return sum;
}`,
            question: 'Why does this C++ payroll function return 0 for every derived employee?',
            answer: 'Storing `Employee` by value slices off derived subclasses, invoking `Employee::pay()` instead of overridden derived methods. Use `vector<unique_ptr<Employee>>`.',
        },
        outputPrediction: {
            code: `console.log(new HourlyContractor(20, 45).pay());`,
            predictedOutput: '950',
            why: '40 * 20 = 800 regular + 5 * 30 = 150 overtime = 950.',
        },
    },
    {
        id: 'bp-vehicle-rental',
        title: 'Vehicle Rental Pricing System',
        summary: 'Combines Factory creation and Strategy pricing across Sedan, SUV, and Electric fleet vehicles with mileage surcharges.',
        conceptsUsed: ['Factory Pattern', 'Polymorphism', 'Composition'],
        classes: [
            { name: 'Vehicle', responsibility: 'Plate, base daily rate, availability flag.', methods: ['rentalCost(days)'] },
            { name: 'ElectricVehicle', responsibility: 'Adds green discount and zero-fuel policy.', methods: ['rentalCost(days)'] },
            { name: 'RentalDesk', responsibility: 'Books vehicles and computes total invoice.', methods: ['book(plate, days)'] },
        ],
        cppSnippet: `class Vehicle {
protected: double daily;
public:
    explicit Vehicle(double d) : daily(d) {}
    virtual double cost(int days) const { return daily * days; }
    virtual ~Vehicle() = default;
};
class ElectricCar : public Vehicle {
public:
    explicit ElectricCar(double d) : Vehicle(d) {}
    double cost(int days) const override { return Vehicle::cost(days) * 0.9; }
};`,
        jsSnippet: `class Vehicle {
  constructor(daily) { this.daily = daily; }
  cost(days) { return this.daily * days; }
}
class ElectricCar extends Vehicle {
  cost(days) { return super.cost(days) * 0.9; }
}`,
        debugChallenge: {
            buggyCode: `class ElectricCar extends Vehicle {
  cost(days) { return this.cost(days) * 0.9; }
}`,
            question: 'What happens when `new ElectricCar(100).cost(3)` executes?',
            answer: 'Infinite recursion (`RangeError: Maximum call stack size exceeded`) because `this.cost` calls itself instead of `super.cost(days)`.',
        },
        outputPrediction: {
            code: `console.log(new ElectricCar(100).cost(3));`,
            predictedOutput: '270',
            why: 'super.cost(3) = 300, multiplied by 0.9 green discount = 270.',
        },
    },
    {
        id: 'bp-university-mgmt',
        title: 'University Management System',
        summary: 'Unifies Departments, Faculty, Courses, and Students using clean aggregation, role interfaces, and observer notifications.',
        conceptsUsed: ['Aggregation', 'Observer Pattern', 'Dependency Inversion'],
        classes: [
            { name: 'Department', responsibility: 'Aggregates Faculty and Course offerings.', methods: ['addCourse(course)', 'assignFaculty(prof, course)'] },
            { name: 'CourseOffering', responsibility: 'Manages enrolled students and waitlist notifications.', methods: ['enroll(student)', 'notifyStudents(msg)'] },
            { name: 'University', responsibility: 'Top-level facade coordinating departments and semester schedules.', methods: ['summary()'] },
        ],
        cppSnippet: `class CourseOffering {
    string code; int cap; int enrolled = 0;
public:
    CourseOffering(string c, int cap) : code(move(c)), cap(cap) {}
    bool enroll() { if (enrolled >= cap) return false; enrolled++; return true; }
    int seatsLeft() const { return cap - enrolled; }
};`,
        jsSnippet: `class CourseOffering {
  #enrolled = 0;
  constructor(code, cap) { this.code = code; this.cap = cap; }
  enroll() { if (this.#enrolled >= this.cap) return false; this.#enrolled++; return true; }
  seatsLeft() { return this.cap - this.#enrolled; }
}`,
        debugChallenge: {
            buggyCode: `class Department {
  constructor(prof) { this.prof = prof; }
  closeDepartment() { this.prof.deletePermanently(); }
}`,
            question: 'Why does deleting a Professor inside `closeDepartment()` violate Aggregation modeling?',
            answer: 'Professors have independent lifecycles and may transfer to other departments; a Department aggregates Faculty rather than owning their existence.',
        },
        outputPrediction: {
            code: `const cs201 = new CourseOffering("CS201", 2);
cs201.enroll(); cs201.enroll(); cs201.enroll();
console.log(cs201.seatsLeft());`,
            predictedOutput: '0',
            why: 'First two enrollments fill capacity 2; third returns false leaving 0 seats.',
        },
    },
];
