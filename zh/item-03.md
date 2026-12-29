# 条款 03　尽可能使用 const

Use const whenever possible.

`const` 的一件奇妙事情是，它允许你指定一个语义约束（也就是指定一个“不该被改动”的对象），而编译器会强制实施这项约束。它允许你告诉编译器和其他程序员某值应该保持不变。只要这（某值保持不变）是事实，你就该确实说出来，因为说出来可以获得编译器的襄助，确保这条约束不被违反。

关键字 `const` 多才多艺。你可以用它在 classes 外部修饰 global 或 `namespace`（见[条款 2](./item-02.md)）作用域中的常量，或修饰文件、函数、或区块作用域（block scope）中被声明为 `static` 的对象。你也可以用它修饰 classes 内部的 `static` 和 non-static 成员变量。面对指针，你也可以指出指针自身、指针所指物，或两者都（或都不）是 `const`：

```cpp
char greeting[] = "Hello";
char* p = greeting;               // non-const pointer, non-const data
const char* p = greeting;         // non-const pointer, const data
char* const p = greeting;         // const pointer, non-const data
const char* const p = greeting;   // const pointer, const data
```

`const` 语法虽然变化多端，但并不莫测高深。如果关键字 `const` 出现在星号左边，表示被指物是常量；如果出现在星号右边，表示指针自身是常量；如果出现在星号两边，表示被指物和指针两者都是常量。

如果被指物是常量，有些程序员会将关键字 `const` 写在类型之前，有些人会把它写在类型之后、星号之前。两种写法的意义相同，所以下列两个函数接受的参数类型是一样的：

```cpp
void f1(const Widget *pw);  // f1获得一个指针，指向一个
                            // 常量的（不变的）Widget对象.

void f2(Widget const *pw);  // f2也是
```

两种形式都有人用，你应该试着习惯它们。

STL 迭代器系以指针为根据塑模出来，所以迭代器的作用就像个 T&#42;指针。声明迭代器为 `const` 就像声明指针为 `const` 一样（即声明一个 T&#42;`const` 指针），表示这个迭代器不得指向不同的东西，但它所指的东西的值是可以改动的。如果你希望迭代器所指的东西不可被改动（即希望 STL 模拟一个 constT&#42;指针），你需要的是 `const_iterator`:

```cpp
std::vector<int> vec;
...

const std::vector<int>::iterator iter =   // iter的作用像个T*const
  vec.begin();
*iter = 10;                               // 没问题，改变iter所指物
++iter;                                   // 错误！iter是const

std::vector<int>::const_iterator cIter =  // cIter的作用像个constT*
  vec.begin();
*cIter = 10;                              // 错误！*cIter是const
++cIter;                                  // 没问题，改变cIter。
```

`const` 最具威力的用法是面对函数声明时的应用。在一个函数声明式内，`const` 可以和函数返回值、各参数、函数自身（如果是成员函数）产生关联。

令函数返回一个常量值，往往可以降低因客户错误而造成的意外，而又不至于放弃安全性和高效性。举个例子，考虑有理数（rational numbers，详见[条款 24](./item-24.md)）的 `operator`&#42;声明式：

```cpp
class Rational { ... };
const Rational operator* (const Rational& lhs, const Rational& rhs);
```

许多程序员第一次看到这个声明时不免斜着眼睛说，唔，为什么返回一个 `const` 对象？原因是如果不这样客户就能实现这样的暴行：

```cpp
Rational a, b, c;

...

(a * b) = c;  // 在a*b的成果上调用operator=
```

我不知道为什么会有人想对两个数值的乘积再做一次赋值（assignment），但我知道许多程序员会在无意识中那么做，只因为单纯的打字错误（以及一个可被隐式转换为 `bool` 的类型）：

```cpp
if (a * b = c) ...  // 喔欧，其实是想做一个比较（comparison）动作！
```

如果 a 和 b 都是内置类型，这样的代码直截了当就是不合法。而一个“良好的用户自定义类型”的特征是它们避免无端地与内置类型不兼容（见[条款 18](./item-18.md)），因此允许对两值乘积做赋值动作也就没什么意思了。将 `operator`&#42;的回传值声明为 `const` 可以预防那个“没意思的赋值动作”，这就是该那么做的原因。

至于 `const` 参数，没有什么特别新颗的观念，它们不过就像 local `const` 对象一样，你应该在必要使用它们的时候使用它们。除非你有需要改动参数或 local 对象，否则请将它们声明为 `const`。只不过多打 6 个字符，却可以省下恼人的错误，像是“想要键入‘==却意外键成”的错误，一如稍早所述。

