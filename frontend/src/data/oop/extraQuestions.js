export const OOP_EXTRA_QUESTIONS = {
    'oop-01-fundamentals': {
        mcqs: [
            {
                id: 'oop-01-q4',
                question: 'What is "high cohesion" in object-oriented design?',
                options: [
                    'Putting all application functions into one giant God class',
                    'Keeping closely related state and behaviors focused on a single domain responsibility inside one class',
                    'Sharing global variables across every class',
                    'Inheriting from at least 5 base classes',
                ],
                correctIndex: 1,
                explanation: 'High cohesion means every field and method in a class serves one clear, unified purpose.',
            },
            {
                id: 'oop-01-q5',
                question: 'What does "loose coupling" between two classes mean?',
                options: [
                    'Classes communicate through clean interfaces rather than depending on each other’s private internals',
                    'Classes cannot call each other’s methods',
                    'Classes must live in the same file',
                    'Classes share raw memory pointers',
                ],
                correctIndex: 0,
                explanation: 'Loose coupling lets you modify or replace one component without cascading edits across the codebase.',
            },
            {
                id: 'oop-01-q6',
                question: 'What is an "anemic domain model" anti-pattern?',
                options: [
                    'A class with too many private methods',
                    'Objects that act merely as passive data bags with public getters/setters while all business rules live elsewhere',
                    'A class using `#private` fields',
                    'A class with a constructor',
                ],
                correctIndex: 1,
                explanation: 'Rich domain objects own both their data and the business invariants that manipulate that data.',
            },
        ],
        exercises: [
            {
                id: 'oop-01-ex4',
                level: 'Short',
                title: 'Immutable Money Value Object',
                prompt: 'Create a Money(amount, currency) class where `.add(other)` returns a new Money instance without mutating either operand.',
                expectedOutput: '150 USD',
                hint: 'Validate matching currency and return `new Money(this.amount + other.amount, this.currency)`.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
class Money {
    int amt; string cur;
public:
    Money(int a, string c) : amt(a), cur(move(c)) {}
    Money add(const Money& o) const { return Money(amt + o.amt, cur); }
    void print() const { cout << amt << " " << cur << "\\n"; }
};
int main() { Money a(100, "USD"), b(50, "USD"); a.add(b).print(); return 0; }`,
                jsSolution: `class Money {
  constructor(amount, currency) { this.amount = amount; this.currency = currency; }
  add(other) { return new Money(this.amount + other.amount, this.currency); }
}
const total = new Money(100, "USD").add(new Money(50, "USD"));
console.log(\`\${total.amount} \${total.currency}\`);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'oop-01-ex5',
                level: 'Intermediate',
                title: 'Order Lifecycle State Guard',
                prompt: 'Build an Order class starting in `"DRAFT"`, allowing `pay()` -> `"PAID"` and `ship()` -> `"SHIPPED"` only after payment.',
                expectedOutput: 'PAID -> SHIPPED',
                hint: 'Reject `ship()` unless current status is `"PAID"`.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
class Order {
    string st = "DRAFT";
public:
    void pay() { if (st == "DRAFT") st = "PAID"; }
    void ship() { if (st == "PAID") st = "SHIPPED"; }
    string status() const { return st; }
};
int main() {
    Order o; o.ship(); o.pay(); string s1 = o.status(); o.ship();
    cout << s1 << " -> " << o.status() << "\\n";
    return 0;
}`,
                jsSolution: `class Order {
  #st = "DRAFT";
  pay() { if (this.#st === "DRAFT") this.#st = "PAID"; }
  ship() { if (this.#st === "PAID") this.#st = "SHIPPED"; }
  get status() { return this.#st; }
}
const o = new Order(); o.ship(); o.pay(); const s1 = o.status; o.ship();
console.log(\`\${s1} -> \${o.status}\`);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    'oop-02-classes-objects': {
        mcqs: [
            {
                id: 'oop-02-q4',
                question: 'Can a `static` method directly access an instance field like `this.name`?',
                options: [
                    'Yes, always',
                    'No — static methods belong to the class and have no receiver instance (`this` is not an object instance)',
                    'Only in C++',
                    'Only if the field is public',
                ],
                correctIndex: 1,
                explanation: 'Static methods operate at the class level and can only access static members or arguments passed to them.',
            },
            {
                id: 'oop-02-q5',
                question: 'In JavaScript, what does `fn.bind(obj)` do when passing a class method as an event callback?',
                options: [
                    'Copies all fields onto `window`',
                    'Creates a new function permanently bound so `this` always refers to `obj`',
                    'Converts the method into a static method',
                    'Prevents garbage collection errors',
                ],
                correctIndex: 1,
                explanation: '`.bind(obj)` fixes `this` permanently regardless of how the callback is later invoked.',
            },
            {
                id: 'oop-02-q6',
                question: 'Where are methods defined on a JavaScript ES6 `class` stored in memory?',
                options: [
                    'Duplicated on every single instance object',
                    'Shared once on `ClassName.prototype` and looked up via the prototype chain',
                    'Inside `localStorage`',
                    'As global functions on `globalThis`',
                ],
                correctIndex: 1,
                explanation: 'Prototype methods are shared across all instances, saving significant heap memory.',
            },
        ],
        exercises: [
            {
                id: 'oop-02-ex4',
                level: 'Short',
                title: 'Singleton-Style Instance Registry Counter',
                prompt: 'Track active instances in a `Connection` class with `open()` static factory and `activeCount()` static getter.',
                expectedOutput: '2',
                hint: 'Increment a static counter in the constructor and return it from `Connection.activeCount()`.',
                cppSolution: `#include <iostream>
using namespace std;
class Connection {
    static int active;
public:
    Connection() { active++; }
    static int activeCount() { return active; }
};
int Connection::active = 0;
int main() { Connection a, b; cout << Connection::activeCount() << "\\n"; return 0; }`,
                jsSolution: `class Connection {
  static #active = 0;
  constructor() { Connection.#active++; }
  static activeCount() { return Connection.#active; }
}
new Connection(); new Connection();
console.log(Connection.activeCount());`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'oop-02-ex5',
                level: 'Intermediate',
                title: 'Fluent Query Filter Builder',
                prompt: 'Build `QueryBuilder` with `.select(col)`, `.where(cond)`, and `.build()` supporting chaining.',
                expectedOutput: 'SELECT name WHERE active=1',
                hint: 'Store fields on `this` and return `this` (or `*this`) from each builder step.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
class QueryBuilder {
    string col, cond;
public:
    QueryBuilder& select(string c) { col = move(c); return *this; }
    QueryBuilder& where(string w) { cond = move(w); return *this; }
    string build() const { return "SELECT " + col + " WHERE " + cond; }
};
int main() { cout << QueryBuilder().select("name").where("active=1").build() << "\\n"; return 0; }`,
                jsSolution: `class QueryBuilder {
  #col = '*'; #cond = '';
  select(c) { this.#col = c; return this; }
  where(w) { this.#cond = w; return this; }
  build() { return \`SELECT \${this.#col} WHERE \${this.#cond}\`; }
}
console.log(new QueryBuilder().select("name").where("active=1").build());`,
                complexity: 'Time: O(L) | Space: O(L)',
            },
        ],
    },
    'oop-03-constructors': {
        mcqs: [
            {
                id: 'oop-03-q4',
                question: 'Why are C++ member initializer lists (`Point(int x) : x(x) {}`) preferred over assignment inside the constructor body?',
                options: [
                    'They directly construct member fields once instead of default-constructing and reassigning (and are mandatory for `const` and reference members)',
                    'They make all fields public',
                    'They disable copy constructors',
                    'They allocate the object on the heap',
                ],
                correctIndex: 0,
                explanation: 'Initializer lists avoid redundant work and are the only valid way to initialize `const` or `&` members.',
            },
            {
                id: 'oop-03-q5',
                question: 'What is the C++ "Rule of Zero"?',
                options: [
                    'Never write any constructors',
                    'Delegate resource ownership to RAII types (`std::vector`, `std::string`, `std::unique_ptr`) so you need zero custom destructors or copy/move ops',
                    'Always initialize integers to zero only',
                    'Avoid classes with more than zero fields',
                ],
                correctIndex: 1,
                explanation: 'Using standard RAII wrappers makes compiler-generated copy, move, and destruction automatically safe.',
            },
            {
                id: 'oop-03-q6',
                question: 'What does marking a single-argument C++ constructor `explicit` prevent?',
                options: [
                    'Calling the constructor with `new`',
                    'Unintended implicit type conversions (e.g., passing `500` where a `BankAccount` is expected)',
                    'Using default parameter values',
                    'Subclassing the class',
                ],
                correctIndex: 1,
                explanation: '`explicit` requires callers to construct the object intentionally, preventing subtle overload bugs.',
            },
        ],
        exercises: [
            {
                id: 'oop-03-ex4',
                level: 'Short',
                title: 'Static Factory from CSV String',
                prompt: 'Add `User.fromCSV("Zabeeh,21")` static factory returning a User instance with name and age.',
                expectedOutput: 'Zabeeh (21)',
                hint: 'Split on comma, parse integer age, and return `new User(name, age)`.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
class User {
public:
    string name; int age;
    User(string n, int a) : name(move(n)), age(a) {}
    static User fromCSV(const string& row) {
        size_t pos = row.find(',');
        return User(row.substr(0, pos), stoi(row.substr(pos + 1)));
    }
};
int main() { auto u = User::fromCSV("Zabeeh,21"); cout << u.name << " (" << u.age << ")\\n"; return 0; }`,
                jsSolution: `class User {
  constructor(name, age) { this.name = name; this.age = age; }
  static fromCSV(row) {
    const [name, age] = row.split(',');
    return new User(name, Number(age));
  }
}
const u = User.fromCSV("Zabeeh,21");
console.log(\`\${u.name} (\${u.age})\`);`,
                complexity: 'Time: O(L) | Space: O(L)',
            },
            {
                id: 'oop-03-ex5',
                level: 'Intermediate',
                title: 'RAII Scoped Timer Guard',
                prompt: 'Create a `ScopeGuard` that prints `"ENTER"` on construction and `"EXIT"` on cleanup/destruction.',
                expectedOutput: 'ENTER\nWORK\nEXIT',
                hint: 'Print in constructor and destructor (`~ScopeGuard()` in C++ or `.dispose()` in JS).',
                cppSolution: `#include <iostream>
using namespace std;
struct ScopeGuard {
    ScopeGuard() { cout << "ENTER\\n"; }
    ~ScopeGuard() { cout << "EXIT\\n"; }
};
int main() {
    { ScopeGuard g; cout << "WORK\\n"; }
    return 0;
}`,
                jsSolution: `class ScopeGuard {
  constructor() { console.log("ENTER"); }
  dispose() { console.log("EXIT"); }
}
const g = new ScopeGuard();
try { console.log("WORK"); } finally { g.dispose(); }`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    'oop-04-encapsulation': {
        mcqs: [
            {
                id: 'oop-04-q4',
                question: 'Why can returning a direct reference to a private JS array (`get items() { return this.#items; }`) break encapsulation?',
                options: [
                    'JavaScript arrays cannot be returned from getters',
                    'External callers can call `.push()` or `.pop()` on the returned reference, bypassing class validation',
                    'It causes a SyntaxError',
                    'It converts the array into a string',
                ],
                correctIndex: 1,
                explanation: 'Returning a defensive copy (`[...this.#items]`) or read-only view protects internal invariants.',
            },
            {
                id: 'oop-04-q5',
                question: 'In JavaScript, what happens if external code tries to read `obj.#secret` outside the class body?',
                options: [
                    'Returns `undefined` silently',
                    'Throws a SyntaxError at parse time',
                    'Logs a warning and returns null',
                    'Reads the value anyway',
                ],
                correctIndex: 1,
                explanation: 'Private `#` identifiers are strictly enforced by the JS engine and cannot be referenced outside their declaring class.',
            },
            {
                id: 'oop-04-q6',
                question: 'What is the "Tell, Don’t Ask" principle in OOP encapsulation?',
                options: [
                    'Avoid writing return statements',
                    'Tell an object to perform an action (`cart.checkout()`) rather than pulling out its internals to decide externally',
                    'Never write getter methods in any program',
                    'Make all methods static',
                ],
                correctIndex: 1,
                explanation: 'Bundling decision logic with the data it inspects minimizes duplication and keeps invariants intact.',
            },
        ],
        exercises: [
            {
                id: 'oop-04-ex4',
                level: 'Short',
                title: 'Encapsulated Temperature Converter',
                prompt: 'Store temperature privately in Celsius and expose a computed `fahrenheit` getter (`C * 9/5 + 32`).',
                expectedOutput: '68',
                hint: 'Compute Fahrenheit dynamically from private `#celsius` so the two units can never go out of sync.',
                cppSolution: `#include <iostream>
using namespace std;
class Temperature {
    double c;
public:
    explicit Temperature(double celsius) : c(celsius) {}
    double fahrenheit() const { return c * 9.0 / 5.0 + 32.0; }
};
int main() { Temperature t(20); cout << t.fahrenheit() << "\\n"; return 0; }`,
                jsSolution: `class Temperature {
  #c;
  constructor(c) { this.#c = c; }
  get fahrenheit() { return (this.#c * 9) / 5 + 32; }
}
console.log(new Temperature(20).fahrenheit);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'oop-04-ex5',
                level: 'Intermediate',
                title: 'Audited Wallet with Transaction Log',
                prompt: 'Record every valid deposit/withdrawal in a private ledger and expose `historyCount()` without exposing mutable ledger access.',
                expectedOutput: 'balance=80, tx=2',
                hint: 'Push a transaction entry only when an operation succeeds.',
                cppSolution: `#include <iostream>
#include <vector>
using namespace std;
class Wallet {
    int bal = 0; vector<int> log;
public:
    void deposit(int a) { if (a > 0) { bal += a; log.push_back(a); } }
    bool withdraw(int a) { if (a <= 0 || a > bal) return false; bal -= a; log.push_back(-a); return true; }
    int balance() const { return bal; }
    size_t txCount() const { return log.size(); }
};
int main() {
    Wallet w; w.deposit(100); w.withdraw(20); w.withdraw(500);
    cout << "balance=" << w.balance() << ", tx=" << w.txCount() << "\\n";
    return 0;
}`,
                jsSolution: `class Wallet {
  #bal = 0; #log = [];
  deposit(a) { if (a > 0) { this.#bal += a; this.#log.push(a); } }
  withdraw(a) { if (a <= 0 || a > this.#bal) return false; this.#bal -= a; this.#log.push(-a); return true; }
  get balance() { return this.#bal; }
  get txCount() { return this.#log.length; }
}
const w = new Wallet(); w.deposit(100); w.withdraw(20); w.withdraw(500);
console.log(\`balance=\${w.balance}, tx=\${w.txCount}\`);`,
                complexity: 'Time: O(1) | Space: O(k)',
            },
        ],
    },
    'oop-05-inheritance': {
        mcqs: [
            {
                id: 'oop-05-q4',
                question: 'In what order do constructors and destructors execute for `class Derived : public Base` in C++?',
                options: [
                    'Derived constructor first, then Base constructor',
                    'Base constructor runs first, then Derived; destructors run in reverse (Derived first, then Base)',
                    'Both run simultaneously in random order',
                    'Only Derived constructor runs',
                ],
                correctIndex: 1,
                explanation: 'Base subobjects must be initialized before Derived relies on them, and torn down in exact reverse order.',
            },
            {
                id: 'oop-05-q5',
                question: 'What is the "Fragile Base Class" problem in deep inheritance hierarchies?',
                options: [
                    'Base classes use too much RAM',
                    'Small internal changes to a base class can unintentionally break assumptions in distant subclasses',
                    'Subclasses cannot inherit public methods',
                    'Base classes cannot have constructors',
                ],
                correctIndex: 1,
                explanation: 'Deep inheritance tightly couples subclasses to base internals — a major reason to prefer shallow hierarchies or composition.',
            },
            {
                id: 'oop-05-q6',
                question: 'In C++, what does marking a class or virtual method `final` enforce?',
                options: [
                    'It prevents further inheritance from that class or further overriding of that method',
                    'It makes the object immutable',
                    'It deletes the class after main() ends',
                    'It makes all fields static',
                ],
                correctIndex: 0,
                explanation: '`final` seals a class or virtual override, documenting intent and enabling compiler devirtualization.',
            },
        ],
        exercises: [
            {
                id: 'oop-05-ex4',
                level: 'Short',
                title: 'Role Hierarchy with Super Greeting',
                prompt: 'Extend `Member(name)` with `Admin(name, level)` whose `badge()` reuses `super.badge()` plus `" [L" + level + "]"`.',
                expectedOutput: 'Zabeeh [L3]',
                hint: 'Call `Member::badge()` in C++ or `super.badge()` in JS.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
class Member {
    string name;
public:
    explicit Member(string n) : name(move(n)) {}
    virtual string badge() const { return name; }
    virtual ~Member() = default;
};
class Admin : public Member {
    int lvl;
public:
    Admin(string n, int l) : Member(move(n)), lvl(l) {}
    string badge() const override { return Member::badge() + " [L" + to_string(lvl) + "]"; }
};
int main() { Admin a("Zabeeh", 3); cout << a.badge() << "\\n"; return 0; }`,
                jsSolution: `class Member {
  constructor(name) { this.name = name; }
  badge() { return this.name; }
}
class Admin extends Member {
  constructor(name, lvl) { super(name); this.lvl = lvl; }
  badge() { return \`\${super.badge()} [L\${this.lvl}]\`; }
}
console.log(new Admin("Zabeeh", 3).badge());`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'oop-05-ex5',
                level: 'Intermediate',
                title: 'Sealed Discount Coupon Hierarchy',
                prompt: 'Create base `Coupon` with `apply(price)` and subclasses `PercentCoupon(pct)` and `FlatCoupon(amt)`.',
                expectedOutput: '80 85',
                hint: 'Override `apply(price)` and clamp final price to at least 0.',
                cppSolution: `#include <iostream>
#include <algorithm>
using namespace std;
struct Coupon { virtual double apply(double p) const = 0; virtual ~Coupon() = default; };
struct PercentCoupon : Coupon { double pct; explicit PercentCoupon(double x): pct(x) {} double apply(double p) const override { return p * (1.0 - pct / 100.0); } };
struct FlatCoupon : Coupon { double amt; explicit FlatCoupon(double x): amt(x) {} double apply(double p) const override { return max(0.0, p - amt); } };
int main() { PercentCoupon a(20); FlatCoupon b(15); cout << a.apply(100) << " " << b.apply(100) << "\\n"; return 0; }`,
                jsSolution: `class Coupon { apply(p) { return p; } }
class PercentCoupon extends Coupon {
  constructor(pct) { super(); this.pct = pct; }
  apply(p) { return p * (1 - this.pct / 100); }
}
class FlatCoupon extends Coupon {
  constructor(amt) { super(); this.amt = amt; }
  apply(p) { return Math.max(0, p - this.amt); }
}
console.log(new PercentCoupon(20).apply(100), new FlatCoupon(15).apply(100));`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    'oop-06-polymorphism': {
        mcqs: [
            {
                id: 'oop-06-q4',
                question: 'What is the runtime cost of a C++ `virtual` method call compared to a non-virtual call?',
                options: [
                    'O(n) linear search over all classes',
                    'One extra pointer indirection through the object’s vptr -> vtable (O(1))',
                    'A disk lookup',
                    'Zero difference in memory layout (no vptr needed)',
                ],
                correctIndex: 1,
                explanation: 'Each polymorphic object carries a hidden vptr pointing to its class’s vtable for constant-time dispatch.',
            },
            {
                id: 'oop-06-q5',
                question: 'Which C++ feature delivers compile-time (static) polymorphism with zero vtable overhead?',
                options: ['Templates (`template <typename T>`) & Function Overloading', '`virtual` destructors', '`dynamic_cast`', '`nullptr`'],
                correctIndex: 0,
                explanation: 'Templates instantiate specialized machine code at compile time, enabling inlining and zero dispatch overhead.',
            },
            {
                id: 'oop-06-q6',
                question: 'In JavaScript duck typing, what determines whether an object can be passed to `renderAll(drawables)`?',
                options: [
                    'It must inherit from `class Drawable`',
                    'It simply needs to expose a callable `.draw()` method matching the expected contract',
                    'It must be declared with `struct`',
                    'It must have a numeric `id` field',
                ],
                correctIndex: 1,
                explanation: 'Duck typing checks behavior ("if it walks and quacks like a duck") rather than strict class inheritance.',
            },
        ],
        exercises: [
            {
                id: 'oop-06-ex4',
                level: 'Short',
                title: 'Polymorphic Serializer Pipeline',
                prompt: 'Implement `JsonFormatter` and `CsvFormatter` sharing `.format(k, v)` and print formatted output for `("role", "dev")`.',
                expectedOutput: '{"role":"dev"}\nrole,dev',
                hint: 'Iterate over an array of formatters calling `.format("role", "dev")`.',
                cppSolution: `#include <iostream>
#include <vector>
#include <memory>
#include <string>
using namespace std;
struct Formatter { virtual string format(string k, string v) const = 0; virtual ~Formatter() = default; };
struct JsonFmt : Formatter { string format(string k, string v) const override { return "{\\"" + k + "\\":\\"" + v + "\\"}"; } };
struct CsvFmt : Formatter { string format(string k, string v) const override { return k + "," + v; } };
int main() {
    vector<unique_ptr<Formatter>> fs; fs.push_back(make_unique<JsonFmt>()); fs.push_back(make_unique<CsvFmt>());
    for (auto& f : fs) cout << f->format("role", "dev") << "\\n";
    return 0;
}`,
                jsSolution: `const formatters = [
  { format: (k, v) => JSON.stringify({ [k]: v }) },
  { format: (k, v) => \`\${k},\${v}\` },
];
for (const f of formatters) console.log(f.format("role", "dev"));`,
                complexity: 'Time: O(n) | Space: O(1)',
            },
            {
                id: 'oop-06-ex5',
                level: 'Intermediate',
                title: 'Generic Max Template / Comparator',
                prompt: 'Write a reusable `maxOf(a, b)` working polymorphically for integers and strings.',
                expectedOutput: '99 zebra',
                hint: 'Use `template <typename T>` in C++ or standard `<` comparison in JS.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
template <typename T>
T maxOf(const T& a, const T& b) { return a > b ? a : b; }
int main() { cout << maxOf(42, 99) << " " << maxOf(string("apple"), string("zebra")) << "\\n"; return 0; }`,
                jsSolution: `const maxOf = (a, b) => (a > b ? a : b);
console.log(maxOf(42, 99), maxOf("apple", "zebra"));`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    'oop-07-abstraction': {
        mcqs: [
            {
                id: 'oop-07-q4',
                question: 'Can you directly instantiate a C++ class containing at least one pure virtual function (`= 0`)?',
                options: [
                    'Yes, with default arguments',
                    'No — an abstract class can only be inherited and implemented by concrete subclasses',
                    'Only inside `main()`',
                    'Only with `malloc`',
                ],
                correctIndex: 1,
                explanation: 'Pure virtual methods declare an incomplete contract that derived classes must fulfill before instantiation.',
            },
            {
                id: 'oop-07-q5',
                question: 'How does the Template Method pattern combine abstraction with reuse?',
                options: [
                    'It defines an invariant algorithm skeleton in an abstract base class while delegating variable steps to subclass hooks',
                    'It copies code into every subclass',
                    'It eliminates all base classes',
                    'It uses global variables for hooks',
                ],
                correctIndex: 0,
                explanation: 'The base method orchestrates the workflow (`parse -> transform -> export`) and subclasses customize specific steps.',
            },
            {
                id: 'oop-07-q6',
                question: 'In JavaScript, how can a base class prevent direct instantiation (`new AbstractRepo()`) at runtime?',
                options: [
                    'Using `abstract class` keyword in vanilla JS',
                    'Checking `if (new.target === AbstractRepo) throw new Error(...)` inside the constructor',
                    'Making constructor async',
                    'Returning `false` from constructor',
                ],
                correctIndex: 1,
                explanation: '`new.target` identifies the exact constructor invoked with `new`, enabling runtime abstract base guards.',
            },
        ],
        exercises: [
            {
                id: 'oop-07-ex4',
                level: 'Short',
                title: 'Abstract Storage Interface Guard',
                prompt: 'Create `Storage` base throwing if instantiated directly, and `MemoryStorage` implementing `set(k, v)` and `get(k)`.',
                expectedOutput: 'ok',
                hint: 'Use `new.target === Storage` in JS or pure virtual methods `= 0` in C++.',
                cppSolution: `#include <iostream>
#include <unordered_map>
#include <string>
using namespace std;
struct Storage { virtual void set(string k, string v) = 0; virtual string get(string k) const = 0; virtual ~Storage() = default; };
class MemoryStorage : public Storage {
    unordered_map<string, string> m;
public:
    void set(string k, string v) override { m[k] = v; }
    string get(string k) const override { return m.at(k); }
};
int main() { MemoryStorage s; s.set("status", "ok"); cout << s.get("status") << "\\n"; return 0; }`,
                jsSolution: `class Storage {
  constructor() { if (new.target === Storage) throw new Error("Abstract"); }
}
class MemoryStorage extends Storage {
  #m = new Map();
  set(k, v) { this.#m.set(k, v); }
  get(k) { return this.#m.get(k); }
}
const s = new MemoryStorage(); s.set("status", "ok"); console.log(s.get("status"));`,
                complexity: 'Time: O(1) | Space: O(n)',
            },
            {
                id: 'oop-07-ex5',
                level: 'Intermediate',
                title: 'Template Method Data Exporter',
                prompt: 'Implement base `Exporter` with `run(rows)` calling `header()` + `formatRow(r)`, specialized by `MarkdownExporter`.',
                expectedOutput: '# Report\n- Alpha\n- Beta',
                hint: 'Keep `run()` in base class and override `header()` and `formatRow()` in subclass.',
                cppSolution: `#include <iostream>
#include <vector>
#include <string>
using namespace std;
class Exporter {
public:
    void run(const vector<string>& rows) const {
        cout << header() << "\\n";
        for (const auto& r : rows) cout << formatRow(r) << "\\n";
    }
    virtual string header() const = 0;
    virtual string formatRow(const string& r) const = 0;
    virtual ~Exporter() = default;
};
class MarkdownExporter : public Exporter {
public:
    string header() const override { return "# Report"; }
    string formatRow(const string& r) const override { return "- " + r; }
};
int main() { MarkdownExporter().run({"Alpha", "Beta"}); return 0; }`,
                jsSolution: `class Exporter {
  run(rows) { return [this.header(), ...rows.map((r) => this.formatRow(r))].join("\\n"); }
}
class MarkdownExporter extends Exporter {
  header() { return "# Report"; }
  formatRow(r) { return \`- \${r}\`; }
}
console.log(new MarkdownExporter().run(["Alpha", "Beta"]));`,
                complexity: 'Time: O(n) | Space: O(n)',
            },
        ],
    },
    'oop-08-advanced': {
        mcqs: [
            {
                id: 'oop-08-q4',
                question: 'Which statement cleanly distinguishes Composition from Aggregation?',
                options: [
                    'Composition implies exclusive lifecycle ownership (part dies with whole); Aggregation references independent objects that outlive the container',
                    'Aggregation only works in C++',
                    'Composition requires inheritance',
                    'They are identical concepts',
                ],
                correctIndex: 0,
                explanation: 'House-Room is Composition (destroying the house destroys its rooms); Team-Player is Aggregation (players exist independently).',
            },
            {
                id: 'oop-08-q5',
                question: 'Why does Dependency Injection (passing collaborators into the constructor) dramatically improve unit testing?',
                options: [
                    'It compiles code faster',
                    'Tests can inject lightweight in-memory fakes or mocks instead of hitting real databases or payment APIs',
                    'It eliminates all constructors',
                    'It automatically fixes syntax bugs',
                ],
                correctIndex: 1,
                explanation: 'Constructor injection decouples business logic from concrete infrastructure.',
            },
            {
                id: 'oop-08-q6',
                question: 'When should a C++ `friend` function or class be used?',
                options: [
                    'On every class so nothing is private',
                    'Sparingly for tightly coupled helpers like `operator<<` stream printing that require direct private field access',
                    'Instead of inheritance everywhere',
                    'To replace public getters',
                ],
                correctIndex: 1,
                explanation: 'Overusing `friend` erodes encapsulation; reserve it for symmetric operators like `<<` or tightly paired internals.',
            },
        ],
        exercises: [
            {
                id: 'oop-08-ex4',
                level: 'Short',
                title: 'Composed Order & LineItems',
                prompt: 'Compose `Invoice` owning private `LineItem(qty, price)` objects and compute `grandTotal()`.',
                expectedOutput: '130',
                hint: 'Each `LineItem` computes `qty * price`; `Invoice` sums its composed items.',
                cppSolution: `#include <iostream>
#include <vector>
using namespace std;
struct LineItem { int qty, price; int subtotal() const { return qty * price; } };
class Invoice {
    vector<LineItem> items;
public:
    void add(int q, int p) { items.push_back({q, p}); }
    int total() const { int s = 0; for (auto& i : items) s += i.subtotal(); return s; }
};
int main() { Invoice inv; inv.add(2, 40); inv.add(5, 10); cout << inv.total() << "\\n"; return 0; }`,
                jsSolution: `class LineItem {
  constructor(qty, price) { this.qty = qty; this.price = price; }
  subtotal() { return this.qty * this.price; }
}
class Invoice {
  #items = [];
  add(q, p) { this.#items.push(new LineItem(q, p)); }
  total() { return this.#items.reduce((s, i) => s + i.subtotal(), 0); }
}
const inv = new Invoice(); inv.add(2, 40); inv.add(5, 10); console.log(inv.total());`,
                complexity: 'Time: O(n) | Space: O(n)',
            },
            {
                id: 'oop-08-ex5',
                level: 'Intermediate',
                title: 'Constructor-Injected AuthService',
                prompt: 'Inject a `TokenSigner` dependency into `AuthService` so production and test signers can be swapped cleanly.',
                expectedOutput: 'tok:alice',
                hint: 'Accept `signer` in `AuthService` constructor and delegate `login(user)` to `signer.sign(user)`.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
struct Signer { virtual string sign(const string& u) const = 0; virtual ~Signer() = default; };
struct TestSigner : Signer { string sign(const string& u) const override { return "tok:" + u; } };
class AuthService {
    const Signer& signer;
public:
    explicit AuthService(const Signer& s) : signer(s) {}
    string login(const string& u) const { return signer.sign(u); }
};
int main() { TestSigner ts; AuthService svc(ts); cout << svc.login("alice") << "\\n"; return 0; }`,
                jsSolution: `class AuthService {
  constructor(signer) { this.signer = signer; }
  login(user) { return this.signer.sign(user); }
}
const testSigner = { sign: (u) => \`tok:\${u}\` };
console.log(new AuthService(testSigner).login("alice"));`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    'oop-09-solid-patterns': {
        mcqs: [
            {
                id: 'oop-09-q4',
                question: 'Which SOLID principle states that subclasses must be substitutable for their base types without breaking expected behavior?',
                options: [
                    'Single Responsibility Principle (SRP)',
                    'Liskov Substitution Principle (LSP)',
                    'Interface Segregation Principle (ISP)',
                    'Dependency Inversion Principle (DIP)',
                ],
                correctIndex: 1,
                explanation: 'Classic LSP violation: inheriting `Square` from mutable `Rectangle` breaks `setWidth()` / `setHeight()` independence.',
            },
            {
                id: 'oop-09-q5',
                question: 'Which design pattern lets one publisher notify an arbitrary number of loosely coupled subscribers when state changes?',
                options: ['Singleton Pattern', 'Observer Pattern (Pub/Sub)', 'Adapter Pattern', 'Flyweight Pattern'],
                correctIndex: 1,
                explanation: 'Observer decouples event producers from consumers so listeners can subscribe and unsubscribe dynamically.',
            },
            {
                id: 'oop-09-q6',
                question: 'What problem does the Interface Segregation Principle (ISP) prevent?',
                options: [
                    'Forcing classes to implement bloated "fat" interfaces containing methods they do not need',
                    'Having too many small interfaces',
                    'Using composition instead of inheritance',
                    'Writing unit tests',
                ],
                correctIndex: 0,
                explanation: 'Splitting large contracts into focused interfaces (e.g., `Printable`, `Scannable`) keeps implementations clean.',
            },
        ],
        exercises: [
            {
                id: 'oop-09-ex4',
                level: 'Short',
                title: 'Observer Pattern Event Bus',
                prompt: 'Implement `EventBus` with `subscribe(fn)` and `emit(payload)` notifying two subscribers with `"DEPLOYED"`.',
                expectedOutput: 'Log: DEPLOYED\nSlack: DEPLOYED',
                hint: 'Keep an array of callbacks and iterate through them on `emit(payload)`.',
                cppSolution: `#include <iostream>
#include <vector>
#include <functional>
#include <string>
using namespace std;
class EventBus {
    vector<function<void(const string&)>> subs;
public:
    void subscribe(function<void(const string&)> fn) { subs.push_back(move(fn)); }
    void emit(const string& msg) const { for (auto& fn : subs) fn(msg); }
};
int main() {
    EventBus bus;
    bus.subscribe([](const string& m){ cout << "Log: " << m << "\\n"; });
    bus.subscribe([](const string& m){ cout << "Slack: " << m << "\\n"; });
    bus.emit("DEPLOYED");
    return 0;
}`,
                jsSolution: `class EventBus {
  #subs = [];
  subscribe(fn) { this.#subs.push(fn); }
  emit(msg) { for (const fn of this.#subs) fn(msg); }
}
const bus = new EventBus();
bus.subscribe((m) => console.log("Log:", m));
bus.subscribe((m) => console.log("Slack:", m));
bus.emit("DEPLOYED");`,
                complexity: 'Time: O(subscribers) | Space: O(subscribers)',
            },
            {
                id: 'oop-09-ex5',
                level: 'Intermediate',
                title: 'Adapter Pattern Legacy Payment Bridge',
                prompt: 'Wrap a legacy `OldGateway.makePayment(cents)` inside a modern `PaymentAdapter.payDollars(dollars)` interface.',
                expectedOutput: 'Charged 2500 cents',
                hint: 'Convert dollars to `Math.round(dollars * 100)` inside the adapter and delegate to `oldGateway`.',
                cppSolution: `#include <iostream>
using namespace std;
struct OldGateway { void makePayment(int cents) const { cout << "Charged " << cents << " cents\\n"; } };
class PaymentAdapter {
    OldGateway legacy;
public:
    void payDollars(double d) const { legacy.makePayment(static_cast<int>(d * 100 + 0.5)); }
};
int main() { PaymentAdapter().payDollars(25.0); return 0; }`,
                jsSolution: `class OldGateway {
  makePayment(cents) { console.log(\`Charged \${cents} cents\`); }
}
class PaymentAdapter {
  constructor(legacy) { this.legacy = legacy; }
  payDollars(d) { this.legacy.makePayment(Math.round(d * 100)); }
}
new PaymentAdapter(new OldGateway()).payDollars(25);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
};

export const OOP_EXTRA_BLUEPRINTS = [
    {
        id: 'bp-ride-dispatch',
        title: 'Ride-Sharing Dispatch & Surge Engine',
        summary: 'Coordinates Rider requests, Driver matching, and swappable SurgePricing strategies while keeping dispatch decoupled from fare formulas.',
        conceptsUsed: ['Strategy Pattern', 'Encapsulation', 'Dependency Injection'],
        classes: [
            { name: 'PricingStrategy', responsibility: 'Abstract fare contract allowing Standard, Surge, or Promo pricing.', methods: ['calculateFare(km, mins)'] },
            { name: 'Driver', responsibility: 'Tracks availability status and location coordinates safely.', methods: ['acceptRide()', 'completeRide()'] },
            { name: 'DispatchService', responsibility: 'Matches available drivers and quotes fares via injected PricingStrategy.', methods: ['requestRide(km, mins)'] },
        ],
        cppSnippet: `struct PricingStrategy {
    virtual double fare(double km) const = 0;
    virtual ~PricingStrategy() = default;
};
struct SurgePricing : PricingStrategy {
    double mult;
    explicit SurgePricing(double m) : mult(m) {}
    double fare(double km) const override { return (5.0 + km * 2.0) * mult; }
};`,
        jsSnippet: `class SurgePricing {
  constructor(mult) { this.mult = mult; }
  fare(km) { return (5 + km * 2) * this.mult; }
}
class DispatchService {
  constructor(strategy) { this.strategy = strategy; }
  quote(km) { return this.strategy.fare(km); }
}`,
        debugChallenge: {
            buggyCode: `class DispatchService {
  quote(km, isPeak) {
    if (isPeak) return (5 + km * 2) * 1.5;
    // Adding night, airport, holiday, VIP soon...
    return 5 + km * 2;
  }
}`,
            question: 'Which SOLID principle does hardcoding every fare multiplier inside `DispatchService.quote()` violate?',
            answer: 'Open/Closed Principle (OCP) — every new pricing tier forces modifying `DispatchService` instead of injecting a new `PricingStrategy` subclass.',
        },
        outputPrediction: {
            code: `const svc = new DispatchService(new SurgePricing(1.5));
console.log(svc.quote(10));`,
            predictedOutput: '37.5',
            why: 'Base fare is 5 + 10 * 2 = 25; multiplied by 1.5 surge factor equals 37.5.',
        },
    },
    {
        id: 'bp-notification-bus',
        title: 'Multi-Channel Notification & Event Bus',
        summary: 'Broadcasts domain events (OrderPlaced, PaymentFailed) to Email, Push, and Audit subscribers using Observer and Interface Segregation.',
        conceptsUsed: ['Observer Pattern', 'Polymorphism', 'Interface Segregation'],
        classes: [
            { name: 'Channel', responsibility: 'Uniform delivery interface for Email, Push, or Webhook transport.', methods: ['deliver(event)'] },
            { name: 'EventBroker', responsibility: 'Maintains topic subscriptions and dispatches events without knowing concrete channels.', methods: ['subscribe(topic, channel)', 'publish(topic, payload)'] },
            { name: 'RetryDecorator', responsibility: 'Wraps any Channel to add automatic bounded retries transparently.', methods: ['deliver(event)'] },
        ],
        cppSnippet: `class EventBroker {
    vector<function<void(string)>> listeners;
public:
    void subscribe(function<void(string)> fn) { listeners.push_back(move(fn)); }
    void publish(const string& ev) const { for (const auto& fn : listeners) fn(ev); }
};`,
        jsSnippet: `class EventBroker {
  #topics = new Map();
  subscribe(topic, fn) {
    if (!this.#topics.has(topic)) this.#topics.set(topic, []);
    this.#topics.get(topic).push(fn);
  }
  publish(topic, payload) {
    for (const fn of this.#topics.get(topic) ?? []) fn(payload);
  }
}`,
        debugChallenge: {
            buggyCode: `class EventBroker {
  publish(topic, payload) {
    for (const fn of this.#topics.get(topic)) fn(payload);
  }
}`,
            question: 'What runtime bug occurs when publishing to a topic that currently has zero subscribers?',
            answer: '`this.#topics.get(topic)` returns `undefined`, causing `TypeError: ... is not iterable`. Always fallback with `?? []`.',
        },
        outputPrediction: {
            code: `const broker = new EventBroker();
let hits = 0;
broker.subscribe("paid", () => hits++);
broker.subscribe("paid", () => hits += 2);
broker.publish("paid", { id: 9 });
console.log(hits);`,
            predictedOutput: '3',
            why: 'Both subscribed listeners execute on `"paid"`, adding 1 + 2 = 3.',
        },
    },
];
