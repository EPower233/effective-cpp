# 条款 31　将文件间的编译依存关系降至最低

Minimize compilation dependencies between files.

假设你对 C++ 程序的某个 `class` 实现文件做了些轻微修改。注意，修改的不是 `class` 接口，而是实现，而且只改 `private` 成分。然后重新建置这个程序，并预计只花数秒就好。毕竟只有一个 `class` 被修改。你按下“Build”按钮或键入 `make`（或其他类似命令），然后大吃一惊，然后感到窘困，因为你意识到整个世界都被重新编译和连接了！当这种事情发生，难道你不气恼吗？

问题出在 C++ 并没有把“将接口从实现中分离”这事做得很好。Class 的定义式不只详细叙述了 `class` 接口，还包括十足的实现细目。例如：

```cpp
class Person {
public:
  Person(const std::string& name, const Date& birthday,
         const Address& addr);
  std::string name() const;
  std::string birthDate() const;
  std::string address() const;
  ...

private:
  std::string theName;  // 实现细目
  Date theBirthDate;    // 实现细目
  Address theAddress;   // 实现细目
};
```

这里的 `class` `Person` 无法通过编译一一如果编译器没有取得其实现代码所用到的 classes `string`,`Date` 和 `Address` 的定义式。这样的定义式通常由 #include 指示符提供，所以 `Person` 定义文件的最上方很可能存在这样的东西：

```cpp
#include <string>
#include "date.h"
#include "address.h"
```

不幸的是，这么-一来便是在 `Person` 定义文件和其含入文件之间形成了一种编译依存关系（compilation dependency）。如果这些头文件中有任何一个被改变，或这些头文件所倚赖的其他头文件有任何改变，那么每一个含入 `Person` `class` 的文件就得重新编译，任何使用 `Person` `class` 的文件也必须重新编译。这样的连串编译依存关系（cascading compilation dependencies）会对许多项目造成难以形容的灾难。

你或许会奇怪，为什么 C++ 坚持将 `class` 的实现细目置于 `class` 定义式中？为什么不这样定义 `Person`，将实现细目分开叙述？

```cpp
namespace std {
  class string;  // 前置声明（不正确，详下）
}

class Date;      // 前置声明
class Address;   // 前置声明

class Person {
public:
  Person(const std::string& name, const Date& birthday,
         const Address& addr);
  std::string name() const;
  std::string birthDate() const;
  std::string address() const;
  ...
};
```

如果可以那么做，`Person` 的客户就只需要在 `Person` 接口被修改过时才重新编译。

这个想法存在两个问题。第一，`string` 不是个 `class`，它是个 `typedef`（定义为 basic&#95;string&lt;`char`&gt;）。因此上述针对 `string` 而做的前置声明并不正确；正确的前置声明比较复杂，因为涉及额外的 templates。然而那并不要紧，因为你本来就不该尝试手工声明一部分标准程序库。你应该仅仅使用适当的 #includes 完成目的。标准头文件不太可能成为编译瓶颈，特别是如果你的建置环境允许你使用预编译头文件（precompiled headers）。如果解析（parsing）标准头文件真的是个问题，你可能需要改变你的接口设计，避免使用标准程序库中“引发不受欢迎之 #includes”那一部分。

关于“前置声明每一件东西”的第二个（同时也是比较重要的）困难是，编译器必须在编译期间知道对象的大小。考虑这个：

```cpp
int main()
{
  int x;               // 定义一个int

  Person p( params );  // 定义一个Person
  ...
}
```

当编译器看到 x 的定义式，它知道必须分配多少内存（通常位于 `stack` 内）才够持有一个 `int`。没问题，每个编译器都知道一个 `int` 有多大。当编译器看到 p 的定义式，它也知道必须分配足够空间以放置一个 `Person`，但它如何知道一个 `Person` 对象有多大呢？编译器获得这项信息的唯一办法就是询问 `class` 定义式。然而如果 `class` 定义式可以合法地不列出实现细目，编译器如何知道该分配多少空间？

此问题在 Smalltalk，Java 等语言上并不存在，因为当我们以那种语言定义对象时，编译器只分配足够空间给一个指针（用以指向该对象）使用。也就是说它们将上述代码视同这样子：

```cpp
int main()
{
  int x;      // 定义个int

  Person *p;  // 定义一个指针指向Person对象
  ...
}
```

）这当然也是合法的 C++ 代码，所以你也可以自己玩玩“将对象实现细目隐藏于一个指针背后”的游戏。针对 `Person` 我们可以这样做：把 `Person` 分割为两个 classes，一个只提供接口，另一个负责实现该接口。如果负责实现的那个所谓 implementation `class` 取名为 `PersonImpl`，`Person` 将定义如下：