## `const` 成员函数

将 `const` 实施于成员函数的目的，是为了确认该成员函数可作用于 `const` 对象身上。这一类成员函数之所以重要，基于两个理由。第一，它们使 `class` 接口比较容易被理解。这是因为，得知哪个函数可以改动对象内容而哪个函数不行，很是重要。第二，它们使“操作 `const` 对象”成为可能。这对编写高效代码是个关键，因为如[条款 20](./item-20.md) 所言，改善 C++ 程序效率的一个根本办法是以 pass-by-reference-to-const 方式传递对象，而此技术可行的前提是，我们有 `const` 成员函数可用来处理取得（并经修饰而成）的 `const` 对象。

许多人漠视一件事实：两个成员函数如果只是常量性（constness）不同，可以被重载。这实在是一个重要的 C++ 特性。考虑以下 `class`，用来表现一大块文字：

```cpp
class TextBlock {
public:
  ...

  const char& operator[](std::size_t position) const  // operator[]for
  { return text[position]; }                          // const对象.

  char& operator[](std::size_t position)              // operator[]for
  { return text[position]; }                          // non-const对象.

private:
   std::string text;
};
```

`TextBlock` 的 `operator`&#91;&#93;s 可被这么使用：

```cpp
TextBlock tb("Hello");
std::cout << tb[0];   // 调用non-constTextBlock::operator[]
const TextBlock ctb("World");
std::cout << ctb[0];  // 调用constTextBlock::operator[]
```

附带一提，真实程序中 `const` 对象大多用于 passed by pointer-to-const 或 passed by reference-to-const 的传递结果。上述的 `ctb` 例子太过造作，下面这个比较真实：

```cpp
void print(const TextBlock& ctb)  // 此函数中ctb是const
{
  std::cout << ctb[0];            // 调用constTextBlock::operator[]
  ...
}
```

只要重载 `operator`&#91;&#93;并对不同的版本给予不同的返回类型，就可以令 `const` 和 non-const TextBlocks 获得不同的处理：

```cpp
std::cout << tb[0];   // 没问题—读一个non-constTextBlock

tb[0] = 'x';          // 没问题—写一个non-constTextBlock

std::cout << ctb[0];  // 没问题一读一个constTextBlock

ctb[0] = 'x';         // 错误！一写一个constTextBlock
```

注意，上述错误只因 `operator`&#91;&#93;的返回类型以致，至于 `operator`&#91;&#93;调用动作自身没问题。错误起因于企图对一个“由 `const` 版之 `operator`&#91;&#93;返回”的 `const` `char`&施行赋值动作。

也请注意，non-const `operator[]`的返回类型是个 reference to `char`，不是 `char`。如果 `operator`&#91;&#93;只是返回一个 `char`，下面这样的句子就无法通过编译：

```cpp
tb[0] = 'x';
```

那是因为，如果函数的返回类型是个内置类型，那么改动函数返回值从来就不合法。纵使合法，C++ 以 by `value` 返回对象这一事实（见[条款 20](./item-20.md)）意味被改动的其实是 `tb.text[0]`的一个副本，不是 `tb.text[0]`自身，那不会是你想要的行为。

让我们为哲学思辨喊一次暂停。成员函数如果是 `const` 意味什么？这有两个流行概念：bitwise constness（又称 physical constness）和 logical constness。

bitwise `const` 阵营的人相信，成员函数只有在不更改对象之任何成员变量（`static` 除外）时才可以说是 `const`。也就是说它不更改对象内的任何一个 bit。这种论点的好处是很容易侦测违反点：编译器只需寻找成员变量的赋值动作即可。bitwise constness 正是 C++ 对常量性（constness）的定义，因此 `const` 成员函数不可以更改对象内任何 non-static 成员变量。

不幸的是许多成员函数虽然不十足具备 `const` 性质却能通过 bitwise 测试。更具体地说，一个更改了“指针所指物”的成员函数虽然不能算是 `const`，但如果只有指针（而非其所指物）隶属于对象，那么称此函数为 bitwise `const` 不会引发编译器异议。这导致反直观结果。假设我们有一个 `TextBlock`-like `class`，它将数据存储为 `char`&#42;而不是 `string`，因为它需要和一个不认识 `string` 对象的 CAPI 沟通：

```cpp
class CTextBlock {
public:
  ...

  char& operator[](std::size_t position) const  // bitwise const声明,
  { return pText[position]; }                   // 但其实不适当.
private:
  char *pText;
};
```

