const SUBJECT_NOTES = {
  "oops": {
    "z1-proc-vs-oop": {
      "title": "Procedural vs. OOP",
      "summary": "Procedural programming separates data (global arrays/structs) from functions, making large systems fragile. OOP bundles data (attributes) and operations (methods) into self-contained Class blueprints instantiated as Objects.",
      "bullets": [
        "Class occupies 0 runtime memory until instantiated as an Object.",
        "Eliminates parallel-array index drift (e.g. names[i], rollNos[i], gpas[i]).",
        "Models real-world entities cleanly with clear ownership of state."
      ],
      "code": "// Class Blueprint (State + Behavior)\nclass Student {\npublic:\n    std::string name;\n    int rollNo;\n    double gpa;\n\n    void study() const {\n        std::cout << name << \" is studying.\\n\";\n    }\n}; // <-- trailing semicolon is mandatory!",
      "gotchas": [
        "Forgetting the trailing semicolon `;` after a class definition causes confusing compiler errors in the next declaration."
      ]
    },
    "z1-classes-dot": {
      "title": "Classes, Objects & Dot (.)",
      "summary": "An object is an instance of a class. Members (data & methods) on a direct object or reference are accessed via the dot operator (`.`).",
      "bullets": [
        "By default, `class` members are `private`; `struct` members are `public`.",
        "An empty class has `sizeof(Empty) == 1` so two distinct instances always have unique memory addresses."
      ],
      "code": "Student s1;           // Stack-allocated object\ns1.name = \"Aarav\";    // Dot operator access\ns1.rollNo = 101;\ns1.gpa = 9.2;\ns1.study();",
      "gotchas": [
        "Uninitialized primitive members (`int`, `double`) inside a stack object hold garbage values unless initialized in-class or via constructor."
      ]
    },
    "z1-pass-obj": {
      "title": "Passing Objects to Functions",
      "summary": "In C++, passing an object by value invokes the Copy Constructor and duplicates the entire object. Pass by `const T&` for read-only efficiency or `T&` / `T*` when mutation is required.",
      "bullets": [
        "Prefer `const Student& s` for read-only functions — avoids expensive deep copies.",
        "Pass by value changes do NOT reflect in the caller."
      ],
      "code": "void printInfo(const Student& s) { // Zero copy, safe\n    std::cout << s.name << \"\\n\";\n}\nvoid updateGPA(Student& s, double g) { // Mutates original\n    s.gpa = g;\n}\nvoid copyOnly(Student s) { // Invokes Copy Constructor!\n    s.gpa = 0.0;           // Caller unaffected\n}",
      "gotchas": [
        "Passing large objects (like `std::vector` or custom classes) by value inside loops is a classic performance bottleneck."
      ]
    },
    "z1-lifecycle": {
      "title": "Object Lifecycle (ctor → ~dtor)",
      "summary": "Every C++ object has a deterministic lifecycle (RAII): Constructor initializes resources on creation, methods operate on state, and Destructor (`~ClassName()`) cleans up automatically when leaving scope or on `delete`.",
      "bullets": [
        "Destructors take NO parameters and CANNOT be overloaded.",
        "Stack objects are destroyed in LIFO (reverse creation) order."
      ],
      "code": "class FileHandle {\npublic:\n    FileHandle()  { /* acquire resource */ }\n    ~FileHandle() { /* release resource */ }\n};\n\nvoid work() {\n    FileHandle f1; // ctor\n    FileHandle f2; // ctor\n} // ~f2() runs first, then ~f1() automatically!",
      "gotchas": [
        "Heap objects created with `new` NEVER run their destructor unless you explicitly call `delete` (or use smart pointers)."
      ]
    },
    "z1-ctors": {
      "title": "Constructors (4 Types)",
      "summary": "Constructors share the class name and have no return type. C++ supports Default, Parameterized, Overloaded (multiple signatures), and Copy Constructors.",
      "bullets": [
        "If you define ANY custom constructor, the compiler stops generating the implicit default constructor.",
        "Copy constructor signature MUST take `const ClassName&` (by reference, else infinite recursion)."
      ],
      "code": "class Student {\npublic:\n    std::string name; int age;\n    Student() : name(\"NA\"), age(0) {}                    // Default\n    Student(std::string n, int a) : name(n), age(a) {}   // Param\n    Student(const Student& o) : name(o.name), age(o.age) {} // Copy\n};\nStudent s1(\"Maya\", 21);\nStudent s2 = s1;  // Calls Copy Constructor (NOT assignment!)",
      "gotchas": [
        "`Student s2 = s1;` calls the Copy Constructor; `s2 = s1;` (when `s2` already exists) calls the Copy Assignment Operator `operator=`."
      ]
    },
    "z1-this": {
      "title": "The `this` Pointer",
      "summary": "Every non-static member function receives an implicit hidden pointer `this` pointing to the invoking object. It resolves parameter name shadowing and enables fluent method chaining.",
      "bullets": [
        "Inside `const` member functions, `this` has type `const ClassName* const`.",
        "Static member functions do NOT have a `this` pointer."
      ],
      "code": "class Counter {\n    int count = 0;\npublic:\n    Counter& set(int count) {\n        this->count = count; // Resolves name shadowing\n        return *this;        // Enables chaining\n    }\n    Counter& inc() { ++count; return *this; }\n};\nCounter c;\nc.set(10).inc().inc(); // count == 12",
      "gotchas": [
        "Writing `name = name;` without `this->` assigns the parameter to itself, leaving the member variable uninitialized!"
      ]
    },
    "z2-ptr-arrow": {
      "title": "Object Pointers & Arrow Operator (->)",
      "summary": "When holding a pointer to an object (`Student* ptr`), the arrow operator `->` dereferences the pointer and accesses the member in one clean step.",
      "bullets": [
        "Dot `.` has higher precedence than `*`, so `(*ptr).name` needs parentheses — `ptr->name` is cleaner.",
        "Check `if (ptr != nullptr)` before dereferencing to avoid segmentation faults."
      ],
      "code": "Student s(\"Riya\", 20);\nStudent* ptr = &s;\nptr->age = 21;       // Equivalent to (*ptr).age = 21;\nptr->study();",
      "gotchas": [
        "Dereferencing a dangling or `nullptr` pointer causes Undefined Behavior (immediate crash / segfault)."
      ]
    },
    "z2-stack-heap": {
      "title": "Stack vs. Heap Allocation (new / delete)",
      "summary": "Stack allocation is fast and automatically reclaimed on scope exit. Heap allocation (`new`) persists until explicitly freed with `delete`, allowing dynamic runtime sizing.",
      "bullets": [
        "Memory Leak = losing the pointer to heap memory without calling `delete`.",
        "Always free owned heap buffers inside the class destructor `~Class()`."
      ],
      "code": "// Stack (auto-cleaned)\nStudent s1(\"Dev\", 22);\n\n// Heap (manual lifetime)\nStudent* s2 = new Student(\"Dev\", 22);\ns2->study();\ndelete s2;         // Calls ~Student() & frees memory\ns2 = nullptr;      // Prevent dangling pointer!",
      "gotchas": [
        "Using `delete arr` instead of `delete[] arr` for heap arrays is Undefined Behavior and leaks element destructors."
      ]
    },
    "z2-custom-vec": {
      "title": "User-Defined Data Structure: Custom Dynamic Vector (1 → 2 → 4 → 8)",
      "summary": "A custom dynamic array (`Vector`) wraps a heap pointer, `size`, and `capacity`. When `size == capacity`, it allocates a new array of size `2 * capacity`, copies elements, deletes the old array, and swaps the pointer.",
      "bullets": [
        "Doubling capacity guarantees Amortized O(1) insertion time.",
        "Destructor MUST call `delete[] arr` to prevent memory leaks."
      ],
      "code": "class Vector {\n    int size = 0, capacity = 1;\n    int* arr = new int[1];\npublic:\n    void add(int val) {\n        if (size == capacity) {\n            capacity *= 2;\n            int* arr2 = new int[capacity];\n            for (int i = 0; i < size; i++) arr2[i] = arr[i];\n            delete[] arr;\n            arr = arr2;\n        }\n        arr[size++] = val;\n    }\n    int get(int idx) const { return (idx >= 0 && idx < size) ? arr[idx] : -1; }\n    void remove() { if (size > 0) size--; }\n    ~Vector() { delete[] arr; }\n};",
      "gotchas": [
        "Forgetting `delete[] arr;` before `arr = arr2;` leaks the old array on every resize!"
      ]
    },
    "z3-data-hiding": {
      "title": "Encapsulation & Data Hiding",
      "summary": "Encapsulation wraps state and behavior together while hiding internal representation details. External code interacts only through controlled public methods.",
      "bullets": [
        "Allows changing internal data structures later without breaking callers.",
        "Prevents invalid states (e.g., negative bank balance)."
      ],
      "code": "class BankAccount {\nprivate:\n    double balance = 0.0; // Hidden internal state\npublic:\n    void deposit(double amt) {\n        if (amt > 0) balance += amt;\n    }\n    double getBalance() const { return balance; }\n};",
      "gotchas": [
        "Exposing raw references/pointers to private members breaks encapsulation completely."
      ]
    },
    "z3-access-mod": {
      "title": "Access Modifiers (public / private / protected)",
      "summary": "C++ enforces encapsulation at compile time using three access specifiers: `public`, `private`, and `protected`.",
      "bullets": [
        "Default access in `class` is `private`.",
        "`protected` is accessible inside derived classes, but NOT from outside code."
      ],
      "code": "class Account {\nprivate:   std::string passwordHash; // Only Account\nprotected: double balance;           // Account + Subclasses\npublic:    std::string ownerName;    // Everyone\n};",
      "gotchas": [
        "Access control in C++ is per-CLASS, not per-OBJECT: one `Student` instance can access private members of another `Student` instance inside `Student` methods."
      ]
    },
    "z3-perfect-encap": {
      "title": "Perfect Encapsulation (Getters/Setters)",
      "summary": "Perfect encapsulation keeps 100% of data members private and provides getters/setters only where needed, injecting validation, logging, or authorization checks.",
      "bullets": [
        "Read-only properties: provide a getter, omit the setter.",
        "Mark getters `const` so they work on `const` objects."
      ],
      "code": "class User {\n    int age = 0;\npublic:\n    int getAge() const { return age; }\n    void setAge(int a) {\n        if (a < 0 || a > 130) throw std::invalid_argument(\"Invalid\");\n        age = a;\n    }\n};",
      "gotchas": [
        "Blindly generating public getters/setters for every field turns a class into a glorified struct—only expose what callers truly need."
      ]
    },
    "z3-friend": {
      "title": "`friend` Classes & Functions",
      "summary": "The `friend` keyword allows an external function or another class to access `private` and `protected` members. Useful for operator overloading (e.g., `operator<<`), but should be used sparingly.",
      "bullets": [
        "Friendship is granted, not taken — declared inside the class owning the private data.",
        "If A is friend of B, B is NOT automatically friend of A."
      ],
      "code": "class Box {\n    int secret = 42;\n    friend void inspect(const Box& b);\n    friend class BoxAuditor;\n};\nvoid inspect(const Box& b) {\n    std::cout << b.secret << \"\\n\"; // Allowed!\n}",
      "gotchas": [
        "Overusing `friend` breaks encapsulation and creates tight coupling between classes."
      ]
    },
    "z3-private-ctor": {
      "title": "Private Constructors (Singleton/Factory)",
      "summary": "Making a constructor `private` blocks arbitrary external instantiation, forcing callers to obtain instances through a controlled `static` factory method or Singleton.",
      "bullets": [
        "Meyers Singleton (`static T instance;`) is thread-safe since C++11.",
        "Delete copy ctor & assignment (`= delete`) to prevent cloning a Singleton."
      ],
      "code": "class Logger {\n    Logger() = default; // Private!\npublic:\n    Logger(const Logger&) = delete;\n    static Logger& getInstance() {\n        static Logger instance; // Thread-safe C++11\n        return instance;\n    }\n};",
      "gotchas": [
        "A class with a private constructor cannot be inherited unless the constructor is `protected` or the subclass is a `friend`."
      ]
    },
    "z4-isa-dry": {
      "title": "IS-A, Generalization & DRY",
      "summary": "Inheritance models an IS-A hierarchy where a derived class inherits attributes and behaviors from a base class, promoting DRY (Don't Repeat Yourself) and extensibility.",
      "bullets": [
        "Use Inheritance for IS-A; use Composition for HAS-A (e.g., Car HAS-A Engine).",
        "Prefer Composition over Inheritance when behavior needs to vary independently."
      ],
      "code": "class Vehicle {\nprotected: int speed = 0;\npublic:    void accelerate(int d) { speed += d; }\n};\nclass Car : public Vehicle {\npublic:    void honk() { std::cout << \"Beep!\\n\"; }\n};",
      "gotchas": [
        "Abusing inheritance purely for code reuse (when IS-A does not hold) leads to fragile hierarchies and LSP violations."
      ]
    },
    "z4-ctor-order": {
      "title": "Ctor & Dtor Execution Order",
      "summary": "When creating a derived object, the Base sub-object is always constructed first so Derived can safely rely on it. Destruction happens in exact reverse order.",
      "bullets": [
        "Chain parameterized base constructors in the derived initializer list: `Derived(int x) : Base(x) {}`.",
        "Virtual base classes (diamond) are constructed before non-virtual bases."
      ],
      "code": "class Base {\npublic:\n    Base()  { std::cout << \"1. Base ctor\\n\"; }\n    ~Base() { std::cout << \"4. Base dtor\\n\"; }\n};\nclass Derived : public Base {\npublic:\n    Derived()  { std::cout << \"2. Derived ctor\\n\"; }\n    ~Derived() { std::cout << \"3. Derived dtor\\n\"; }\n};",
      "gotchas": [
        "Calling a virtual function inside a Base constructor invokes Base's version, NOT Derived's, because Derived isn't constructed yet!"
      ]
    },
    "z4-final": {
      "title": "The `final` Keyword (C++11)",
      "summary": "C++11's `final` specifier prevents a class from being subclassed or prevents a specific virtual method from being overridden further down the hierarchy.",
      "bullets": [
        "Improves safety for security-critical or value-type classes.",
        "Allows compilers to devirtualize calls for better performance."
      ],
      "code": "class Base {\npublic:\n    virtual void run() {}\n};\nclass Sealed final : public Base {\npublic:\n    void run() override final {}\n};\n// class Sub : public Sealed {}; // Compile Error!",
      "gotchas": [
        "`final` on a method can only be applied to `virtual` member functions."
      ]
    },
    "z4-matrix": {
      "title": "Inheritance Mode Matrix (Base × Mode → Derived)",
      "summary": "The effective access level of an inherited member in the Derived class is the stricter of its Base access specifier and the Inheritance mode.",
      "bullets": [
        "`public` inheritance is used 95%+ of the time (models true IS-A).",
        "Base `private` members ARE inherited in memory layout, just not directly accessible by name."
      ],
      "code": "// Base Access   | public inh | protected inh | private inh\n// --------------|------------|---------------|------------\n// public        | public     | protected     | private\n// protected     | protected  | protected     | private\n// private       | N/A        | N/A           | N/A",
      "gotchas": [
        "Omitting the mode in `class D : B {}` defaults to `private` inheritance! Always write `public` explicitly."
      ]
    },
    "z4-types": {
      "title": "5 Types of Inheritance & Diamond Problem",
      "summary": "C++ supports Single, Multilevel, Hierarchical, Multiple, and Hybrid inheritance. Hybrid diamond hierarchies duplicate the shared grandparent unless `virtual` inheritance is used.",
      "bullets": [
        "Diamond Problem: `D` inherits two copies of `A` via `B` and `C` → ambiguous `d.x`.",
        "Fix: `class B : virtual public A` and `class C : virtual public A`."
      ],
      "code": "class A { public: int x = 10; };\nclass B : virtual public A {};\nclass C : virtual public A {};\nclass D : public B, public C {}; // Only ONE copy of A!\nD obj;\nstd::cout << obj.x; // Unambiguous!",
      "gotchas": [
        "Without `virtual` inheritance, `D` contains two separate `A` sub-objects, wasting memory and causing ambiguity errors."
      ]
    },
    "z5-compile-poly": {
      "title": "Compile-Time (Static) Polymorphism",
      "summary": "Resolved at compile time (Early Binding). The compiler selects the exact function or operator overload based on argument types and count.",
      "bullets": [
        "Return type alone CANNOT distinguish overloaded functions.",
        "Operators like `::`, `.`, `.*`, `?:`, `sizeof` CANNOT be overloaded."
      ],
      "code": "class Complex {\n    double r, i;\npublic:\n    Complex(double r, double i) : r(r), i(i) {}\n    Complex operator+(const Complex& o) const {\n        return Complex(r + o.r, i + o.i);\n    }\n    bool operator==(const Complex& o) const {\n        return r == o.r && i == o.i;\n    }\n};",
      "gotchas": [
        "Default arguments can create ambiguous overload calls (e.g., `f(int)` vs `f(int, int=0)`)."
      ]
    },
    "z5-runtime-poly": {
      "title": "Run-Time (Dynamic) Polymorphism",
      "summary": "Resolved at runtime via `virtual` functions. Calling a virtual method through a Base pointer or reference dispatches to the actual Derived object's implementation.",
      "bullets": [
        "Without `virtual`, `Base* b = new Derived(); b->speak();` calls `Base::speak()` (Early Binding).",
        "Use `dynamic_cast<Derived*>(basePtr)` for safe runtime downcasting."
      ],
      "code": "class Animal {\npublic:\n    virtual void speak() const { std::cout << \"...\\n\"; }\n    virtual ~Animal() = default;\n};\nclass Dog : public Animal {\npublic:\n    void speak() const override { std::cout << \"Woof!\\n\"; }\n};\nAnimal* a = new Dog();\na->speak(); // Prints \"Woof!\" (Late Binding)",
      "gotchas": [
        "Object Slicing: `Animal a = Dog();` copies only the `Animal` part and strips `Dog` behavior — polymorphism requires pointers or references!"
      ]
    },
    "z5-vtable": {
      "title": "How `virtual` Works: `vtable` & `vptr` Internals",
      "summary": "For every class with virtual functions, the compiler builds a static array of function pointers (`vtable`). Every object gets a hidden `vptr` initialized by its constructor to point to its class's `vtable`.",
      "bullets": [
        "Adds 1 pointer size (8 bytes on 64-bit) to every object of that class.",
        "Runtime dispatch cost is just 2 pointer indirections (very fast)."
      ],
      "code": "// Conceptual runtime dispatch for: basePtr->speak();\n// 1. Read hidden vptr from object:  vtbl = basePtr->__vptr;\n// 2. Fetch function slot 0:         fn   = vtbl[0];\n// 3. Call function with this:       fn(basePtr);",
      "gotchas": [
        "`sizeof(ClassWithVirtual)` increases by 8 bytes (on 64-bit) due to the hidden `vptr`."
      ]
    },
    "z5-virt-ctor-dtor": {
      "title": "Interview Classic: Virtual Ctor vs. Virtual Dtor",
      "summary": "A constructor cannot be virtual because `vptr` is only initialized *inside* the constructor, and the compiler must know the exact concrete type to allocate memory. Conversely, a polymorphic base destructor MUST be virtual so `delete basePtr` invokes `~Derived()` first.",
      "bullets": [
        "If `~Base()` is NOT virtual, `delete basePtr` only runs `~Base()` → Undefined Behavior & memory leak!",
        "Rule of thumb: Any class with at least one `virtual` function should have `virtual ~Class() = default;`."
      ],
      "code": "class Base {\npublic:\n    virtual ~Base() { std::cout << \"~Base\\n\"; } // MUST be virtual!\n};\nclass Derived : public Base {\n    int* buf = new int[100];\npublic:\n    ~Derived() override {\n        delete[] buf; // Runs ONLY if ~Base() is virtual!\n        std::cout << \"~Derived\\n\";\n    }\n};\nBase* b = new Derived();\ndelete b; // Prints ~Derived then ~Base (No leak!)",
      "gotchas": [
        "Forgetting `virtual` on a base class destructor is one of the most frequent C++ interview bugs."
      ]
    },
    "z6-interface-impl": {
      "title": "Interface vs. Implementation (Header & Class)",
      "summary": "Abstraction hides complex implementation details behind a minimal interface. You use `std::sort()` without needing to know its IntroSort internals; similarly, classes expose contracts while hiding mechanics.",
      "bullets": [
        "Encapsulation = hiding data; Abstraction = hiding implementation complexity.",
        "Separating `.h` (interface) from `.cpp` (implementation) speeds up compilation and decouples modules."
      ],
      "code": "// Header (bird.h) — Pure Interface\nclass Bird {\npublic:\n    virtual void eat() = 0;\n    virtual void fly() = 0;\n    virtual ~Bird() = default;\n};",
      "gotchas": [
        "Leaky abstractions expose internal implementation details in the public signature (e.g., returning a raw internal `MySQLResult*`)."
      ]
    },
    "z6-pure-virtual": {
      "title": "Abstract Classes & Pure Virtual (`= 0`)",
      "summary": "Adding `= 0` to a virtual function makes it Pure Virtual, turning the class into an Abstract Class. Any concrete subclass MUST override all pure virtual methods or it remains abstract too.",
      "bullets": [
        "You CANNOT do `Bird b;`, but you CAN hold `Bird* b = new Sparrow();`.",
        "C++ has no `interface` keyword — an abstract class with only pure virtual methods serves as an interface."
      ],
      "code": "class Sparrow : public Bird {\npublic:\n    void eat() override { std::cout << \"Sparrow eats seeds\\n\"; }\n    void fly() override { std::cout << \"Sparrow flies fast\\n\"; }\n};\n// Bird b;              // Compile Error: abstract class!\nBird* b = new Sparrow(); // Valid!",
      "gotchas": [
        "If a subclass forgets to override even ONE pure virtual method, trying to instantiate it produces a compiler error."
      ]
    },
    "z6-contract-swap": {
      "title": "Interface Contract Pattern — 1-Line Implementation Swap",
      "summary": "By programming to an abstract interface (`Bird*`), client functions remain completely decoupled from concrete implementations. Swapping behaviors requires changing only the single instantiation line.",
      "bullets": [
        "Foundation of Dependency Inversion (DIP) and Open/Closed Principle (OCP).",
        "Makes unit testing trivial by injecting mock implementations."
      ],
      "code": "void birdDoesSomething(Bird* bird) {\n    bird->eat();\n    bird->fly();\n}\nint main() {\n    Bird* b = new Eagle(); // 1-line swap: Sparrow / Eagle / Pigeon!\n    birdDoesSomething(b);\n    delete b;\n}",
      "gotchas": [
        "Always include a `virtual ~Interface() = default;` in every interface class."
      ]
    },
    "z7-mem-layout": {
      "title": "C++ Process Memory Layout (Low → High Addr)",
      "summary": "Every running C++ process is divided into distinct virtual memory segments from low to high address: Code/Text, Initialized Data, Uninitialized Data (BSS), Heap (grows up), and Stack (grows down).",
      "bullets": [
        "Static & global variables live in Data/BSS for the entire program lifetime.",
        "Stack overflow happens when deep recursion exhausts the Stack segment."
      ],
      "code": "int gInit = 42;       // Initialized Data segment\nint gUninit;          // BSS segment (zero-initialized)\nvoid fn() {\n    int local = 5;    // Stack frame\n    int* p = new int; // Pointer on Stack, int on Heap!\n    delete p;\n}",
      "gotchas": [
        "Returning a pointer/reference to a local Stack variable causes Undefined Behavior because the frame is popped on return."
      ]
    },
    "z7-shallow-deep": {
      "title": "Shallow Copy vs. Deep Copy (Pointer Aliasing)",
      "summary": "The compiler-generated copy constructor performs a member-wise Shallow Copy. If a class owns a heap pointer, both objects alias the same memory—mutating one corrupts the other, and destroying both causes a fatal Double-Free crash!",
      "bullets": [
        "Rule of Three: If you need a custom Destructor, you almost certainly need a custom Copy Constructor and Copy Assignment Operator.",
        "Deep Copy allocates `new T` and copies the pointed-to value."
      ],
      "code": "// BEFORE (Shallow Copy — DANGER: Double-Free!)\n// Default ctor does: this->ptr = other.ptr;\n\n// AFTER (Deep Copy — Safe!)\nclass Box {\n    int* data;\npublic:\n    Box(int v) : data(new int(v)) {}\n    Box(const Box& o) : data(new int(*o.data)) {} // Deep Copy!\n    ~Box() { delete data; }\n};",
      "gotchas": [
        "Shallow copy bugs often don't crash until the end of the scope when the second destructor tries to `delete` already-freed memory!"
      ]
    },
    "z7-const-deep": {
      "title": "`const` Deep Dive, 3 Pointer Rules & `mutable`",
      "summary": "Read pointer declarations right-to-left around `*`: `const` left of `*` locks the data; `const` right of `*` locks the pointer itself. `const` objects can only call `const` member functions.",
      "bullets": [
        "Rule 1: `const int* p` → cannot change `*p`, CAN reassign `p`.",
        "Rule 2: `int* const p` → CAN change `*p`, cannot reassign `p`.",
        "Rule 3: `const int* const p` → neither `*p` nor `p` can change.",
        "`mutable` allows a specific field (e.g., debug/cache counter) to change inside a `const` method."
      ],
      "code": "const int* p1 = &a;       // Const DATA, mutable ptr\nint* const p2 = &a;       // Mutable data, const PTR\nconst int* const p3 = &a; // BOTH const\n\nclass Cache {\n    mutable int hits = 0;\npublic:\n    int read() const { ++hits; return 99; } // Allowed!\n};",
      "gotchas": [
        "A `const` object CANNOT call a non-`const` member function—always mark read-only methods `const`."
      ]
    },
    "z7-scope-res": {
      "title": "Local vs. Global Scope & `::` Operator",
      "summary": "When a local variable shares the name of a global variable, the local shadows the global. The Scope Resolution Operator `::` explicitly accesses the global namespace or class scope.",
      "bullets": [
        "`::x` always resolves to the global variable `x`.",
        "Also used to define `static` class members and out-of-line member functions."
      ],
      "code": "int x = 100; // Global\nint main() {\n    int x = 20;                // Local shadows global\n    std::cout << x << \"\\n\";   // 20\n    std::cout << ::x << \"\\n\"; // 100 (Global!)\n}",
      "gotchas": [
        "Avoid excessive global mutable variables—they create hidden dependencies across files."
      ]
    },
    "z7-init-default": {
      "title": "Initialization Lists & Default Arguments",
      "summary": "Member initializer lists construct members directly instead of default-constructing and then reassigning. They are mandatory for `const` members and reference members.",
      "bullets": [
        "Members are initialized in their DECLARATION order in the class, not the order written in the init list!",
        "Default arguments go from right to left: `void f(int a, int b = 5, int c = 10)`."
      ],
      "code": "class Config {\n    const int maxConn; // Cannot be assigned inside ctor body!\npublic:\n    Config(int m = 100) : maxConn(m) {} // Init list!\n};",
      "gotchas": [
        "Writing `void f(int a = 1, int b)` is a compile error—all parameters to the right of a default arg must also have defaults."
      ]
    },
    "z7-static": {
      "title": "The `static` Keyword in Classes",
      "summary": "A `static` data member belongs to the class itself rather than any single instance. A `static` member function can be called via `ClassName::fn()` without creating an object, and can only access other `static` members.",
      "bullets": [
        "Since C++17, `inline static int count = 0;` can be initialized directly inside the class.",
        "Ideal for instance counters, shared configs, and factory methods."
      ],
      "code": "class Widget {\npublic:\n    inline static int count = 0; // Shared by all Widgets\n    Widget() { ++count; }\n    static int getCount() { return count; } // No 'this'!\n};\nint n = Widget::getCount();",
      "gotchas": [
        "Trying to access a non-static member inside a `static` function fails because there is no `this` pointer."
      ]
    },
    "z7-macros-inline": {
      "title": "Macros (`#define`) vs. `inline` Functions",
      "summary": "`#define` macros are expanded blindly by the preprocessor before compilation (no type checking, side-effect bugs). `inline` functions are type-safe requests to the compiler to expand small functions at the call site.",
      "bullets": [
        "Prefer `constexpr` / `inline` functions over `#define` macros in modern C++.",
        "`inline` is a hint—compilers may ignore it for large or recursive functions."
      ],
      "code": "// Macro danger: SQ(x++) expands to ((x++)*(x++))!\n#define SQ(x) ((x) * (x))\n\n// Safe, type-checked inline function:\ninline int square(int x) { return x * x; }",
      "gotchas": [
        "Always wrap macro parameters in parentheses if you must use them, or better yet, use `inline`/`constexpr`."
      ]
    },
    "z8-why-solid": {
      "title": "Why SOLID? (Tangled Wires → Clean Modules)",
      "summary": "Without design principles, classes accumulate unrelated responsibilities and hard-coded dependencies (\"tangled wires\"). SOLID principles keep modules cohesive, loosely coupled, and easy to extend safely.",
      "bullets": [
        "High Cohesion (things that change together stay together) + Low Coupling.",
        "Design principles are guidelines to manage change—avoid over-engineering tiny scripts."
      ],
      "code": "// S - Single Responsibility Principle\n// O - Open / Closed Principle\n// L - Liskov Substitution Principle\n// I - Interface Segregation Principle\n// D - Dependency Inversion Principle",
      "gotchas": [
        "Applying SOLID blindly to a 50-line script can add unnecessary indirection; apply where change and scale happen."
      ]
    },
    "z8-isp": {
      "title": "I — Interface Segregation Principle (ISP)",
      "summary": "Clients should not be forced to implement methods they do not use. Split large monolithic interfaces into smaller, role-specific interfaces.",
      "bullets": [
        "If `Square` implements `Shape::volume()` by throwing an error, the interface is too fat!",
        "Split into `IShape2D { area() }` and `IShape3D : IShape2D { volume() }`."
      ],
      "code": "struct IShape2D { virtual double area() = 0; };\nstruct IShape3D : IShape2D { virtual double volume() = 0; };\n\nclass Square : public IShape2D { /* area() only! */ };\nclass Cube   : public IShape3D { /* area() + volume() */ };",
      "gotchas": [
        "Fat interfaces cause cascading recompiles and dummy `throw NotImplemented` methods."
      ]
    },
    "z8-dip": {
      "title": "D — Dependency Inversion Principle (DIP)",
      "summary": "Both high-level business logic and low-level details (MySQL, Stripe, SMTP) should depend on shared abstract interfaces rather than concrete classes.",
      "bullets": [
        "Pass `IDatabase*` into `OrderService(IDatabase* db)` instead of `new MySQLDB()` inside.",
        "Unlocks effortless mocking in unit tests and zero-downtime backend swaps."
      ],
      "code": "struct IDatabase { virtual void save() = 0; };\nclass OrderService {\n    IDatabase* db; // Depends on Abstraction, not MySQL!\npublic:\n    OrderService(IDatabase* d) : db(d) {}\n    void checkout() { db->save(); }\n};",
      "gotchas": [
        "Calling `new ConcreteClass()` directly inside high-level business logic hard-wires the dependency."
      ]
    },
    "z8-srp": {
      "title": "S — Single Responsibility Principle (SRP)",
      "summary": "A class should have only one reason to change. Mixing cart total calculation, invoice printing, and DB saving inside `ShoppingCart` means a DB schema change forces editing cart logic. Split into 3 focused classes linked via Composition.",
      "bullets": [
        "1 responsibility ≠ 1 method! `ShoppingCart` can have `addItem()`, `removeItem()`, `calcTotal()`.",
        "Composition (HAS-A) lets `CartInvoicePrinter` and `CartDBStorage` operate on `ShoppingCart`."
      ],
      "code": "// BEFORE (Violates SRP — 3 reasons to change!)\nclass ShoppingCart {\n    double calcTotal();\n    void printInvoice(); // UI concern\n    void saveToDB();     // Persistence concern\n};\n\n// AFTER (SRP via Composition!)\nclass ShoppingCart       { public: double calcTotal(); };\nclass CartInvoicePrinter { ShoppingCart* cart; public: void print(); };\nclass CartDBStorage      { ShoppingCart* cart; public: void save();  };",
      "gotchas": [
        "Over-splitting into 1-method classes creates \"class explosion\" — group methods that change for the SAME business reason."
      ]
    },
    "z8-ocp": {
      "title": "O — Open / Closed Principle (OCP)",
      "summary": "Software entities should be open for extension (adding new behaviors via new classes) but closed for modification (never editing tested existing code).",
      "bullets": [
        "Adding `RedisPersistence` should only add a new class, NEVER edit `CartDBStorage`.",
        "Achieved in C++ using Abstract Base Classes (`virtual void save() = 0;`) & Polymorphism."
      ],
      "code": "// BEFORE (Violates OCP — must edit class for every new DB!)\nclass CartDBStorage {\n    void saveToSQL();\n    void saveToMongo();\n    void saveToFile();\n};\n\n// AFTER (OCP — Extend via Persistence Interface!)\nstruct Persistence {\n    virtual void save(const ShoppingCart& c) = 0;\n    virtual ~Persistence() = default;\n};\nclass SQLPersistence   : public Persistence { void save(const ShoppingCart&) override; };\nclass MongoPersistence : public Persistence { void save(const ShoppingCart&) override; };\nclass FilePersistence  : public Persistence { void save(const ShoppingCart&) override; };",
      "gotchas": [
        "Chains of `if (type == \"SQL\") ... else if (type == \"Mongo\")` are a classic smell of an OCP violation."
      ]
    },
    "z8-lsp": {
      "title": "L — Liskov Substitution Principle (LSP)",
      "summary": "Objects of a superclass should be replaceable with objects of its subclasses without altering program correctness. Having `FixedTermAccount` inherit `withdraw()` and throw an exception breaks LSP—and adding `if (type == FixedTerm)` in the client breaks OCP too!",
      "bullets": [
        "Proper fix: Separate capabilities into `DepositOnlyAccount` and `WithdrawableAccount : DepositOnlyAccount`.",
        "Client code expecting withdrawals accepts `WithdrawableAccount*` — compile-time safety!"
      ],
      "code": "// BEFORE (Breaks LSP + forces client type-check breaking OCP!)\nclass Account { virtual void deposit(); virtual void withdraw(); };\nclass FixedTermAccount : public Account {\n    void withdraw() override { throw std::logic_error(\"Locked!\"); }\n};\n\n// AFTER (Clean LSP Hierarchy!)\nstruct DepositOnlyAccount {\n    virtual void deposit(double amt) = 0;\n    virtual ~DepositOnlyAccount() = default;\n};\nstruct WithdrawableAccount : public DepositOnlyAccount {\n    virtual void withdraw(double amt) = 0;\n};\nclass FixedTermAccount : public DepositOnlyAccount { /* deposit only */ };\nclass SavingsAccount   : public WithdrawableAccount { /* deposit + withdraw */ };",
      "gotchas": [
        "Throwing `UnsupportedOperationException` or leaving an empty no-op override in a subclass is the #1 sign of an LSP violation."
      ]
    }
  },
  "os": {
    "OS-01": {
      "title": "OS Foundations, Von Neumann & Mode Shifting",
      "summary": "OS = Government! Just like a Government has Ministries (Finance, Defense, Health), the OS Kernel has 5 Managers (Process, Memory, File, Device, Protection) bridging User Apps and raw Hardware.",
      "bullets": [
        "1. Stored Program Concept: Code & data must reside in Primary Memory (RAM) to execute.",
        "2. Uniprogramming (MS-DOS): 1 job in RAM -> CPU sits idle during slow I/O.",
        "3. Multiprogramming: Multiple jobs in RAM -> max CPU utilization (1 process on 1 CPU at a time).",
        "4. 3 HW Needs: DMA (fast I/O), MMU (address translation), Dual-Mode PSW bit (0=Kernel, 1=User).",
        "5. User -> Kernel transition ALWAYS needs Software Interrupt (Trap); Kernel -> User needs NO interrupt!"
      ],
      "code": "// Dual-Mode Syscall Lifecycle (e.g. fork() / write())\n1. User Code calls fork()          // PSW Mode Bit = 1 (User)\n2. Compiler replaces with SVC      // Supervisor Call instruction\n3. Runtime: CPU triggers TRAP      // Software Interrupt -> ISR\n4. ISR flips PSW Bit: 1 -> 0       // Now in Privileged Kernel Mode\n5. Dispatch Table -> Kernel func   // Runs atomically on hardware\n6. Return flips PSW Bit: 0 -> 1    // Back to User Mode (No Trap!)",
      "gotchas": [
        "printf() and the C compiler run in USER MODE! Kernel mode is entered only when write() syscall fires.",
        "Primary goal of Desktop OS = Convenience; Hard RTOS = Reliability & Efficiency (strict deadlines)."
      ]
    },
    "OS-02": {
      "title": "Process Management, Memory Layout & 7-State Diagram",
      "summary": "Program = Body on Disk (.exe, passive). Process = Soul in RAM (active instance). Suspension = When a 100-seat classroom gets 150 students, MTS sends 50 extra students out to Disk temporarily!",
      "bullets": [
        "1. Static memory (Text/Data/BSS) allocated at LOAD TIME (not Compile Time!); Dynamic (malloc) at Runtime.",
        "2. PCB (Process Control Block) = Process Context (PID, State, PC, Registers, Open Files).",
        "3. LTS (Long-Term Scheduler) controls Degree of Multiprogramming (New -> Ready).",
        "4. STS (Short-Term) = CPU Scheduler (Ready -> Running); Dispatcher works ONLY with STS.",
        "5. MTS (Mid-Term) = Swapper (Suspend/Resume between RAM and Secondary Disk)."
      ],
      "code": "// Process Memory Layout (Low Addr -> High Addr)\n[ Text / Code ]   Read-only machine instructions\n[ Init Data   ]   int g = 10; (initialized globals/statics)\n[ Uninit BSS  ]   int u;      (zero-initialized globals)\n[ Heap  ↑↑↑   ]   malloc() / new — grows UPWARD at runtime\n[ Stack ↓↓↓   ]   Activation Records (locals + ret addr) — DOWN\n// Context Switch Cost: Process Switch (T2) >> Mode Switch (T1)",
      "gotchas": [
        "A Process NEVER physically moves into the CPU or I/O device — it ALWAYS stays in RAM!",
        "A Process can terminate ONLY from the Running state via exit()."
      ]
    },
    "OS-03": {
      "title": "CPU Scheduling: FCFS, SJF, SRTF, HRRN & LRTF",
      "summary": "FCFS = Grocery line where 1 person with 200 items blocks everyone (Convoy Effect). SJF/SRTF = Express checkout for shortest basket! HRRN = Rewards waiting jobs so nobody starves.",
      "bullets": [
        "1. Always start Gantt at t=0. Tie-breaker = Lower PID. Dispatch latency (Δ) is NOT waiting time!",
        "2. SRTF preempts ONLY on a STRICTLY SHORTER remaining burst time.",
        "3. LRTF preempts on EQUAL OR GREATER remaining burst time (opposite of SRTF!).",
        "4. If a process starts with IOBT, it MUST touch CPU first (syscall) & touch CPU last (exit).",
        "5. SJF/SRTF are theoretical benchmarks — unimplementable without burst prediction."
      ],
      "code": "// Essential CPU Scheduling Formulas\nTAT = CT - AT                    // Turnaround Time\nWT  = TAT - BT - IOBT - n*Δ      // Always verify from Gantt!\nRT  = First_CPU_Response - AT    // Response Time\nL   = max(CT) - min(AT)          // Schedule Length; Thru = n/L\nτ(n+1) = α*t(n) + (1-α)*τ(n)     // Exponential Burst Prediction\nHRRN   = (W + S) / S             // Highest Response Ratio Next",
      "gotchas": [
        "Never blindly use WT = TAT - BT when I/O burst or context switch Δ exists — read WT directly from Gantt!",
        "SRTF = strictly shorter (<); LRTF = equal or greater (>=)."
      ]
    },
    "OS-04": {
      "title": "CPU Scheduling: Priority, Round Robin & MLFQ",
      "summary": "Round Robin = Terrace Cricket 6-ball rule! Even if the big brother hits sixes, after 6 balls (Time Quantum Q) he must hand over the bat so every kid gets a fair turn.",
      "bullets": [
        "1. Round Robin (RR): Preemptive FCFS with Time Quantum Q -> best Response Time, zero starvation.",
        "2. Q -> 0: Context-switch overhead explodes (CPU efficiency η -> 0). Q > max(BT): degrades to FCFS.",
        "3. Priority Scheduling: Higher number = Higher priority by default (unless stated otherwise).",
        "4. Aging: Dynamically boosts priority of long-waiting processes to cure Priority Starvation.",
        "5. MLFQ: Multi-tier queues (Q=4 -> Q=14 -> Q=24) penalize long CPU-bound jobs, favor interactive I/O."
      ],
      "code": "// Round Robin Guarantee Formula\n// n processes, context switch overhead = s, max wait = T:\nQ = (T - n * s) / (n - 1)\n\n// Ready Queue Tie-Break Order in RR:\n1. Newly arrived processes enter Ready Queue tail FIRST\n2. Preempted running process re-joins tail AFTER them!",
      "gotchas": [
        "In RR, if P2 arrives at t=4 and P1 is preempted at t=4, P2 enters the Ready Queue BEFORE P1!",
        "Always check whether the exam defines Priority 1 as highest or lowest."
      ]
    },
    "OS-05": {
      "title": "Process Synchronization: Critical Section, SW & HW",
      "summary": "Malaria needs stagnant water + mosquitoes. Sync bugs need Critical Section + Race Condition + Premature Preemption! A Lock is like a Room/Toilet door lock — 1 person inside at a time.",
      "bullets": [
        "1. 3 CS Requirements: Mutual Exclusion (ME), Progress (no deadlock), Bounded Waiting (no starvation).",
        "2. Lock Variable fails ME (2-step check & set can be preempted). Strict Alternation fails Progress.",
        "3. Peterson's Algorithm (2 processes): Satisfies ME + Progress + Bounded Waiting!",
        "4. Hardware Atomic TSL / Swap: Guarantees ME & Progress, but busy-waiting wastes CPU cycles.",
        "5. Priority Inversion (NASA Mars Pathfinder): Low-prio holds lock -> Fix via Priority Inheritance!"
      ],
      "code": "// Peterson's Algorithm (Process i, other = j)\nflag[i] = true; turn = i;\nwhile (flag[j] && turn == i);  // Busy wait if j wants & my turn\n/* --- CRITICAL SECTION --- */\nflag[i] = false;               // Exit Section\n\n// Atomic Hardware TSL (Test-and-Set-Lock)\nwhile (TSL(&lock) == 1);  /* CS */  lock = 0;",
      "gotchas": [
        "GOLDEN RULE: Whenever an Entry Section has 2 statements, PREEMPT in between them to test for ME violation or Deadlock!",
        "Spinlocks (busy-waiting) waste CPU cycles on single-core CPUs."
      ]
    },
    "OS-06": {
      "title": "Semaphores, Classical IPC & Concurrency",
      "summary": "Concurrency = 1 coffee machine with 2 queues interleaving turns. Parallelism = 2 coffee machines serving simultaneously! Semaphores put waiting processes to SLEEP (no busy-wait).",
      "bullets": [
        "1. Counting Semaphore S < 0 means |S| processes are currently blocked in the wait queue.",
        "2. Binary Semaphore S ∈ {0, 1} (never negative). V()/up() ALWAYS succeeds without blocking.",
        "3. Producer-Consumer: empty=N, full=0, mutex=1. Always down(empty/full) BEFORE down(mutex)!",
        "4. Reader-Writer: First (Leader) Reader locks DB; Last Reader unlocks DB (multiple readers allowed).",
        "5. Dining Philosophers Deadlock Fix: N-1 pick Left->Right; 1 philosopher picks Right->Left."
      ],
      "code": "// Producer-Consumer (Correct Order — No Deadlock!)\nProducer: down(empty); down(mutex); put(); up(mutex); up(full);\nConsumer: down(full);  down(mutex); get(); up(mutex); up(empty);\n\n// Bernstein's Conditions for Parallelism (Si || Sj):\n1. W(Si) ∩ R(Sj) = ∅   (No True / RAW dependency)\n2. R(Si) ∩ W(Sj) = ∅   (No Anti / WAR dependency)\n3. W(Si) ∩ W(Sj) = ∅   (No Output / WAW dependency)",
      "gotchas": [
        "Swapping down(mutex) before down(empty) in Producer-Consumer causes immediate DEADLOCK!",
        "parbegin/parend cannot express every precedence graph — general DAGs require Semaphores."
      ]
    },
    "OS-07": {
      "title": "Deadlock: RAG, Prevention, Banker's & Recovery",
      "summary": "Rachel holds Oil and wants Pan; Ross holds Pan and wants Oil — both stubborn = Deadlock! Ostrich Algorithm (Windows/Linux/UNIX) = Bury head in sand & ignore rare deadlocks.",
      "bullets": [
        "1. 4 Necessary Conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.",
        "2. RAG Cycle: Single-Instance -> Necessary & Sufficient for Deadlock; Multi-Instance -> Necessary ONLY.",
        "3. Strategies: Prevention (Proactive), Avoidance/Banker's (Reactive-before), Detection (Reactive-after), Ostrich (Inactive).",
        "4. Banker's: Need = Max - Alloc. Safe sequence exists -> Safe State!",
        "5. Pigeonhole: Max resources for deadlock = Σ(max_i - 1); Min for freedom = Σ(max_i - 1) + 1."
      ],
      "code": "// Banker's Resource-Request Algorithm (Process Pi asks Req)\n1. If Req <= Need[i]   else Error (exceeded max claim)\n2. If Req <= Available else Wait  (not enough free)\n3. Pretend Allocate:\n   Avail -= Req;  Alloc[i] += Req;  Need[i] -= Req;\n4. Run Safety Check: if Safe Sequence exists -> GRANT!\n   else Rollback state & block Pi.",
      "gotchas": [
        "Unsafe State != Deadlock! Unsafe just means a deadlock MIGHT occur if processes request max claims.",
        "In Multi-Instance RAG, a cycle does NOT guarantee deadlock — check if any process can finish & release."
      ]
    },
    "OS-08": {
      "title": "Memory Management: Partitioning, Paging, TLB & Segmentation",
      "summary": "College Exam Dummy Roll No (Logical Addr) maps to Real Roll No (Physical Addr) via a secret mapping table (Page Table)! Bench No = Page No, 3rd Student on Bench = Offset.",
      "bullets": [
        "1. Fixed Partition -> Internal Frag (Best Fit). Variable Partition -> External Frag (Worst Fit).",
        "2. Paging eliminates External Frag (only Internal Frag in last page). Segmentation has External Frag.",
        "3. TLB = Fast parallel associative cache inside MMU. Hit = C + M; Miss = C + 2M.",
        "4. Multi-Level Paging splits logical address (P1 | D1 | d) so outer page table fits in 1 frame.",
        "5. Linking: .obj -> Linker -> .exe; Dynamic Linking uses Stub + DLLs to save RAM."
      ],
      "code": "// Memory Management & Paging Formulas\nPAS   = 2^PA  |  Pages (N) = LAS / PS  |  PTS = N * e\nOptimal Page Size:  P = sqrt(2 * s * e)\nEMAT (with TLB):    x*(C + M) + (1 - x)*(C + 2M)\nSegmentation Check: if (d < Limit[S]) PA = Base[S] + d;\n                    else TRAP (Segmentation Fault!)",
      "gotchas": [
        "Do NOT confuse Page Size (bytes) with Page Table Entry Size (e). Offset bits d stay identical in LA and PA!",
        "If TLB miss happens, you pay TLB lookup (C) + Page Table RAM access (M) + Data RAM access (M) = C + 2M."
      ]
    },
    "OS-09": {
      "title": "Virtual Memory, Page Replacement & Thrashing",
      "summary": "Demand Paging = Lazy loading! Only bring pages into RAM when CPU actually touches them. Thrashing = Spending 99% of time swapping pages to disk and 1% doing real work!",
      "bullets": [
        "1. Page Fault: Valid bit=0 -> Trap -> VMM -> Disk -> Swap Victim (check Dirty bit!) -> Restart instr.",
        "2. Belady's Anomaly: In FIFO, adding MORE frames can surprisingly INCREASE page faults!",
        "3. Optimal (future) & LRU (past) are Stack Algorithms -> immune to Belady's Anomaly.",
        "4. Enhanced Clock (R, M) eviction priority: (0,0) -> (0,1) -> (1,0) -> (1,1).",
        "5. Thrashing: Working Set demand D > Total Frames M -> MTS must suspend processes!"
      ],
      "code": "// Virtual Memory & Locality Formulas\nEAT      = (1 - p) * M  +  p * PFST\nPFST_eff = (1 - d) * T_clean  +  d * T_dirty  // d = dirty %\n\n// Locality of Reference (128x128 int matrix, 1 row = 1 page):\nRow-Major a[i][j]:   128 page faults   (High Spatial Locality!)\nCol-Major a[j][i]: 16384 page faults   (128^2 — Cache killer!)",
      "gotchas": [
        "Arrays beat Linked Lists & Linear Search beats Binary Search for spatial locality in small/paged blocks!",
        "In Enhanced Clock, (0,1) is preferred over (1,0) even though it's dirty, because it wasn't recently used."
      ]
    },
    "OS-10": {
      "title": "File Systems, Disk Scheduling, Threads & fork()",
      "summary": "Threads = Multiple chefs sharing one kitchen (Code/Data/Heap/Files) while each holds their own knife & recipe card (Private Stack & Registers).",
      "bullets": [
        "1. Booting Chain: Power -> POST -> BIOS -> Bootstrap Loader -> MBR -> OS Kernel.",
        "2. Disk Scheduling: FCFS, SSTF (starvation), SCAN (elevator to end), LOOK (stops at last req), C-SCAN/C-LOOK.",
        "3. Inverted Page Table: 1 global table of M frames -> saves massive RAM across 100s of processes.",
        "4. ULT (fast switch, 1 blocking syscall blocks ALL, no parallelism) vs KLT (true parallelism, slower).",
        "5. fork(): returns 0 to Child, >0 (Child PID) to Parent, <0 on error; n forks -> 2^n total processes."
      ],
      "code": "// Disk I/O Time & UNIX Inode Capacity\nDisk_IO = Seek_Time + (Rotation_Time / 2) + Transfer_Time\n\n// fork() Return Values & Process Count\npid_t p = fork(); // Virtual addr SAME, Physical addr DIFFERENT\nif (p == 0)  /* Child Process */\nif (p >  0)  /* Parent Process (p = Child PID) */\n// n sequential fork() calls -> 2^n total, (2^n - 1) children",
      "gotchas": [
        "SCAN goes all the way to the physical disk boundary (0 or max cylinder); LOOK reverses at the last request!",
        "In fork(), printf(\"Hi\") without \\n before fork() stays in stdout buffer and prints TWICE!"
      ]
    },
    "LX-01": {
      "title": "Linux Architecture, GNU/Kernel & VirtualBox Setup",
      "summary": "Linux is the Engine (Kernel by Linus Torvalds), GNU is the Body & Tools (Richard Stallman), and a Distro (Ubuntu / Debian / Kali / RHEL) is the complete ready-to-drive Car!",
      "bullets": [
        "1. Ubuntu LTS (Long-Term Support) = 5 years of security updates (best for stability & servers).",
        "2. Editions: Desktop (GUI), Server (CLI-only, lightweight), Core (IoT / Raspberry Pi).",
        "3. VirtualBox = Type-2 Hypervisor running Guest OS safely on top of your Host OS.",
        "4. VDI Storage: Dynamically Allocated grows on demand; Fixed Size reserves full disk immediately.",
        "5. Prompt Anatomy: josh@ubuntu20:~$  (user @ hostname : current_dir $ normal / # root)."
      ],
      "code": "# Terminal Prompt Breakdown\njosh@ubuntu20:~$\n │      │     │└── $ = normal user   (# = root superuser)\n │      │     └─── ~ = /home/josh    (home directory shortcut)\n │      └───────── Hostname of the machine\n └──────────────── Logged-in username\n# Tip: VirtualBox NAT mode shares Host IP for instant internet!",
      "gotchas": [
        "Never dual-boot or wipe your physical HDD without full backups — always practice inside VirtualBox first!",
        "~ (tilde) is a shortcut for /home/<your_username>, NOT the root / directory."
      ]
    },
    "LX-02": {
      "title": "Directories, Paths & Navigation Mastery",
      "summary": "Absolute Path (/home/josh/Documents) = Full GPS street address from Earth (/). Relative Path (Documents or ..) = \"Walk 2 doors down from where you are standing right now!\"",
      "bullets": [
        "1. man <cmd> is the #1 most important Linux command (press q to quit manual pages).",
        "2. pwd prints current working directory; cd alone jumps straight back to ~ (/home/user).",
        "3. Leading dot (.readme.md) hides a file or directory -> reveal with ls -a.",
        "4. Combine flags: ls -lah (long format + all hidden files + human-readable KB/MB/GB sizes).",
        "5. mkdir -p a/b/c creates nested parent dirs; rmdir -p removes empty nested dirs."
      ],
      "code": "# Core Navigation & Directory Commands\nman ls              # Open manual for ls (q to quit)\npwd                 # /home/josh\ncd /var/log         # Absolute path (starts with /)\ncd ..               # Move UP one parent directory\nls -lah             # List all, long format, human sizes\nmkdir -p app/src/ui # Create nested folders in 1 command\nrmdir empty_dir     # Remove EMPTY directory only",
      "gotchas": [
        "Shell builtins like cd do NOT have a man page — use help cd instead!",
        "rmdir fails if the directory contains even 1 hidden file — check with ls -a."
      ]
    },
    "LX-03": {
      "title": "File Manipulation & File Content Pipelines",
      "summary": "In Linux, EVERYTHING is a file — text docs, folders, even your hard drive & USB! And Linux never judges a book by its cover (.txt extension): it inspects the actual bytes via `file`.",
      "bullets": [
        "1. Linux is 100% CASE SENSITIVE: File.txt, file.txt, and FILE.TXT are 3 completely different files!",
        "2. file <name> reveals true file type (ASCII text, PNG, ELF binary) regardless of extension.",
        "3. mv serves TWO purposes: moving files between folders AND renaming files in-place.",
        "4. > redirects & OVERWRITES target file; cat f1 f2 > all.txt concatenates multiple files.",
        "5. more pages forward only (Space); less scrolls up & down freely (q to quit)."
      ],
      "code": "# File Creation, Copy, Move, Inspect & Delete\ntouch f1.txt f2.txt       # Create empty files / update timestamp\necho \"hello\" > f1.txt     # Write text (OVERWRITES f1.txt!)\ncat > notes.txt           # Type live text, Ctrl+D to save\nfile notes.txt            # Inspect actual file type\ncp -r src_dir/ dst_dir/   # Recursive copy directory\nmv old.txt new.txt        # Rename (or mv old.txt /tmp/)\nhead -5 log.txt; tail log # First 5 / last 10 lines; less log.txt\nrm -i file; rm -rf dir/   # Interactive delete vs Force delete!",
      "gotchas": [
        "rm -rf has NO Trash Can and NO Undo! Double-check your path before pressing Enter!",
        "Single > completely wipes existing file content (use >> to append safely)."
      ]
    },
    "LX-04": {
      "title": "Linux File System Hierarchy (FHS) Map",
      "summary": "Unlike Windows (C:\\, D:\\ drives), Linux has ONE single upside-down tree starting at / (Root). Every disk, USB, config, and running process is mounted neatly as a branch under /.",
      "bullets": [
        "1. /bin (essential user cmds: ls, cp, mv) vs /sbin (superuser/root admin cmds).",
        "2. /etc = System-wide .conf configuration files (Apache, MySQL, SSH, fstab).",
        "3. /var = Variable data that grows: /var/log (system logs), /var/www/html (web root).",
        "4. /boot = Linux Kernel & GRUB bootloader (DO NOT tamper!). /proc = live virtual kernel/process info.",
        "5. /home = user folders (/home/josh); /dev = hardware devices; /tmp = wiped on reboot."
      ],
      "code": "# Quick FHS Directory Reference\n/bin, /sbin   -> Essential user & root binaries\n/lib, /lib64  -> Shared C/system libraries (.so)\n/etc          -> Config files (/etc/ssh/sshd_config)\n/var          -> Logs (/var/log) & web files (/var/www)\n/dev          -> Hardware files (/dev/sda, USBs)\n/mnt, /media  -> Manual mounts & auto-mounted USBs\n/opt, /snap   -> Optional 3rd-party & Snap apps\n/swapfile     -> Overflow RAM space on disk",
      "gotchas": [
        "/root (the root user's personal home folder) is NOT / (the root of the entire filesystem)!",
        "Never randomly edit or delete files in /boot or /etc without backing them up first."
      ]
    },
    "LX-05": {
      "title": "System Monitoring, Disks & Networking",
      "summary": "Production Linux servers almost never have a GUI System Monitor! Mastering `htop`, `free`, `df -h`, `lsblk`, and `ip a` is your X-ray vision into any cloud server.",
      "bullets": [
        "1. uptime shows running duration, logged-in users, and 1 / 5 / 15-minute CPU load averages.",
        "2. free displays Total / Used / Free RAM and Swap; ps -A gives static PID snapshot for kill.",
        "3. top (built-in live monitor, q to quit) vs htop (colorized interactive monitor, F10/q).",
        "4. df -h shows human-readable disk usage & mount points; lsblk shows block device tree.",
        "5. Modern ip a replaces legacy ifconfig (which needs sudo apt install net-tools)."
      ],
      "code": "# SysAdmin Monitoring, Disk & Network Commands\nuptime               # Uptime + 1m, 5m, 15m load averages\nfree -h              # RAM & Swap usage (human readable)\nps -A | grep nginx   # Static PID lookup -> kill <PID>\ntop   /   htop       # Live CPU/RAM process monitor\ndf -h                # Disk free space & mount points (/)\nlsblk                # Block devices tree (ignore loop snaps)\nsudo fdisk -l        # Detailed disk partition tables\nip a                 # Network interfaces, IPv4 & IPv6",
      "gotchas": [
        "In lsblk, ignore virtual loop0/loop1 devices — those are just mounted Ubuntu Snap packages!",
        "ifconfig is deprecated on modern Ubuntu; use `ip a` (or install net-tools if legacy scripts need it)."
      ]
    },
    "LX-06": {
      "title": "sudo, APT Package Manager & nano / vim",
      "summary": "sudo = Temporary VIP backstage pass (asks password once, caches ~5 min, runs 1 command as Root). APT = Your App Store CLI. Nano = Notepad with shortcuts shown; Vim = Modal power editor!",
      "bullets": [
        "1. sudo elevates a single command to Root privileges (safer than staying logged in as root).",
        "2. APT 2-Step Update: FIRST `sudo apt update` (refresh index), THEN `sudo apt upgrade` (install).",
        "3. APT CRUD: `apt search <pkg>`, `sudo apt install <pkg>`, `sudo apt remove <pkg>`.",
        "4. Nano: Beginner-friendly; ^ means Ctrl (^O Save, ^X Exit, ^W Search, ^K Cut, ^U Paste).",
        "5. Vim: Modal editor — Normal (nav) --i--> Insert (type) --Esc--> Normal --:--> Command (:wq / :q!)."
      ],
      "code": "# APT Lifecycle & Editor Cheat Sheet\nsudo apt update && sudo apt upgrade -y\napt list --upgradable   |  sudo apt install vim htop\nsudo apt remove <pkg>   |  apt search <keyword>\n\n# Nano (^ = Ctrl): ^O WriteOut  ^X Exit  ^W Search  ^\\ Replace\n#                  ^K Cut line  ^U Paste ^_ GoLine  ^G Help\n# Vim Modes:  i (Insert) | Esc (Normal) | :w :q :wq :q! (Force)",
      "gotchas": [
        "sudo apt update does NOT install any updates — it ONLY refreshes the local repository cache!",
        "Ubuntu Software Center often installs a Snap package instead of APT, so `apt remove` won't find it."
      ]
    }
  },
  "sd": {
    "M01": {
      "title": "Scaling Fundamentals & Capacity Estimation",
      "summary": "Vertical vs Horizontal Scaling, Stateless Services, SPOF Elimination & Back-of-the-Envelope Math",
      "concepts": [
        {
          "title": "Vertical vs. Horizontal Scaling",
          "summary": "Vertical scaling is buying a bigger truck; horizontal scaling is buying a fleet of trucks. Most production architectures scale stateless app tiers horizontally while carefully partitioning stateful storage tiers.",
          "code": "// Rule of Thumb\nTraffic < 10k QPS  -> Vertical + Read Replicas often enough\nTraffic > 50k QPS  -> Horizontal stateless fleet + Sharding",
          "tradeoffs": "Horizontal scaling removes SPOF and unlocks auto-scaling, but introduces network hops, load balancing, and distributed state management.",
          "gotchas": [
            "Never claim \"just scale horizontally\" for a stateful SQL database without explaining sharding or read replicas."
          ]
        },
        {
          "title": "Stateless vs. Stateful Services",
          "summary": "If Server A stores a user's login session in local RAM, Server B cannot serve that user. Moving sessions to a shared Redis cluster makes every app server identical and disposable.",
          "code": "// Stateless Request Flow\nClient (JWT / SessionID) -> Load Balancer -> Any App Server\nApp Server -> Redis (GET session:<id>) -> Process -> Response",
          "tradeoffs": "Adds 1–2ms network hop to shared session store, but enables zero-downtime deployments and instant auto-scaling.",
          "gotchas": [
            "WebSocket gateways (chat/gaming) are inherently stateful because they hold open TCP sockets."
          ]
        },
        {
          "title": "Eliminating Single Points of Failure (SPOF)",
          "summary": "Walk the request path from DNS to Disk. If any single box (LB, App, Cache, Primary DB) has only 1 instance, it is a SPOF.",
          "code": "Availability Math (Parallel Redundancy):\n1 server at 99%    -> 99.0%   (3.65 days/yr downtime)\n2 servers at 99%   -> 99.99%  (52.6 mins/yr downtime)\nA_parallel = 1 - (1 - A1) * (1 - A2)",
          "tradeoffs": "Redundancy doubles infrastructure cost and requires automated health checks and failover orchestration.",
          "gotchas": [
            "Adding 2 Load Balancers without Floating IP / DNS failover still leaves a SPOF."
          ]
        },
        {
          "title": "Back-of-the-Envelope Estimation",
          "summary": "Estimation proves whether you need 1 server or 100 servers, and whether data fits in RAM (Redis) or requires sharded disk.",
          "code": "// Example: 10M DAU, 10 reads/user/day, 1 KB payload\nAvg QPS   = (10^7 * 10) / 10^5  = 1,000 QPS\nPeak QPS  = 3 * 1,000           = 3,000 QPS\nBandwidth = 3,000 * 1 KB        = 3 MB/s\n5-Yr Disk = 10^8 req/day * 1KB * 365 * 5 ≈ 180 TB",
          "tradeoffs": "Round aggressively (powers of 10) — interviewers test order-of-magnitude intuition, not exact arithmetic.",
          "gotchas": [
            "Always separate Read QPS from Write QPS; social apps are often 100:1 read-heavy."
          ]
        },
        {
          "title": "Latency Numbers Every Engineer Should Know",
          "summary": "RAM is ~1,000x faster than SSD, and SSD is ~100x faster than HDD. Cross-continent network round trips (~150ms) dominate everything — which is why CDNs and caching matter.",
          "code": "L1 cache ref .............. 0.5 ns\nMain memory (RAM) ref ..... 100 ns\nSSD random read ........... 150 µs   (0.15 ms)\nPacket within same DC ..... 500 µs   (0.5 ms)\nHDD seek .................. 10 ms\nCA -> Netherlands RTT ..... 150 ms",
          "tradeoffs": "Trading a few MB of RAM for caching avoids hundreds of milliseconds of disk/network I/O.",
          "gotchas": [
            "Making 20 sequential DB queries per HTTP request (N+1 problem) adds 20× network RTTs!"
          ]
        }
      ],
      "tableTitle": "⚖️ Vertical Scaling vs. Horizontal Scaling",
      "tableHeaders": [
        "Dimension",
        "Vertical Scaling (Scale Up)",
        "Horizontal Scaling (Scale Out)"
      ],
      "tableRows": [
        [
          "Mechanism",
          "Add more CPU, RAM, NVMe to 1 machine",
          "Add more commodity servers behind a Load Balancer"
        ],
        [
          "Hard Ceiling",
          "Hits hardware & cost ceiling quickly",
          "Theoretically near-infinite elasticity"
        ],
        [
          "Single Point of Failure",
          "Yes — 1 box crashes = full outage",
          "No — traffic routes around failed nodes"
        ],
        [
          "Data Consistency",
          "Simple (single local memory/disk)",
          "Harder — requires distributed state / shared DB"
        ],
        [
          "Best Use Case",
          "Early-stage DBs, monolithic MVPs",
          "Stateless web/API fleets, global scale"
        ]
      ]
    },
    "M02": {
      "title": "Load Balancing, Proxies & DNS",
      "summary": "Forward vs Reverse Proxy, L4 vs L7 Load Balancers, Algorithms, Health Checks & Anycast DNS",
      "concepts": [
        {
          "title": "Forward Proxy vs. Reverse Proxy",
          "summary": "A Forward Proxy sits in front of clients and acts on their behalf. A Reverse Proxy sits in front of your backend servers so clients only ever see one public endpoint.",
          "code": "Forward:  Client -> [Forward Proxy] -> Internet -> Origin\nReverse:  Client -> Internet -> [Reverse Proxy / NGINX] -> App 1..N",
          "tradeoffs": "Reverse proxies centralize SSL, compression, and DDoS protection, but must themselves be deployed in HA pairs.",
          "gotchas": [
            "Clients cannot tell how many backend servers exist behind a Reverse Proxy."
          ]
        },
        {
          "title": "L4 vs. L7 Load Balancing",
          "summary": "Many large systems stack both: an L4 balancer at the edge for massive TCP scale forwarding into L7 balancers (NGINX/Envoy) for smart microservice routing.",
          "code": "# NGINX L7 Path-Based Routing\nlocation /api/orders { proxy_pass http://order_pool; }\nlocation /api/users  { proxy_pass http://user_pool;  }",
          "tradeoffs": "L7 enables canary deploys and rate limiting at the edge at the cost of extra CPU for TLS & HTTP parsing.",
          "gotchas": [
            "With L7 TLS termination, backend servers receive client IP via the `X-Forwarded-For` header."
          ]
        },
        {
          "title": "Load Balancing Algorithms",
          "summary": "Round Robin works great for uniform fast APIs. When request durations vary wildly (e.g., video uploads vs pings), Least Connections prevents slow requests from piling up on one server.",
          "code": "Round Robin:       S1 -> S2 -> S3 -> S1\nWeighted RR:       S1(3x) -> S2(1x)  // Heterogeneous hardware\nLeast Connections: Pick server with min(active_conns)\nIP Hash:           hash(client_ip) % N  // Sticky routing",
          "tradeoffs": "IP Hash provides stickiness without cookies, but breaks when users sit behind a shared corporate NAT.",
          "gotchas": [
            "Weighted algorithms are essential when mixing older and newer instance types."
          ]
        },
        {
          "title": "Health Checks & Connection Draining",
          "summary": "Without health checks, a load balancer keeps sending users to a crashed server. During deployments, connection draining prevents dropped HTTP 502 errors.",
          "code": "GET /health -> 200 OK (Check DB & critical deps)\n3 consecutive failures -> Mark UNHEALTHY -> Remove from pool",
          "tradeoffs": "Too-aggressive health check intervals can cause false positives under brief GC pauses.",
          "gotchas": [
            "A `/health` endpoint that checks a slow downstream DB can cascade-fail your entire fleet if the DB hiccups."
          ]
        },
        {
          "title": "GSLB & Anycast DNS",
          "summary": "DNS is your first layer of load balancing. Anycast (used by Cloudflare & CDNs) lets BGP routers automatically send packets to the topologically closest data center.",
          "code": "User (Mumbai) -> GeoDNS -> 13.234.x.x (ap-south-1)\nUser (London) -> GeoDNS -> 18.130.x.x (eu-west-2)",
          "tradeoffs": "DNS TTL caching delays failover (e.g. 60s TTL); Anycast fails over in seconds via BGP route withdrawal.",
          "gotchas": [
            "ISPs sometimes ignore very low DNS TTLs (like 5 seconds)."
          ]
        }
      ],
      "tableTitle": "⚖️ Layer 4 (Transport) vs. Layer 7 (Application) Load Balancer",
      "tableHeaders": [
        "Feature",
        "L4 Load Balancer (TCP/UDP)",
        "L7 Load Balancer (HTTP/HTTPS)"
      ],
      "tableRows": [
        [
          "Inspects",
          "IP Address & Port only",
          "URL Path, Headers, Cookies, HTTP Method"
        ],
        [
          "Routing",
          "Simple packet forwarding (NAT)",
          "Smart routing (/api -> API, /img -> Media)"
        ],
        [
          "TLS Termination",
          "Pass-through (fast)",
          "Terminates SSL/TLS at LB (offloads backends)"
        ],
        [
          "Performance",
          "Ultra-high throughput, lowest latency",
          "Slightly higher CPU due to HTTP parsing"
        ],
        [
          "Examples",
          "AWS NLB, HAProxy (TCP mode)",
          "AWS ALB, NGINX, Envoy"
        ]
      ]
    },
    "M03": {
      "title": "Consistent Hashing & Virtual Nodes",
      "summary": "Hash Ring (0 to 2^32-1), Clockwise Lookup, K/N Minimal Remapping & VNodes",
      "concepts": [
        {
          "title": "Why `hash(key) % N` Fails on Resizing",
          "summary": "With modulo hashing, the server index depends directly on N. The moment a node dies or you scale from 4 to 5 nodes, almost every key hashes to a brand new bucket.",
          "code": "key=10: 10 % 4 = 2  ->  10 % 5 = 0  (MOVED!)\nkey=11: 11 % 4 = 3  ->  11 % 5 = 1  (MOVED!)\nkey=12: 12 % 4 = 0  ->  12 % 5 = 2  (MOVED!)",
          "tradeoffs": "Modulo hashing is O(1) and fine ONLY for fixed-size static pools that never resize.",
          "gotchas": [
            "Always mention Consistent Hashing when designing distributed caches or sharded KV stores."
          ]
        },
        {
          "title": "The Hash Ring & Clockwise Lookup",
          "summary": "Imagine a clock face from 0 to 2^32 - 1. Drop servers and keys onto the clock using the same hash function (e.g. MurmurHash/SHA-1). Each key belongs to the first server you hit walking clockwise.",
          "code": "// O(log M) lookup using sorted ring positions\npos = hash(key) % 2^32\nidx = binary_search_upper_bound(ring_positions, pos)\nif (idx == ring_positions.size()) idx = 0 // wrap around!\nreturn ring_map[ring_positions[idx]]",
          "tradeoffs": "Slightly slower lookup O(log M) than modulo O(1), completely negligible compared to network I/O.",
          "gotchas": [
            "Don't forget the wrap-around case when `hash(key)` is greater than the largest server position on the ring!"
          ]
        },
        {
          "title": "Minimal Key Remapping (K/N)",
          "summary": "Because the ring topology is independent of N, adding a new node only splits one neighbor's arc. On average, only K/N keys move.",
          "code": "Total Keys K = 1,000,000 | Nodes N = 10 -> 11\nKeys moved ≈ 1,000,000 / 11 ≈ 90,909 (~9% instead of ~91%!)",
          "tradeoffs": "Dramatically reduces data migration bandwidth during cluster scaling.",
          "gotchas": [
            "For replication factor R=3, walk clockwise and store copies on the first 3 distinct physical servers."
          ]
        },
        {
          "title": "Virtual Nodes (VNodes)",
          "summary": "With only 3 physical nodes, random hashing might put them close together, leaving one server with 70% of the ring. Scattering 150 VNodes per server makes the distribution statistically uniform (<5% variance).",
          "code": "for i in 1..150:\n  pos = hash(server_id + \"#\" + i)\n  ring[pos] = server_id",
          "tradeoffs": "More VNodes = smoother load balance, slightly larger ring metadata in memory.",
          "gotchas": [
            "When replicating to R nodes, skip VNodes belonging to the SAME physical server!"
          ]
        },
        {
          "title": "Bounded-Load & Real-World Uses",
          "summary": "Even with VNodes, a single viral key can overload one server. Consistent Hashing with Bounded Loads (Google) caps each server's load and spills overflow to the next clockwise node.",
          "code": "max_load = ceil((total_requests / N) * 1.25)\nwhile (server.load >= max_load):\n  server = next_clockwise_server(server)",
          "tradeoffs": "Prevents hot-node collapse at the cost of checking an extra node on overflow.",
          "gotchas": [
            "Consistent hashing solves key-distribution hotspots, not single-key read hotspots (which need local caching or key salting)."
          ]
        }
      ],
      "tableTitle": "⚖️ Modulo Hashing vs. Consistent Hashing",
      "tableHeaders": [
        "Property",
        "Modulo: hash(key) % N",
        "Consistent Hashing + VNodes"
      ],
      "tableRows": [
        [
          "Node Added / Removed",
          "~(N-1)/N keys remapped (Catastrophic!)",
          "Only ~K/N keys remapped (Minimal)"
        ],
        [
          "Cache Stampede Risk",
          "Huge — almost all cache keys miss",
          "Low — only 1/N slice affected"
        ],
        [
          "Load Distribution",
          "Uniform if hash is uniform",
          "Uniform with 100–200 Virtual Nodes/server"
        ],
        [
          "Heterogeneous Hardware",
          "Not supported",
          "Assign more VNodes to beefier servers"
        ],
        [
          "Lookup Complexity",
          "O(1)",
          "O(log(N * V)) via Binary Search / TreeMap"
        ]
      ]
    },
    "M04": {
      "title": "Caching Strategies & CDNs",
      "summary": "Cache-Aside, Write-Through/Back, Eviction (LRU/LFU), Stampede/Penetration & Edge CDNs",
      "concepts": [
        {
          "title": "Cache-Aside (Lazy Loading)",
          "summary": "Always DELETE the cache key on write rather than updating it, to avoid race conditions between concurrent writers.",
          "code": "val = redis.get(key)\nif (val == null):\n  val = db.query(key)\n  redis.setex(key, TTL=300, val)\nreturn val",
          "tradeoffs": "Simple and resilient — if Redis goes down, the app still works (just slower) against the DB.",
          "gotchas": [
            "Always set a TTL (Time-To-Live) as a safety net against stale data."
          ]
        },
        {
          "title": "Write-Through vs. Write-Back",
          "summary": "Use Write-Through for user profiles where consistency matters. Use Write-Back for high-frequency counters (likes, views) where losing 2 seconds of counts on crash is acceptable.",
          "code": "// Write-Back (Counters)\nINCR video:123:views          // Instant in Redis\n// Background worker every 10s flushes delta to Postgres",
          "tradeoffs": "Write-Back trades strict durability for 10x–100x write throughput.",
          "gotchas": [
            "Never use Write-Back for financial balances or payment ledgers!"
          ]
        },
        {
          "title": "Eviction Policies (LRU, LFU, TTL)",
          "summary": "LRU is the default workhorse. LFU shines when a one-time batch scan would otherwise flush out your hottest keys.",
          "code": "Redis Config:\nmaxmemory 16gb\nmaxmemory-policy allkeys-lru  # or allkeys-lfu",
          "tradeoffs": "LFU requires tracking access frequency counters (slightly more metadata overhead).",
          "gotchas": [
            "Without `maxmemory-policy`, Redis returns OOM errors on writes once full."
          ]
        },
        {
          "title": "Cache Failure Modes (Stampede, Penetration, Avalanche)",
          "summary": "Three classic interview traps: (1) Stampede = 1 hot key expires; (2) Penetration = attacker queries non-existent IDs; (3) Avalanche = 100k keys expire at the exact same second.",
          "code": "// Prevent Avalanche with Jitter\nttl = base_ttl + random(0, 60) // Spreads expirations!\n// Prevent Penetration: Bloom Filter rejects missing IDs in O(1)",
          "tradeoffs": "Null caching uses a little extra RAM (short TTL ~30s) to save the DB from repeated missing-key scans.",
          "gotchas": [
            "Singleflight / distributed locks ensure only 1 worker rebuilds an expired hot key while others wait."
          ]
        },
        {
          "title": "CDN Architecture (Push vs. Pull)",
          "summary": "A CDN cuts latency from 150ms (origin) down to 10–20ms (local PoP) and offloads 80–95% of bandwidth from your origin servers.",
          "code": "Cache-Control: public, max-age=31536000, immutable\n// Versioning trick: app.a8f3c2.js -> Instant cache busting!",
          "tradeoffs": "Invalidating cached objects globally takes seconds to minutes; file versioning/fingerprinting avoids invalidation completely.",
          "gotchas": [
            "Never cache personalized/private user responses on a public CDN without `Cache-Control: private`."
          ]
        }
      ],
      "tableTitle": "⚖️ Caching Write & Read Patterns",
      "tableHeaders": [
        "Pattern",
        "How It Works",
        "Pros",
        "Cons / Risks"
      ],
      "tableRows": [
        [
          "Cache-Aside (Lazy)",
          "App checks Cache -> Miss -> Read DB -> Populate",
          "Only caches requested data; resilient to cache crash",
          "Initial cache miss latency; stale data until TTL"
        ],
        [
          "Write-Through",
          "App writes Cache + DB synchronously together",
          "Strong cache-DB consistency",
          "Higher write latency (2 writes); caches unused data"
        ],
        [
          "Write-Back (Behind)",
          "App writes Cache only; async flush to DB later",
          "Blazing fast writes; batches DB I/O",
          "Data loss risk if cache crashes before flush!"
        ],
        [
          "Read-Through",
          "Cache itself fetches from DB on miss",
          "Clean app code",
          "Requires cache-library/DB integration"
        ]
      ]
    },
    "M05": {
      "title": "Database Sharding, Replication & Storage Engines",
      "summary": "Leader-Follower Replication, Horizontal Sharding, Shard Keys, SQL vs NoSQL & B-Tree vs LSM-Tree",
      "concepts": [
        {
          "title": "Leader-Follower & Multi-Leader Replication",
          "summary": "All writes go to the Leader; Followers replicate the WAL/binlog and serve reads. If a user updates their profile and immediately refreshes from a lagging Follower, they see old data unless you route their own reads to the Leader.",
          "code": "// Read-Your-Writes Pattern\nif (user_wrote_in_last_5s): route_read_to(LEADER)\nelse:                       route_read_to(FOLLOWER)",
          "tradeoffs": "Multi-leader enables multi-region writes, but introduces write-write conflicts requiring LWW or CRDTs.",
          "gotchas": [
            "Promoting an async Follower to Leader on crash can lose recent uncommitted transactions."
          ]
        },
        {
          "title": "Horizontal Sharding vs. Vertical Partitioning",
          "summary": "Sharding is the last resort after caching and read replicas because it makes cross-shard JOINs and distributed transactions hard.",
          "code": "// Range vs Hash Sharding\nRange: Users A-M -> Shard 1 | N-Z -> Shard 2 (Easy range scans, hotspot risk)\nHash:  hash(user_id) % N                     (Even spread, hard range scans)",
          "tradeoffs": "Unlocks massive write scale, but loses simple SQL JOINs, foreign keys, and auto-increment IDs.",
          "gotchas": [
            "Resharding later is painful — use Consistent Hashing or Virtual Shards (e.g. 1024 logical shards)."
          ]
        },
        {
          "title": "Choosing a Shard Key & Preventing Hotspots",
          "summary": "If you shard tweets by `created_at`, today's shard takes 100% of writes while old shards sit idle. Shard by `user_id` (and add a random suffix `0..9` for celebrity hot keys).",
          "code": "// Celebrity Key Salting\nshard_key = user_id + \"_\" + (random() % 10)\n// Spreads 1 celebrity's writes across 10 shards!",
          "tradeoffs": "Salting fixes write hotspots but requires scatter-gather reads across the salted buckets.",
          "gotchas": [
            "Always verify that 90%+ of your queries include the shard key so you avoid scatter-gather across all shards."
          ]
        },
        {
          "title": "SQL vs. NoSQL Data Models",
          "summary": "Choose SQL by default for structured transactional data (payments, orders). Choose Wide-Column (Cassandra) for massive append-only time-series/chat, and Graph for deep social hops.",
          "code": "Orders/Payments -> PostgreSQL (ACID)\nUser Sessions   -> Redis (Key-Value)\nProduct Catalog -> MongoDB (Flexible Document)\nChat History    -> Cassandra (Wide-Column)\nFriend Graph    -> Neo4j (Graph)",
          "tradeoffs": "NoSQL trades ad-hoc joins and strict multi-row ACID for horizontal write scalability.",
          "gotchas": [
            "Modern Postgres with JSONB handles many document use cases without adding a second database."
          ]
        },
        {
          "title": "Storage Internals: B+ Tree vs. LSM-Tree",
          "summary": "When a write arrives in an LSM-Tree (Cassandra/RocksDB), it appends to a Write-Ahead Log and inserts into an in-memory sorted MemTable — zero random disk seeks! Background threads flush to immutable SSTables.",
          "code": "LSM Write Path:\n1. Append to WAL (disk durability)\n2. Insert into MemTable (RAM Red-Black/SkipList)\n3. Flush full MemTable -> Sorted SSTable on Disk\n4. Background Compaction merges SSTables",
          "tradeoffs": "LSM-Trees use Bloom Filters per SSTable to avoid slow reads across many files.",
          "gotchas": [
            "Heavy compaction in LSM-Trees can cause periodic tail-latency spikes."
          ]
        }
      ],
      "tableTitle": "⚖️ B+ Tree vs. LSM-Tree Storage Engines",
      "tableHeaders": [
        "Dimension",
        "B+ Tree (Postgres, MySQL InnoDB)",
        "LSM-Tree (Cassandra, RocksDB, Scylla)"
      ],
      "tableRows": [
        [
          "Write Pattern",
          "In-place random disk page updates",
          "Sequential append (WAL + MemTable -> SSTables)"
        ],
        [
          "Write Throughput",
          "Moderate (random I/O + page splits)",
          "Ultra-high (sequential disk writes)"
        ],
        [
          "Read Performance",
          "Fast & predictable O(log N)",
          "Can check multiple SSTables (mitigated by Bloom Filters)"
        ],
        [
          "Space / Compaction",
          "Page fragmentation",
          "Background Compaction merges SSTables"
        ],
        [
          "Best For",
          "OLTP, point lookups, range scans",
          "Write-heavy logs, telemetry, chat messages"
        ]
      ]
    },
    "M06": {
      "title": "Message Queues, Pub/Sub & Event-Driven Systems",
      "summary": "Async Decoupling, Kafka Topics/Partitions/Consumer Groups, Delivery Guarantees & DLQ",
      "concepts": [
        {
          "title": "Sync vs. Async Decoupling",
          "summary": "If a checkout service synchronously calls Email, Analytics, and Fraud services, a slowdown in Email stalls checkout. Publishing an `OrderPlaced` event decouples them completely.",
          "code": "Order Service -> Publish(\"OrderPlaced\") -> Return 202 OK\n  ├── Email Consumer     (sends receipt)\n  ├── Inventory Consumer (reserves stock)\n  └── Analytics Consumer (updates dashboard)",
          "tradeoffs": "Adds eventual consistency and operational complexity of monitoring queue lag.",
          "gotchas": [
            "Do NOT use async queues when the user immediately needs the computed result in the same HTTP response."
          ]
        },
        {
          "title": "Kafka Architecture: Topics, Partitions & Offsets",
          "summary": "Think of a Kafka Topic as a folder and Partitions as parallel log files. Each Consumer Group tracks its own read Offset independently.",
          "code": "Topic: \"orders\" (3 Partitions: P0, P1, P2)\nKey = order.user_id -> hash(user_id) % 3\n// All events for user_42 land in the SAME partition in exact order!",
          "tradeoffs": "More partitions = higher parallelism, but more open file handles and longer leader elections.",
          "gotchas": [
            "Adding more consumers than partitions leaves extra consumers completely idle!"
          ]
        },
        {
          "title": "Delivery Guarantees & Idempotency",
          "summary": "In distributed systems, duplicate messages WILL happen if an ACK is lost. Storing a unique `idempotency_key` (e.g. `payment_id`) in a DB unique constraint makes retries completely safe.",
          "code": "// Idempotent Payment Consumer\nINSERT INTO processed_events (event_id) VALUES (:id)\nON CONFLICT DO NOTHING;\nif (rows_inserted == 0) return; // Already processed!",
          "tradeoffs": "True broker-level Exactly-Once has throughput overhead; At-Least-Once + Idempotency is the industry standard.",
          "gotchas": [
            "Always mention Idempotency Keys when discussing queues or payment retries!"
          ]
        },
        {
          "title": "Backpressure & Dead Letter Queues (DLQ)",
          "summary": "If 1 malformed JSON message crashes a consumer, infinite retries will halt the entire partition. After 3 retries with exponential backoff, route it to a Dead Letter Queue (DLQ) and alert engineers.",
          "code": "Retry 1 (1s) -> Retry 2 (4s) -> Retry 3 (16s)\nStill failing? -> Move to \"orders-DLQ\" -> Alert Ops",
          "tradeoffs": "DLQs keep the main pipeline healthy, but require a replay tool to reprocess fixed messages.",
          "gotchas": [
            "Kafka's pull model naturally handles backpressure because slow consumers simply poll fewer batches."
          ]
        }
      ],
      "tableTitle": "⚖️ Point-to-Point Queue vs. Pub/Sub (Kafka)",
      "tableHeaders": [
        "Feature",
        "Point-to-Point Queue (SQS / RabbitMQ)",
        "Pub/Sub Log (Apache Kafka)"
      ],
      "tableRows": [
        [
          "Consumption",
          "1 message consumed by 1 worker, then deleted",
          "Multiple Consumer Groups read the same event"
        ],
        [
          "Replayability",
          "No — deleted after ACK",
          "Yes — retained for days/weeks via Offsets"
        ],
        [
          "Ordering",
          "Best-effort (FIFO queues limit throughput)",
          "Strict ordering GUARANTEED within a Partition"
        ],
        [
          "Throughput",
          "Tens of thousands msg/sec",
          "Millions of events/sec (sequential disk log)"
        ],
        [
          "Best For",
          "Background jobs (emails, image resize)",
          "Event streaming, analytics, microservices bus"
        ]
      ]
    },
    "M07": {
      "title": "Microservices, APIs & Resilience Patterns",
      "summary": "API Gateway, Service Discovery, REST/gRPC/WebSockets, Circuit Breaker, Backoff & Saga",
      "concepts": [
        {
          "title": "API Gateway & BFF Pattern",
          "summary": "Instead of implementing JWT validation and rate limiting in 30 microservices, the API Gateway handles them once at the edge.",
          "code": "Client -> API Gateway (Auth + RateLimit + TLS)\n  ├── /orders/*   -> Order Service (gRPC)\n  └── /payments/* -> Payment Service (gRPC)",
          "tradeoffs": "Simplifies clients and services, but must be horizontally scaled so it never becomes a bottleneck.",
          "gotchas": [
            "Keep business logic OUT of the API Gateway — it should only do routing and cross-cutting policies."
          ]
        },
        {
          "title": "Service Discovery (Client vs. Server-Side)",
          "summary": "Hardcoding IP addresses breaks in the cloud. A Service Registry maintains a live phonebook of healthy instances.",
          "code": "1. Order Pod starts -> Registers 10.0.4.12:8080 in K8s DNS\n2. Payment calls http://order-svc:8080\n3. kube-proxy routes to healthy Order Pod",
          "tradeoffs": "Server-side discovery keeps client code language-agnostic; client-side saves 1 network hop.",
          "gotchas": [
            "Cache DNS/registry lookups briefly to survive a brief registry blip."
          ]
        },
        {
          "title": "Circuit Breaker & Bulkhead Patterns",
          "summary": "Just like an electrical breaker trips to prevent a house fire, a Circuit Breaker opens after e.g. 50% failures, immediately returning a fallback instead of waiting 30s for timeouts.",
          "code": "CLOSED  --[Error rate > 50%]-->  OPEN (Return Fallback immediately)\nOPEN    --[After 30s cooldown]-> HALF-OPEN (Allow 1 test request)\nHALF-OPEN --[Success]--> CLOSED  |  --[Fail]--> OPEN",
          "tradeoffs": "Requires designing graceful fallbacks (cached data, default recommendations).",
          "gotchas": [
            "Always combine Circuit Breakers with strict client-side timeouts!"
          ]
        },
        {
          "title": "Retry with Exponential Backoff + Jitter",
          "summary": "If 10,000 clients retry a recovering server at the exact same 2-second mark, they DDoS it back down. Random Jitter spreads retries smoothly.",
          "code": "sleep_ms = min(30000, 100 * (2 ** attempt))\nsleep_ms = random(0, sleep_ms)  // Full Jitter!",
          "tradeoffs": "Dramatically improves resilience against transient blips without hammering struggling servers.",
          "gotchas": [
            "Never retry 4xx client errors (like 400 Bad Request or 401 Unauthorized) — they will never succeed!"
          ]
        },
        {
          "title": "Saga Pattern (Distributed Transactions)",
          "summary": "If Order succeeds and Payment succeeds, but Inventory fails, the Saga triggers `RefundPayment` and `CancelOrder` compensating transactions.",
          "code": "1. Order: Create(PENDING) -> 2. Payment: Charge -> 3. Inventory: Reserve\nIf Step 3 fails:\n  <- Compensate: Payment: Refund -> Compensate: Order: Cancel",
          "tradeoffs": "High availability and no cross-service DB locks, but lacks Isolation (intermediate states are visible).",
          "gotchas": [
            "Compensating transactions MUST be idempotent and retriable until they succeed."
          ]
        }
      ],
      "tableTitle": "⚖️ Communication Protocols Comparison",
      "tableHeaders": [
        "Protocol",
        "Direction",
        "Payload / Transport",
        "Best Use Case"
      ],
      "tableRows": [
        [
          "REST (HTTP/1.1+)",
          "Client -> Server",
          "JSON (Human-readable)",
          "Public APIs, CRUD web services"
        ],
        [
          "gRPC (HTTP/2)",
          "Bidirectional",
          "Protobuf (Compact binary)",
          "Internal microservice-to-microservice RPC"
        ],
        [
          "GraphQL",
          "Client -> Server",
          "JSON (Client-specified)",
          "Mobile/Web BFFs avoiding over-fetching"
        ],
        [
          "SSE",
          "Server -> Client",
          "Text stream over HTTP",
          "Live feeds, AI token streaming, stock tickers"
        ],
        [
          "WebSockets",
          "Full-Duplex",
          "Persistent TCP frame",
          "Real-time chat, multiplayer gaming, collab docs"
        ]
      ]
    },
    "M08": {
      "title": "CAP, PACELC, Consistency & Consensus",
      "summary": "CP vs AP, PACELC Latency/Consistency, Quorums (W+R>N), Raft Leader Election & Gossip",
      "concepts": [
        {
          "title": "CAP Theorem (Why P is Mandatory)",
          "summary": "You cannot \"sacrifice P\" in a distributed system because you cannot stop a backhoe from cutting a fiber cable. The real choice during a split is: return an error (CP) or return possibly stale data (AP).",
          "code": "Network Partition Occurs!\nCP (Banking):  \"503 Service Unavailable\" (Refuses to risk double-spend)\nAP (Social):   Returns 2-second-old feed (Always stays up!)",
          "tradeoffs": "CP protects correctness at the cost of availability; AP protects uptime at the cost of temporary inconsistency.",
          "gotchas": [
            "CAP only applies DURING a network partition; when the network is healthy, you can have both C and A."
          ]
        },
        {
          "title": "PACELC Theorem",
          "summary": "Even when there is NO network partition, replicating data across data centers takes time. Waiting for replicas gives Consistency (EC); returning immediately gives Low Latency (EL).",
          "code": "IF Partition (P):  choose Availability (A) or Consistency (C)\nELSE (E):          choose Latency (L)      or Consistency (C)",
          "tradeoffs": "Helps you articulate why DynamoDB/Cassandra stay fast even when the network is 100% healthy.",
          "gotchas": [
            "Mentioning PACELC in an interview immediately signals senior-level distributed systems depth."
          ]
        },
        {
          "title": "Quorums (W + R > N) & Sloppy Quorums",
          "summary": "If you write to 2 out of 3 replicas and read from 2 out of 3 replicas, at least 1 replica in your read set MUST have the latest version.",
          "code": "N = 3 replicas:\nStrong Consistency:  W=2, R=2  (W + R > N)\nFast Writes (AP):    W=1, R=3  (Fast write, slow read)\nFast Reads (AP):     W=3, R=1  (Slow write, fast read)",
          "tradeoffs": "Sloppy Quorums (Hinted Handoff) boost write availability during outages by writing to temporary neighbor nodes.",
          "gotchas": [
            "W + R > N still needs timestamps or Vector Clocks to resolve concurrent writes."
          ]
        },
        {
          "title": "Consensus (Raft), Split Brain & Distributed Locks",
          "summary": "In a 5-node Raft cluster, a leader needs 3 votes (majority). Even if the network splits into 2 vs 3, only the 3-node side can elect a leader — preventing Split Brain!",
          "code": "Cluster Size N | Majority (N/2 + 1) | Fault Tolerance\n      3        |         2          |    1 node failure\n      5        |         3          |    2 node failures",
          "tradeoffs": "4 nodes has the SAME fault tolerance (1 failure) as 3 nodes — always deploy odd cluster sizes (3, 5, 7).",
          "gotchas": [
            "Redis SETNX locks with TTL can suffer from GC pause expiration; use Fencing Tokens for strict correctness."
          ]
        },
        {
          "title": "Vector Clocks & Gossip Protocol",
          "summary": "Gossip works like a rumor spreading in a school — decentralized, no SPOF, reaches 1,000 nodes in just a few seconds.",
          "code": "V1 = [A:2, B:1]  vs  V2 = [A:1, B:2]\nNeither dominates the other -> CONCURRENT CONFLICT detected!",
          "tradeoffs": "Vector clocks detect conflicts accurately but grow with the number of writing nodes.",
          "gotchas": [
            "Never trust wall-clock timestamps (`System.currentTimeMillis`) across servers due to NTP clock skew!"
          ]
        }
      ],
      "tableTitle": "⚖️ CP vs. AP Systems & PACELC Classification",
      "tableHeaders": [
        "System",
        "On Partition (CAP)",
        "Normal Operation (PACELC)",
        "Typical Use Case"
      ],
      "tableRows": [
        [
          "PostgreSQL / Spanner / HBase",
          "CP (Consistent)",
          "PC / EC (Consistent)",
          "Banking, inventory, distributed locks"
        ],
        [
          "ZooKeeper / etcd (Raft)",
          "CP (Consistent)",
          "PC / EC (Consistent)",
          "Leader election, config, service registry"
        ],
        [
          "Cassandra / DynamoDB",
          "AP (Available)",
          "PA / EL (Low Latency)",
          "Shopping carts, chat history, activity feeds"
        ],
        [
          "MongoDB (default)",
          "CP (Primary-based)",
          "PC / EC (Tunable)",
          "Content management, product catalogs"
        ]
      ]
    },
    "M09": {
      "title": "Rate Limiting, URL Shortener & Distributed IDs",
      "summary": "Token Bucket + Redis Lua, 64-Bit Snowflake IDs, Base62 URL Shortener & Bloom Filters",
      "concepts": [
        {
          "title": "Token Bucket & Distributed Redis Rate Limiting",
          "summary": "If two app servers read `tokens = 1` from Redis at the exact same millisecond, both allow the request. Running the check + decrement inside a single Redis Lua script makes it 100% atomic.",
          "code": "-- Atomic Redis Token Bucket (Lua)\nlocal tokens = tonumber(redis.call('GET', KEYS[1]) or ARGV[1])\nif tokens > 0 then\n  redis.call('DECR', KEYS[1])\n  return 1 -- ALLOWED\nend\nreturn 0   -- HTTP 429 REJECTED",
          "tradeoffs": "Adds ~1ms Redis hop; fail-open (allow traffic) if Redis crashes so rate limiter never causes an outage.",
          "gotchas": [
            "Always mention Race Conditions and atomic Redis Lua scripts!"
          ]
        },
        {
          "title": "64-Bit Twitter Snowflake ID Generator",
          "summary": "UUIDv4 is 128-bit and completely random (destroys B+ Tree index locality). Snowflake is 64-bit, fits in a `BIGINT`, and increases monotonically over time.",
          "code": "Snowflake 64-bit Layout:\n[0] [41-bit ms timestamp] [5-bit DC] [5-bit Machine] [12-bit Seq]\nMax IDs/sec/machine = 4,096 * 1,000 = 4.096 Million IDs/sec!",
          "tradeoffs": "Zero central bottleneck, but sensitive to NTP clock moving backward.",
          "gotchas": [
            "If a server's clock drifts backward, pause briefly or reject requests until clock catches up to avoid duplicate IDs."
          ]
        },
        {
          "title": "URL Shortener Architecture (TinyURL)",
          "summary": "Hash-based shortening risks collisions and requires DB checks. Generating a unique ID (Snowflake or Range-based Counter) and Base62-encoding it guarantees zero collisions!",
          "code": "ID = 11157  ->  Base62(\"2TX\")  ->  https://sho.rt/2TX\nHTTP 301: Browser caches redirect (Saves server load, loses click stats)\nHTTP 302: Browser hits server every time (Full click analytics!)",
          "tradeoffs": "301 reduces server QPS dramatically; 302 is mandatory if you need accurate click tracking.",
          "gotchas": [
            "Cache hot `short_code -> long_url` mappings in Redis — URL shorteners are 100:1 read-heavy!"
          ]
        },
        {
          "title": "Bloom Filters & HyperLogLog",
          "summary": "A Bloom Filter uses a bit array and K hash functions. Zero false negatives, tiny tunable false positives — perfect for rejecting non-existent URLs or usernames before hitting disk.",
          "code": "Bloom Filter (1B items, 1% FP rate) ≈ 1.2 GB RAM (vs 30+ GB HashSet)\nHyperLogLog (1B unique visitors)    ≈ 12 KB RAM!",
          "tradeoffs": "Standard Bloom Filters do not support deletion (use Counting Bloom Filter if deletes are needed).",
          "gotchas": [
            "Redis natively includes `PFADD`/`PFCOUNT` for HyperLogLog and RedisBloom module for Bloom Filters."
          ]
        }
      ],
      "tableTitle": "⚖️ Rate Limiting Algorithms Comparison",
      "tableHeaders": [
        "Algorithm",
        "Burst Handling",
        "Memory",
        "Accuracy / Notes"
      ],
      "tableRows": [
        [
          "Token Bucket",
          "Allows controlled bursts",
          "O(1) per user",
          "Industry standard (AWS, Stripe)"
        ],
        [
          "Leaky Bucket",
          "Smooth constant outflow (no bursts)",
          "O(1) queue",
          "Great for protecting fragile downstream DBs"
        ],
        [
          "Fixed Window",
          "2x spike at window boundary!",
          "O(1) per user",
          "Simple, but edge-burst vulnerability"
        ],
        [
          "Sliding Window Log",
          "Exact",
          "O(R) timestamps",
          "High memory; exact enforcement"
        ],
        [
          "Sliding Window Counter",
          "Smooths boundary spikes",
          "O(1) per user",
          "Best memory-vs-accuracy hybrid"
        ]
      ]
    },
    "M10": {
      "title": "Design Real-Time Chat System (WhatsApp)",
      "summary": "Stateful WebSocket Gateways, 1-on-1 & Group Fan-Out, Presence Heartbeats, Ordering & E2EE",
      "concepts": [
        {
          "title": "Stateful WebSocket Gateways & Routing",
          "summary": "Unlike stateless REST APIs, a WebSocket server MUST remember its open sockets. When User A sends a message to User B, Chat Service checks Redis to find User B's Gateway and forwards via internal RPC/Queue.",
          "code": "User A -> GW_1 -> Chat Service -> Redis: GET gw:UserB -> \"GW_7\"\nChat Service -> Queue/gRPC -> GW_7 -> WebSocket Push -> User B",
          "tradeoffs": "Requires graceful connection draining and client auto-reconnect with jitter during gateway deploys.",
          "gotchas": [
            "10M concurrent users / 200k conns per server ≈ 50 WebSocket Gateway servers."
          ]
        },
        {
          "title": "1-on-1 & Group Chat Fan-Out",
          "summary": "WhatsApp caps groups (~1,024 members) specifically so Fan-Out-on-Write stays fast and cheap. Each online member's Gateway receives the message immediately.",
          "code": "GroupMsg(group_id=G1):\n1. Persist once in Cassandra (partition_key = G1)\n2. Fetch members [U1..U50] -> Fan-out notify to each user's Gateway",
          "tradeoffs": "Persisting once per group avoids duplicating message text 500 times.",
          "gotchas": [
            "For mega-channels (100k+ members like Telegram), switch to Pull/Pub-Sub broadcast instead of per-user queues."
          ]
        },
        {
          "title": "Presence (Online / Last Seen) & Heartbeats",
          "summary": "Broadcasting \"User A came online\" to all 1,000 contacts creates a massive thundering herd. Instead, fetch presence lazily when a user opens a chat window.",
          "code": "Client --[Heartbeat every 15s]--> Presence Service\nPresence Service -> Redis: SETEX online:user_42 30 1\n// No heartbeat for 30s -> Key expires -> User is Offline!",
          "tradeoffs": "30-second TTL prevents rapid online/offline flapping on spotty mobile networks.",
          "gotchas": [
            "Presence traffic can easily exceed actual chat message traffic if not throttled!"
          ]
        },
        {
          "title": "Message Ordering & Delivery Receipts",
          "summary": "Client clocks cannot be trusted for ordering. Assign a Snowflake ID (or per-chat monotonic counter) on the server when the message arrives.",
          "code": "Cassandra Table:\nPRIMARY KEY ((conversation_id), message_id)\nWITH CLUSTERING ORDER BY (message_id DESC)",
          "tradeoffs": "Clustering by `message_id DESC` makes loading the latest 50 messages a single sequential disk read.",
          "gotchas": [
            "Store offline sync cursors (`last_synced_msg_id`) per device for multi-device support."
          ]
        },
        {
          "title": "Media Storage & End-to-End Encryption (E2EE)",
          "summary": "Never stream a 50MB video through your WebSocket chat servers. Offload binary uploads straight to Object Storage (S3) and serve downloads via CDN.",
          "code": "1. Client encrypts image with random AES key K\n2. Uploads ciphertext directly to S3 via Pre-Signed URL\n3. Sends { cdn_url, key_K } inside E2EE message to User B",
          "tradeoffs": "Server cannot scan or index E2EE message text; search must happen locally on the user's device.",
          "gotchas": [
            "E2EE means even if the server database is breached, attackers only see unreadable ciphertext."
          ]
        }
      ],
      "tableTitle": "⚖️ Real-Time Chat Transport & Storage Choices",
      "tableHeaders": [
        "Component",
        "Recommended Choice",
        "Why?"
      ],
      "tableRows": [
        [
          "Client <-> Gateway",
          "WebSockets (Persistent TCP)",
          "Full-duplex, low-overhead real-time push"
        ],
        [
          "Session Mapping",
          "Redis (`user_id -> gateway_ip`)",
          "Sub-millisecond lookup to route messages"
        ],
        [
          "Message History",
          "Cassandra / ScyllaDB (LSM)",
          "Massive write throughput, partition by `chat_id`"
        ],
        [
          "Media (Img/Video)",
          "Pre-signed S3 URL + CDN",
          "Never push large binary blobs through chat servers"
        ],
        [
          "Offline Delivery",
          "APNs / FCM Push Notifications",
          "Wakes mobile device when WebSocket is closed"
        ]
      ]
    },
    "M11": {
      "title": "Design Social Feed & Geo-Discovery (Instagram & Tinder)",
      "summary": "Hybrid Fan-Out (Push + Pull), Media Pipeline, Geohashing / QuadTrees & Match Events",
      "concepts": [
        {
          "title": "Fan-Out-on-Write (Push) vs. Fan-Out-on-Read (Pull)",
          "summary": "Most users have ~200 followers, so pushing a post ID into 200 Redis timelines takes milliseconds and makes opening the app instantaneous.",
          "code": "// Push Fan-Out (Normal User posts post_99)\nfor follower_id in get_followers(user_id):\n  redis.lpush(\"feed:\" + follower_id, \"post_99\")\n  redis.ltrim(\"feed:\" + follower_id, 0, 499) // Keep top 500",
          "tradeoffs": "Push wastes work for inactive users (skip pushing to users inactive > 30 days!).",
          "gotchas": [
            "Store only `post_id` in the Redis feed list, then hydrate full post/user objects from cache."
          ]
        },
        {
          "title": "The Celebrity Problem & Hybrid Fan-Out",
          "summary": "If a celebrity with 50M followers posts a photo, Fan-Out-on-Write creates 50 million Redis writes and clogs the entire queue. Hybrid Fan-Out skips pushing for celebrities and merges the 3–5 celebrities you follow on read.",
          "code": "// Hybrid Read Path\nfeed = redis.lrange(\"feed:\" + me, 0, 50)\nfor celeb in my_followed_celebrities:\n  feed.merge(redis.lrange(\"posts:\" + celeb, 0, 10))\nreturn top_k_by_ranking(feed)",
          "tradeoffs": "Combines O(1) fast reads with zero celebrity write storms.",
          "gotchas": [
            "Also cache active/ranked celebrity posts in Redis so read-time merging never hits the primary DB."
          ]
        },
        {
          "title": "Media Upload Pipeline (S3 + CDN + Thumbnails)",
          "summary": "Resizing images synchronously blocks the upload API. Return `202 Accepted` once uploaded to S3, then let Kafka workers generate WebP/JPEG variants in the background.",
          "code": "Client -> S3 (raw.jpg) -> S3 Event -> Kafka -> Image Worker\nImage Worker -> S3 (thumb_150.webp, med_720.webp) -> CDN",
          "tradeoffs": "Pre-generating sizes uses slightly more S3 storage (cheap) to save massive mobile bandwidth.",
          "gotchas": [
            "Strip EXIF GPS metadata from uploaded user photos for privacy!"
          ]
        },
        {
          "title": "Geo-Spatial Indexing (Geohash, QuadTree, S2)",
          "summary": "Nearby coordinates share a common Geohash prefix (e.g. `ttnf`). Query your cell plus its 8 surrounding neighbor cells to handle edge-boundary cases!",
          "code": "// Redis Native Geospatial (Geohash Sorted Set)\nGEOADD users:loc 77.3178 28.4089 \"user_101\"\nGEOSEARCH users:loc FROMLONLAT 77.31 28.40 BYRADIUS 5 km",
          "tradeoffs": "QuadTrees adapt better to uneven population density (Manhattan vs desert) than fixed-precision Geohashes.",
          "gotchas": [
            "Always query the 8 neighboring Geohash cells — two users 10 meters apart can sit on opposite sides of a grid line!"
          ]
        },
        {
          "title": "Swipe / Match Pipeline & Profile Pre-Fetching",
          "summary": "Swiping feels instant because the app already downloaded the next 20 profile cards. On a right swipe, check `SISMEMBER likes:B A` in Redis; if true, publish a Match event and notify both users!",
          "code": "User A swipes RIGHT on User B:\n1. SADD likes:A B\n2. if SISMEMBER likes:B A == 1:\n     Publish(\"MatchCreated\", A, B) -> Push Notification!",
          "tradeoffs": "Redis Sets make mutual-like checks O(1) in under 1 millisecond.",
          "gotchas": [
            "Filter out already-swiped users using a Bloom Filter or Redis Set so users never see the same profile twice."
          ]
        }
      ],
      "tableTitle": "⚖️ Feed Fan-Out: Push vs. Pull vs. Hybrid",
      "tableHeaders": [
        "Strategy",
        "Write Latency",
        "Read Latency",
        "Best For"
      ],
      "tableRows": [
        [
          "Fan-Out-on-Write (Push)",
          "Slow for celebrities (10M writes!)",
          "Ultra-fast O(1) Redis read",
          "Normal users (<10k followers)"
        ],
        [
          "Fan-Out-on-Read (Pull)",
          "Instant O(1) write",
          "Slow — merges N followees on read",
          "Celebrities (millions of followers)"
        ],
        [
          "Hybrid (Industry Std)",
          "Fast (Push normal, skip celebs)",
          "Fast (Redis feed + merge few celebs)",
          "Instagram, X/Twitter, LinkedIn"
        ]
      ]
    },
    "M12": {
      "title": "Video Streaming, Search & Observability (Netflix / YouTube)",
      "summary": "DAG Transcoding, Adaptive Bitrate (HLS/DASH), Inverted Index, 3 Pillars & Reliability Math",
      "concepts": [
        {
          "title": "Video Upload & Distributed Transcoding DAG",
          "summary": "Transcoding a 2-hour 4K video on 1 server takes hours. Splitting it into 5-second GOP chunks lets 100 spot-instance workers encode all resolutions in parallel in minutes.",
          "code": "Raw Video -> Split (5s chunks) -> Kafka\n  ├── Worker Pool A: 360p, 480p (H.264)\n  ├── Worker Pool B: 720p, 1080p (H.265 / AV1)\n  └── Worker Pool C: Audio + Thumbnails -> S3 + Manifest.m3u8",
          "tradeoffs": "Multi-bitrate encoding multiplies storage ~3–4x, but ensures smooth playback on every device.",
          "gotchas": [
            "Always support Resumable Uploads (e.g. tus / S3 Multipart) so a Wi-Fi drop at 90% doesn't restart from 0%."
          ]
        },
        {
          "title": "Adaptive Bitrate Streaming (HLS / DASH) & Edge CDN",
          "summary": "Netflix places custom caching appliances directly inside ISP data centers. Popular shows are pushed during off-peak night hours so evening streaming never crosses the public internet backbone.",
          "code": "# HLS Master Playlist (master.m3u8)\n#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360\n360p/index.m3u8\n#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080\n1080p/index.m3u8",
          "tradeoffs": "Shorter chunks (2s) adapt faster to bandwidth drops; longer chunks (6s) compress better.",
          "gotchas": [
            "Use CDN signed URLs / DRM tokens to prevent unauthorized hotlinking of video chunks."
          ]
        },
        {
          "title": "Search Engine (Inverted Index) & Autocomplete (Trie)",
          "summary": "Scanning 10M video titles with `LIKE %query%` is O(N). An Inverted Index (Elasticsearch) looks up `\"system\"` and `\"design\"` posting lists and intersects them in milliseconds.",
          "code": "Inverted Index:\n\"system\" -> [doc_1, doc_4, doc_9]\n\"design\" -> [doc_4, doc_7, doc_9]\nIntersection(\"system\", \"design\") = [doc_4, doc_9]",
          "tradeoffs": "Caching Top-5 suggestions at every Trie node makes autocomplete O(prefix_len) instead of traversing the whole subtree.",
          "gotchas": [
            "Update the Autocomplete Trie asynchronously via offline MapReduce/Spark batch jobs — not on every keystroke!"
          ]
        },
        {
          "title": "The Three Pillars of Observability",
          "summary": "Metrics alert you THAT p99 latency spiked; Distributed Traces pinpoint WHICH microservice caused it; Logs explain WHY it crashed.",
          "code": "// Propagate Trace Context Header across all RPCs\ntraceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01\n// Golden Signals: Latency, Traffic, Errors, Saturation",
          "tradeoffs": "100% trace sampling is expensive at scale — use tail-based sampling (keep 100% of errors & slow traces, 1% of normal).",
          "gotchas": [
            "Always track p95 and p99 latency — average latency hides terrible experiences for 1 in 100 users!"
          ]
        },
        {
          "title": "Reliability Math: SLI, SLO, SLA & Error Budgets",
          "summary": "If your monthly SLO is 99.9%, your Error Budget is 43.8 minutes of downtime. If you burn the budget early, freeze feature launches and focus 100% on reliability.",
          "code": "SLI = (Good Requests / Total Requests) * 100\nSLO = 99.9%   ->   Error Budget = 0.1% (43.8 mins/month)\nSerial Availability:   A_total = A1 * A2 * A3 (drops fast!)",
          "tradeoffs": "Chasing 99.999% instead of 99.99% can 10x engineering cost — match the SLO to real business need.",
          "gotchas": [
            "10 microservices in series each at 99.9% give only `0.999^10 = 99.0%` overall availability!"
          ]
        }
      ],
      "tableTitle": "⚖️ Availability Nines & Error Budget Table",
      "tableHeaders": [
        "Availability (SLO)",
        "Allowed Downtime / Year",
        "Allowed Downtime / Month",
        "Typical Tier"
      ],
      "tableRows": [
        [
          "99% (Two 9s)",
          "3.65 days",
          "7.31 hours",
          "Internal tools / dev"
        ],
        [
          "99.9% (Three 9s)",
          "8.77 hours",
          "43.8 minutes",
          "Standard B2B SaaS"
        ],
        [
          "99.99% (Four 9s)",
          "52.6 minutes",
          "4.38 minutes",
          "E-commerce, Payments, Streaming"
        ],
        [
          "99.999% (Five 9s)",
          "5.26 minutes",
          "26.3 seconds",
          "Cloud DNS, Telecom, Core Auth"
        ]
      ]
    }
  },
  "dbms": {
    "DBMS-1": {
      "title": "Architecture & Foundations",
      "summary": "Data→Info, 7 File System Drawbacks, 3-Schema Architecture & Tier 1/2/3",
      "bullets": [],
      "code": "",
      "gotchas": []
    },
    "DBMS-2": {
      "title": "ER Model, Extended ER & Relational Mapping",
      "summary": "ER Shapes, Specialization/Generalization/Aggregation, Cardinality & Mapping",
      "bullets": [],
      "code": "",
      "gotchas": []
    },
    "DBMS-3": {
      "title": "Relational Model, Keys & Integrity Constraints",
      "summary": "Keys Hierarchy, Referential Integrity (CASCADE vs SET NULL) & 6 Constraints",
      "bullets": [],
      "code": "",
      "gotchas": []
    },
    "DBMS-4": {
      "title": "Functional Dependency & Normalization",
      "summary": "FD & Armstrong's Axioms, 3 Anomalies & 1NF → 2NF → 3NF → BCNF Ladder",
      "bullets": [],
      "code": "",
      "gotchas": []
    },
    "DBMS-5": {
      "title": "Transactions, ACID, States & Recovery",
      "summary": "ACID 4 Pillars, Transaction State Lifecycle, Shadow Copy & Log-Based Recovery",
      "bullets": [],
      "code": "",
      "gotchas": []
    },
    "DBMS-6": {
      "title": "Indexing & SQL vs NoSQL",
      "summary": "Index Architecture, Primary/Multi-Level/Secondary Taxonomy & 4 NoSQL Models",
      "bullets": [],
      "code": "",
      "gotchas": []
    },
    "DBMS-7": {
      "title": "Distributed Scaling, Sharding, CAP & Master-Slave",
      "summary": "Scale Up vs Out, Partitioning & Sharding, CAP Venn & Master-Slave Replication",
      "bullets": [],
      "code": "",
      "gotchas": []
    },
    "SQL-1": {
      "title": "SQL Foundations, Anatomy & DDL",
      "summary": "App→PostgreSQL→Disk, Declarative vs Imperative, Query Anatomy & CREATE/ALTER",
      "bullets": [],
      "code": "",
      "gotchas": []
    },
    "SQL-2": {
      "title": "DML & DQL (Filtering, Sorting & Pagination)",
      "summary": "INSERT/UPDATE/DELETE + CASCADE, Filtering Toolkit & LIMIT/OFFSET Pagination",
      "bullets": [],
      "code": "",
      "gotchas": []
    },
    "SQL-3": {
      "title": "Visual SQL Joins & Patterns",
      "summary": "5 Join Venn Diagrams, E-Commerce Join Chain, Anti-Join & Self-Join",
      "bullets": [],
      "code": "",
      "gotchas": []
    },
    "SQL-4": {
      "title": "Aggregations, GROUP BY & HAVING",
      "summary": "Aggregate Funnel, GROUP BY Buckets & Full SQL Execution Order Pipeline",
      "bullets": [],
      "code": "",
      "gotchas": []
    },
    "SQL-5": {
      "title": "Subqueries, CTEs, Window Functions, UNION & Indexes",
      "summary": "Subqueries vs CTE, ROW_NUMBER vs RANK vs DENSE_RANK, UNION & CREATE INDEX",
      "bullets": [],
      "code": "",
      "gotchas": []
    }
  },
  "cn": {
    "1": {
      "title": "IP Binary, CIDR, Subnetting, MAC, ARP & HTTP Journey",
      "summary": "Bitwise AND Subnetting, ARP Broadcast/Reply & Full HTTP Lifecycle",
      "bullets": [
        "#10: ARP Broadcast & Unicast Reply",
        "#9: IP (Logical) vs MAC (Physical) Addressing",
        "#8: Switches, Routers & LAN Communication",
        "#7: Default Gateway Explained",
        "#6: Private vs Public IP Addresses",
        "#5: Subnetting & Usable Host Calculation",
        "#4: CIDR Notation & Subnet Masking",
        "#3: IPv4 Binary Math & Bitwise AND",
        "#2: What Happens When You Type a URL?",
        "#1: Chai aur Computer Network — Course Intro"
      ],
      "code": "",
      "gotchas": []
    },
    "2": {
      "title": "OSI/TCP-IP Models, Routing, ICMP & UDP",
      "summary": "7-Layer vs 4-Layer Encapsulation, Longest Prefix Match, PING & UDP",
      "bullets": [
        "#16: UDP Packet Analysis in Wireshark",
        "#15: TCP vs UDP Real-World Use Cases",
        "#14: UDP 8-Byte Header Explained",
        "#13: ICMP, PING & Traceroute (TTL=0)",
        "#12: IP Routing & Longest Prefix Match",
        "#11: OSI Model vs TCP/IP Model & PDUs"
      ],
      "code": "",
      "gotchas": []
    },
    "3": {
      "title": "TCP Deep Dive (Reliability, Flow & Congestion)",
      "summary": "3-Way Handshake, 4-Way Termination, MTU/MSS & Congestion Sawtooth",
      "bullets": [
        "#25: TCP Analysis in Wireshark",
        "#24: TCP Congestion Control (Slow Start, AIMD)",
        "#23: TCP Flow Control (rwnd & Sliding Window)",
        "#22: MTU, MSS & Path MTU Discovery (PMTUD)",
        "#21: TCP Segment Header Anatomy",
        "#20: Sequence & Acknowledgement Numbers",
        "#19: TCP 4-Way Connection Termination",
        "#18: TCP 3-Way Handshake Explained",
        "#17: Introduction to TCP Reliability"
      ],
      "code": "",
      "gotchas": []
    },
    "4": {
      "title": "DNS & Wireshark",
      "summary": "8-Step Recursive Resolution, DNS Records & UDP/TCP Port 53",
      "bullets": [
        "#28: DNS Packet Analysis in Wireshark",
        "#27: Major DNS Records (A, AAAA, CNAME, MX, TXT)",
        "#26: How DNS Works (Root, TLD, Auth NS)"
      ],
      "code": "",
      "gotchas": []
    },
    "5": {
      "title": "HTTP/1.0 → HTTP/1.1 → HTTP/2 → HTTP/3 & QUIC",
      "summary": "HoL Blocking, Binary Multiplexing, HPACK & QUIC over UDP",
      "bullets": [
        "#40: HTTP/3 & QUIC Connection Migration",
        "#39: Why QUIC? Solving TCP HoL Blocking",
        "#38: HTTP/2 TCP-Level HoL Blocking",
        "#37: HPACK Header Compression",
        "#36: HTTP/2 Streams & Multiplexing",
        "#35: HTTP/2 Binary Framing Layer",
        "#34: Introduction to HTTP/2",
        "#33: HTTP/1.1 Head-of-Line Blocking",
        "#32: HTTP/1.1 Persistent Connections",
        "#31: HTTP Headers, Methods & Status Codes",
        "#30: HTTP/1.0 Request & Response Anatomy",
        "#29: Evolution of HTTP Protocol"
      ],
      "code": "",
      "gotchas": []
    },
    "6": {
      "title": "TLS, HTTPS & Cryptography Math",
      "summary": "TLS 1.2 vs 1.3 Handshakes, Diffie-Hellman, RSA & Certificate Chain",
      "bullets": [
        "#46: TLS 1.3 Handshake & Forward Secrecy",
        "#45: TLS 1.2 Handshake Deep Dive",
        "#44: Diffie-Hellman Key Exchange Math",
        "#43: TLS Certificates & Chain of Trust",
        "#42: RSA Asymmetric Encryption Math",
        "#41: TLS & HTTPS Overview"
      ],
      "code": "",
      "gotchas": []
    },
    "7": {
      "title": "IPv4 Packet Anatomy, Wireshark & NAT",
      "summary": "20-Byte IPv4 Header, PAT Translation Table & Wireshark Filters",
      "bullets": [
        "#49: IPv4 Packet Analysis in Wireshark",
        "#48: IP Packet Anatomy (Header Fields)",
        "#47: NAT & PAT Explained"
      ],
      "code": "",
      "gotchas": []
    }
  }
};