```cpp
#include <string>                          // 标准程序库组件不该被前置声明。

#include <memory>                          // 此乃为了tr1：:shared_ptr而含入；详后。

class PersonImpl;                          // Person实现类的前置声明。

class Date;                                // Person接口用到的classes的前置声明。
class Address;

class Person {
public:
  Person(const std::string& name, const Date& birthday,
         const Address& addr);
  std::string name() const;
  std::string birthDate() const;
  std::string address() const;
  ...

private:
  std::tr1::shared_ptr<PersonImpl> pImpl;  // 指针，指向实现物；
                                           // std::tr1::shared_ptr见条款13.
};
```

在这里，`main` `class`（`Person`）只内含一个指针成员（这里使用 `tr1`::`shared_ptr`，见[条款 13](./item-13.md)），指向其实现类（`PersonImpl`）。这般设计常被称为 pimpl idiom（pimpl 是“pointer to implementation"的缩写）。这种 classes 内的指针名称往往就是 `pImpl`，就像上面代码那样。

这样的设计之下，`Person` 的客户就完全与 Dates,Addresses 以及 Persons 的实现细目分离了。那些 classes 的任何实现修改都不需要 `Person` 客户端重新编译。此外由于客户无法看到 `Person` 的实现细目，也就不可能写出什么“取决于那些细目”的代码。这真正是“接口与实现分离”！

这个分离的关键在于以“声明的依存性”替换“定义的依存性”，那正是编译依存性最小化的本质：现实中让头文件尽可能自我满足，万一做不到，则让它与其他文件内的声明式（而非定义式）相依。其他每一件事都源自于这个简单的设计策略：

- 如果使用 object references 或 object pointers 可以完成任务，就不要使用 object s。你可以只靠一个类型声明式就定义出指向该类型的 references 和 pointers；但如果定义某类型的 object s，就需要用到该类型的定义式。

- 如果能够，尽量以 `class` 声明式替换 `class` 定义式。注意，当你声明一个函数而它用到某个 `class` 时，你并不需要该 `class` 的定义；纵使函数以 by `value` 方式传递该类型的参数（或返回值）亦然：

```cpp
class Date;                        // class 声明式。
Date today();                      // 没问题 — 这里并不需要
void clearAppointments(Date d);    // Date 的定义式。
```

当然，pass-by-value 一般而言是个糟糕的主意（见[条款 20](./item-20.md)），但如果你发现因为某种因素被迫使用它，并不能够就此为“非必要之编译依存关系”导入正当性。

声明 `today` 函数和 `clearAppointments` 函数而无需定义 `Date`，这种能力可能会令你惊讶，但它并不是真的那么神奇。一旦任何人调用那些函数，调用之前 `Date` 定义式一定得先曝光才行。那么或许你会纳闷，何必费心声明一个没人调用的函数呢？嗯，并非没人调用，而是并非每个人都调用。假设你有一个函数库内含数百个函数声明，不太可能每个客户叫遍每一个函数。如果能够将“提供 `class` 定义式”（通过 #include 完成）的义务从“函数声明所在”之头文件移转到“内含函数调用”之客户文件，便可将“并非真正必要之类型定义”与客户端之间的编译依存性去除掉。

- 为声明式和定义式提供不同的头文件。为了促进严守上述准则，需要两个头文件，一个用于声明式，一个用于定义式。当然，这些文件必须保持一致性，如果有个声明式被改变了，两个文件都得改变。因此程序库客户应该总是 #include 一个声明文件而非前置声明若干函数，程序库作者也应该提供这两个头文件。举个例子，`Date` 的客户如果希望声明 `today` 和 `clearAppointments`，他们不该像先前那样以手工方式前置声明 `Date`，而是应该 #include 适当的、内含声明式的头文件：

```cpp
  #include "datefwd.h"  // 这个头文件内声明（但未定义）classDate。

  Date today();         // 同前。
  void clearAppointments(Date d);
```

只含声明式的那个头文件名为"datefwd.h"，命名方式取法 C++ 标准程序库头文件（见[条款 54](./item-54.md)）的&lt;iosfwd&gt;。&lt;iosfwd&gt; 内含 iostream 各组件的声明式，其对应定义则分布在若干不同的头文件内，包括&lt;sstream&gt;，&lt;streambuf&gt;，&lt;fstream&gt; 和&lt;iostream&gt;。