这个 `class` 不适当地将其 `operator`&#91;&#93;声明为 `const` 成员函数，而该函数却返回一个 reference 指向对象内部值（[条款 28](./item-28.md) 对此有深刻讨论）。假设暂时不管这个事实，请注意，`operator`&#91;&#93;实现代码并不更改 `pText`。于是编译器很开心地为 `operator`&#91;&#93;产出目标码。它是 bitwise `const`，所有编译器都这么认定。但是看看它允许发生什么事：

```cpp
const CTextBlock cctb("Hello");  // 声明一个常量对象。

char *pc = &cctb[0];             // 调用constoperator[]取得一个指针，
                                 // 指向cctb的数据。

*pc = 'J';                       // cctb现在有了"Jello”这样的内容。
```

这其中当然不该有任何错误：你创建一个常量对象并设以某值，而且只对它调用 `const` 成员函数。但你终究还是改变了它的值。

这种情况导出所谓的 logical constness。这一派拥护者主张，一个 `const` 成员函数可以修改它所处理的对象内的某些 bits，但只有在客户端侦测不出的情况下才得如此。例如你的 `CTextBlock` `class` 有可能高速缓存（cache）文本区块的长度以便应付询问：

```cpp
class CTextBlock {
public:
  ...

  std::size_t length() const;

private:
  char *pText;
  std::size_t textLength;             // 最近一次计算的文本区块长度。
  bool lengthIsValid;                 // 目前的长度是否有效。
};

std::size_t CTextBlock::length() const
{
  if (!lengthIsValid) {
    textLength = std::strlen(pText);  // 错误！在const成员函数内
    lengthIsValid = true;             // 不能赋值给textLength
  }                                   // 和lengthIsValid。

  return textLength;
}
```

`length` 的实现当然不是 bitwise `const`，因为 `textLength` 和 `lengthIsValid` 都可能被修改。这两笔数据被修改对 `const` `CTextBlock` 对象而言虽然可接受，但编译器不同意。它们坚持 bitwise constness。怎么办？

解决办法很简单：利用 C++ 的一个与 `const` 相关的摆动场：`mutable`（可变的）。`mutable` 释放掉 non-static 成员变量的 bitwise constness 约束：

```cpp
class CTextBlock {
public:
  ...

  std::size_t length() const;

private:
  char *pText;

  mutable std::size_t textLength;     // 这些成员变量可能总是
  mutable bool lengthIsValid;         // 会被更改，即使在
};                                    // const成员函数内。

std::size_t CTextBlock::length() const
{
  if (!lengthIsValid) {
    textLength = std::strlen(pText);  // 现在，可以这样，
    lengthIsValid = true;             // 也可以这样。
  }

  return textLength;
}
```

## 在 `const` 和 non-const 成员函数中避免重复

对于“bitwise-constness 非我所欲”的问题，`mutable` 是个解决办法，但它不能解决所有的 `const` 相关难题。举个例子，假设 `TextBlock`（和 `CTextBlock`）内的 `operator`&#91;&#93;不单只是返回一个 reference 指向某字符，也执行边界检验（bounds checking）、志记访问信息（loggedaccessinfo.）、甚至可能进行数据完善性检验。把所有这些同时放进 `const` 和 non-const `operator[]`中，导致这样的怪物（暂且不管那将会成为一个“长度颇为可议”的隐喻式 `inline` 函数一—见[条款 30](./item-30.md)）：

```cpp
class TextBlock {
public:
  ...

  const char& operator[](std::size_t position) const  // 边界检验（boundschecking）
                                                      // 志记数据访问（logaccess data）
                                                      // 检验数据完整性（verifydataintegrity）
  {
    ...
    ...
    ...
    return text[position];
  }

  char& operator[](std::size_t position)              // 边界检验（boundschecking）
                                                      // 志记数据访问（logaccessdata）
                                                      // 检验数据完整性（verifydataintegrity）
  {
    ...
    ...
    ...
    return text[position];
  }

private:
   std::string text;
};
```

哎哟！你能说出其中发生的代码重复以及伴随的编译时间、维护、代码膨胀等令人头痛的问题吗？当然啦，将边界检验……等所有代码移到另一个成员函数（往往是个 `private`）并令两个版本的 `operator[]`调用它，是可能的，但你还是重复了一些代码，例如函数调用、两次 `return` 语句等等。

你真正该做的是实现 `operator`&#91;&#93;的机能一次并使用它两次。也就是说，你必须令其中一个调用另一个。这促使我们将常量性转除（casting away constness）。

