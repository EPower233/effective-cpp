# Item 19: Treat class design as type design.

In C++, as in other object-oriented programming languages, defining a new class defines a new type. Much of your time as a C++ developer will thus be spent augmenting your type system. This means you’re not just a class designer, you’re a <em>type</em> designer. Overloading functions and operators, controlling memory allocation and deallocation, defining object initialization and finalization — it’s all in your hands. You should therefore approach class design with the same care that language designers lavish on the design of the language’s built-in types.

Designing good classes is challenging because designing good types is challenging. Good types have a natural syntax, intuitive semantics, and one or more efficient implementations. In C++, a poorly planned class definition can make it impossible to achieve any of these goals. Even the performance characteristics of a class’s member functions may be affected by how they are declared.

How, then, do you design effective classes? First, you must understand the issues you face. Virtually every class requires that you confront the following questions, the answers to which often lead to constraints on your design:

- <strong>How should objects of your new type be created and destroyed?</strong> How this is done influences the design of your class’s constructors and destructor, as well as its memory allocation and deallocation functions (`operator new`, `operator` `new[]`, `operator` `delete`, and `operator` `delete[]` — see Chapter 8), if you write them.

- <strong>How should object initialization differ from object assignment?</strong> The answer to this question determines the behavior of and the differences between your constructors and your assignment operators. It’s important not to confuse initialization with assignment, because they correspond to different function calls (see [Item 4](./item-04.md)).

- <strong>What does it mean for objects of your new type to be passed by value?</strong> Remember, the copy constructor defines how pass-by-value is implemented for a type.

- <strong>What are the restrictions on legal values for your new type?</strong> Usually, only some combinations of values for a class’s data members are valid. Those combinations determine the invariants your class will have to maintain. The invariants determine the error checking you’ll have to do inside your member functions, especially your constructors, assignment operators, and “setter” functions. It may also affect the exceptions your functions throw and, on the off chance you use them, your functions’ exception specifications.

- <strong>Does your new type fit into an inheritance graph?</strong> If you inherit from existing classes, you are constrained by the design of those classes, particularly by whether their functions are virtual or non-virtual (see Items 34 and 36). If you wish to allow other classes to inherit from your class, that affects whether the functions you declare are virtual, especially your destructor (see [Item 7](./item-07.md)).

- <strong>What kind of type conversions are allowed for your new type?</strong> Your type exists in a sea of other types, so should there be conversions between your type and other types? If you wish to allow objects of type `T1` to be <em>implicitly</em> converted into objects of type `T2`, you will want to write either a type conversion function in class `T1` (e.g., `operator T2`) or a non-`explicit` constructor in class `T2` that can be called with a single argument. If you wish to allow <em>explicit</em> conversions only, you’ll want to write functions to perform the conversions, but you’ll need to avoid making them type conversion operators or non-`explicit` constructors that can be called with one argument. (For an example of both implicit and explicit conversion functions, see [Item 15](./item-15.md).)

- <strong>What operators and functions make sense for the new type?</strong> The answer to this question determines which functions you’ll declare for your class. Some functions will be member functions, but some will not (see Items 23, 24, and 46).

- <strong>What standard functions should be disallowed?</strong> Those are the ones you’ll need to declare `private` (see [Item 6](./item-06.md)).

- <strong>Who should have access to the members of your new type?</strong> This question helps you determine which members are public, which are protected, and which are private. It also helps you determine which classes and/or functions should be friends, as well as whether it makes sense to nest one class inside another.

- <strong>What is the “undeclared interface” of your new type?</strong> What kind of guarantees does it offer with respect to performance, exception safety (see [Item 29](./item-29.md)), and resource usage (e.g., locks and dynamic memory)? The guarantees you offer in these areas will impose constraints on your class implementation.

- <strong>How general is your new type?</strong> Perhaps you’re not really defining a new type. Perhaps you’re defining a whole <em>family</em> of types. If so, you don’t want to define a new class, you want to define a new class <em>template</em>.

- <strong>Is a new type really what you need?</strong> If you’re defining a new derived class only so you can add functionality to an existing class, perhaps you’d better achieve your goals by simply defining one or more non-member functions or templates.

These questions are difficult to answer, so defining effective classes can be challenging. Done well, however, user-defined classes in C++ yield types that are at least as good as the built-in types, and that makes all the effort worthwhile.

## Things to Remember

- Class design is type design. Before defining a new type, be sure to consider all the issues discussed in this Item.