&lt;iosfwd&gt; 深具启发意义的另一个原因是，它分外彰显“本条款适用于 templates 也适用于 non-templates”。虽然[条款 30](./item-30.md) 说过，在许多建置环境（build environments）中 `template` 定义式通常被置于头文件内，但也有某些建置环境允许 `template` 定义式放在“非头文件”内，这么一来就可以将“只含声明式”的头文件提供给 templates。&lt;iosfwd&gt; 就是这样一份头文件。

C++ 也提供关键字 `export`，允许将 `template` 声明式和 `template` 定义式分割于不同的文件内。不幸的是支持这个关键字的编译器目前非常少，因此现实中使用这个关键字的经验也非常少。目前若要评论 `export` 在高效 C++ 编程中扮演什么角色，恐怕言之过早。

像 `Person` 这样使用 pimpl idiom 的 classes，往往被称为 Handle classes。也许你会纳闷，这样的 classes 如何真正做点事情。办法之一是将它们的所有函数转交给相应的实现类（implementation classes）并由后者完成实际工作。例如下面是 `Person` 两个成员函数的实现：

```cpp
#include "Person.h"  // 我们正在实现Personclass，
                     // 所以必须#include其class定义式。
#include "PersonImpl.h"  // 我们也必须#includePersonImpl的
                         // class定义式，否则无法调用其成员函数；
                         // 注意，PersonImpl有着和Person
                         // 完全相同的成员函数，两者接口完全相同。

Person::Person(const std::string& name, const Date& birthday,
              const Address& addr)
: pImpl(new PersonImpl(name, birthday, addr))
{}

std::string Person::name() const
{
  return pImpl->name();
}
```

请注意，`Person` 构造函数以 `new`（见[条款 16](./item-16.md)）调用 `PersonImpl` 构造函数，以及 `Person`::`name` 函数内调用 `PersonImpl`::`name`。这是重要的，让 `Person` 变成一个 Handle `class` 并不会改变它做的事，只会改变它做事的方法。

另一个制作 Handle `class` 的办法是，令 `Person` 成为一种特殊的 abstract base `class`（抽象基类），称为 Interface `class`。这种 `class` 的目的是详细一一描述 derived classes 的接口（见[条款 34](./item-34.md)），因此它通常不带成员变量，也没有构造函数，只有一个 `virtual` 析构函数（见[条款 7](./item-07.md)）以及一组 pure `virtual` 函数，用来叙述整个接口。

Interface classes 类似 Java 和.NET 的 Interfaces，但 C++ 的 Interface classes 并不需要负担 Java 和.NET 的 Interface 所需负担的责任。举个例子，Java 和.NET 都不允许在 Interfaces 内实现成员变量或成员函数，但 C++ 不禁止这两样东西。C++ 这种更为巨大的弹性有其用途，因为一如[条款 36](./item-36.md) 所言，“non-virtual 函数的实现”对继承体系内所有 classes 都应该相同，所以将此等函数实现为 Interface `class`（其中写有相应声明）的一部分也是合理的。

一个针对 `Person` 而写的 Interface `class` 或许看起来像这样：

```cpp
class Person {
public:
  virtual ~Person();

  virtual std::string name() const = 0;
  virtual std::string birthDate() const = 0;
  virtual std::string address() const = 0;
  ...
};
```

这个 `class` 的客户必须以 `Person` 的 pointers 和 references 来撰写应用程序，因为它不可能针对“内含 pure `virtual` 函数”的 `Person` classes 具现出实体。（然而却有可能对派生自 `Person` 的 classes 具现出实体，详下。）就像 Handle classes 的客户一样，除非 Interface `class` 的接口被修改否则其客户不需重新编译。

Interface `class` 的客户必须有办法为这种 `class` 创建新对象。他们通常调用一个特殊函数，此函数扮演“真正将被具现化”的那个 derived classes 的构造函数角色。这样的函数通常称为 factory（工厂）函数（见[条款 13](./item-13.md)）或 `virtual` 构造函数。它们返回指针（或更为可取的智能指针，见[条款 18](./item-18.md)），指向动态分配所得对象，而该对象支持 Interface `class` 的接口。这样的函数又往往在 Interface `class` 内被声明为 `static`:

```cpp
class Person {
public:
  ...

  static std::tr1::shared_ptr<Person>  // 返回一个tr1::shared_ptr，指向
    create(const std::string& name,    // 一个新的Person，并以给定之参数
           const Date& birthday,       // 初始化。条款18告诉你
           const Address& addr);       // 为什么返回的是trl：：sharedptr
  ...
};
```

客户会这样使用它们：