就一般守则而言，转型（casting）是一个糟糕的想法，我将贡献一整个条款来谈这码事（[条款 27](./item-27.md)），告诉你不要那么做。然而代码重复也不是什么令人愉快的经验。本例中 `const` `operator`&#91;&#93;完全做掉了 non-const 版本该做的一切，唯一的不同是其返回类型多了一个 `const` 资格修饰。这种情况下如果将返回值的 `const` 转除是安全的，因为不论谁调用 non-const `operator[]` 都一定首先有个 non-const 对象，否则就不能够调用 non-const 函数。所以令 non-const `operator`&#91;&#93;调用其 `const` 兄弟是一个避免代码重复的安全做法——即使过程中需要一个转型动作。下面是代码，稍后有更详细的解释：

```cpp
class TextBlock {
public:

  ...

  const char& operator[](std::size_t position) const  // -如既往
  {
    ...
    ...
    ...
    return text[position];
  }

  char& operator[](std::size_t position)              // 现在只调用constop[]
  {
    return
      const_cast<char&>(                              // 将op[]返回值的const转除
        static_cast<const TextBlock&>(*this)          // 为*this加上const
          [position]                                  // 调用constop[]
      );
  }

...

};
```

如你所见，这份代码有两个转型动作，而不是一个。我们打算让 non-const `operator`&#91;&#93;调用其 `const` 兄弟，但 non-const `operator`&#91;&#93;内部若只是单纯调用 `operator[]`，会递归调用自己。那会大概...唔……进行一百万次。为了避免无穷递归，我们必须明确指出调用的是 `const` `operator`&#91;&#93;，但 C++ 缺乏直接的语法可以那么做。因此这里将&#42;`this` 从其原始类型 `TextBlock`&转型为 `const` `TextBlock`&。是的，我们使用转型操作为它加上 `const`！所以这里共有两次转型：第一次用来为&#42;`this` 添加 `const`（这使接下来调用 `operator`&#91;&#93;时得以调用 `const` 版本），第二次则是从 `const` `operator`&#91;&#93;的返回值中移除 `const`。

添加 `const` 的那一次转型强迫进行了一次安全转型（将 non-const 对象转为 `const` 对象），所以我们使用 `static_cast`。移除 `const` 的那个动作只可以藉由 `const_cast` 完成，没有其他选择（就技术而言其实是有的；一个 C-style 转型也行得通，但一如我在[条款 27](./item-27.md) 所说，那种转型很少是正确的执择。如果你不熟悉 `static_cast` 或 `const_cast`，[条款 27](./item-27.md) 提供了一份概要）。

至于其他动作，由于本例调用的是操作符，所以语法有一点点奇特，恐怕无法赢得选美大赛，但却有我们渴望的“避免代码重复”效果，因为它运用 `const` `operator`&#91;&#93;实现出 non-const 版本。为了到达那个目标而写出如此难看的语法是否值得，只有你能决定，但“运用 `const` 成员函数实现出其 non-const 李生兄弟”的技术是值得了解的。

更值得了解的是，反向做法一令 `const` 版本调用 non-const 版本以避免重复一一并不是你该做的事。记住，`const` 成员函数承诺绝不改变其对象的逻辑状态（logical state），non-const 成员函数却没有这般承诺。如果在 `const` 函数内调用 non-const 函数，就是冒了这样的风险：你曾经承诺不改动的那个对象被改动了。这就是为什么“`const` 成员函数调用 non-const 成员函数”是一种错误行为：因为对象有可能因此被改动。实际上若要令这样的代码通过编译，你必须使用一个 `const_cast` 将&#42;`this` 身上的 `const` 性质解放掉，这是乌云罩顶的清晰前兆。反向调用（也就是我们先前使用的那个）才是安全的：non-const 成员函数本来就可以对其对象做任何动作，所以在其中调用一个 `const` 成员函数并不会带来风险。这就是为什么本例以 `static_cast` 作用于&#42;`this` 的原因：这里并不存在 `const` 相关危险。

本条款一开始就提醒你，`const` 是个奇妙且非比寻常的东西。在指针和迭代器身上；在指针、迭代器及 references 指涉的对象身上；在函数参数和返回类型身上；在 local 变量身上；在成员函数身上，林林总总不一而足。`const` 是个威力强大的助手。尽可能使用它。你会对你的作为感到高兴。

## 请记住

- 将某些东西声明为 `const` 可帮助编译器侦测出错误用法。`const` 可被施加于任何作用域内的对象、函数参数、函数返回类型、成员函数本体。

- 编译器强制实施 bitwise constness，但你编写程序时应该使用“概念上的常量性”（conceptual constness）。

- 当 `const` 和 non-const 成员函数有着实质等价的实现时，令 non-const 版本调用 `const` 版本可避免代码重复。