```cpp
std::string name;
Date dateOfBirth;
Address address;
...
// 创建一个对象，支持 Person 接口
std::tr1::shared_ptr<Person> pp(Person::create(name, dateOfBirth,
                                               address));
...
std::cout << pp->name()              // 通过 Person 的接口使用这个对象
          << " was born on "
          << pp->birthDate()
          << " and now lives at "
          << pp->address();
...                                  // 当 pp 离开作用域，
                                     // 对象会被自动删除，
                                     // 见条款 13。
```

当然，支持 Interface `class` 接口的那个具象类（concrete classes）必须被定义出来，而且真正的构造函数必须被调用。一切都在 `virtual` 构造函数实现码所在的文件内秘密发生。假设 Interface `class` `Person` 有个具象的 derived `class` `RealPerson`，后者提供继承而来的 `virtual` 函数的实现：

```cpp
class RealPerson: public Person {
public:
  RealPerson(const std::string& name, const Date& birthday,
             const Address& addr)
  : theName(name), theBirthDate(birthday), theAddress(addr)
  {}

  virtual ~RealPerson() {}

  std::string name() const;       // 这些函数的实现码并不显示于此，
  std::string birthDate() const;  // 但它们很容易想象。
  std::string address() const;

private:
  std::string theName;
  Date theBirthDate;
  Address theAddress;
};
```

有了 `RealPerson` 之后，写出 `Person`::create 就真的一点也不稀奇了：

```cpp
std::tr1::shared_ptr<Person> Person::create(const std::string& name,
                                          const Date& birthday,
                                          const Address& addr)
{
  return std::tr1::shared_ptr<Person>(new RealPerson(name, birthday,
                                                     addr));
}
```

一个更现实的 `Person`::create 实现代码会创建不同类型的 derived `class` 对象，取决于诸如额外参数值、读自文件或数据库的数据、环境变量等等。

`RealPerson` 示范实现 Interface `class` 的两个最常见机制之一：从 Interface `class`（`Person`）继承接口规格，然后实现出接口所覆盖的函数。Interface `class` 的第二个实现法涉及多重继承，那是[条款 40](./item-40.md) 探索的主题。

Handle classes 和 Interface classes 解除了接口和实现之间的耦合关系，从而降低文件间的编译依存性（compilation dependencies）。如果你是犬儒学派（译注：犬儒学派希望过一种符合自然的简朴生活，槟弃一切社会习俗和人为引导的种种欲望），我知道你正等着我有义务给出的旁注。“所有这些戏法得付出多少代价？”你咕着。答案是计算器科学中通常需要付出的那些：它使你在运行期丧失若干速度，又让你为每个对象超额付出若干内存。

在 Handle classes 身上，成员函数必须通过 implementation pointer 取得对象数据。那会为每一次访问增加一层间接性。而每一个对象消耗的内存数量必须增加 implementation pointer 的大小。最后，implementation pointer 必须初始化（在 Handle `class` 构造函数内），指向一个动态分配得来的 implementation object，所以你将蒙受因动态内存分配（及其后的释放动作）而来的额外开销，以及遭遇 `bad_alloc` 异常（内存不足）的可能性。

至于 Interface classes，由于每个函数都是 `virtual`，所以你必须为每次函数调用付出一个间接跳跃（indirect jump）成本（见[条款 7](./item-07.md)）。此外 Interface `class` 派生的对象必须内含一个 `vptr`（`virtual` table pointer，再次见[条款 7](./item-07.md)），这个指针可能会增加存放对象所需的内存数量一实际取决于这个对象除了 Interface `class` 之外是否还有其他 `virtual` 函数来源。

最后，不论 Handle classes 或 Interface classes，一旦脱离 `inline` 函数都无法有太大作为。[条款 30](./item-30.md) 解释过为什么函数本体为了被 inlined 必须（很典型地）置于头文件内，但 Handle classes 和 Interface classes 正是特别被设计用来隐藏实现细节如函数本体。

然而，如果只因为若干额外成本便不考虑 Handle classes 和 Interface classes，将是严重的错误。Virtual 函数不也带来成本吗？你并不会想要弃绝它们对不对？（如果是的话，那你读错书了。）你应该考虑以渐进方式使用这些技术。在程序发展过程中使用 Handle classes 和 Interface classes 以求实现码有所变化时对其客户带来最小冲击。而当它们导致速度和/或大小差异过于重大以至于 classes 之间的耦合相形之下不成为关键时，就以具象类（concrete classes）替换 Handle classes 和 Interface classes。

## 请记住

- 支持“编译依存性最小化”的一-般构想是：相依于声明式，不要相依于定义式。基于此构想的两个手段是 Handle classes 和 Interface classes。

- 程序库头文件应该以“完全且仅有声明式”（full and declaration-only forms）的形式存在。这种做法不论是否涉及 templates 都适用。
