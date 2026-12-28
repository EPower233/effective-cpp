# 条款 33　避免遮掩继承而来的名称

Avoid hiding inherited names.

关于“名称”，莎士比亚说过这样一句话：“名称是什么呢？”他问，“一朵玫瑰叫任何名字还是一样芬芳。”吟游诗人也写过这样的话：“偷了我的好名字的人呀……害我变得好可怜。”完全正确。这把我们引到了 C++“继承而来的名称”。

这个题材和继承其实无关，而是和作用域（scopes）有关。我们都知道在诸如这般的代码中：

```cpp
int x;            // global变量

void someFunc()
{
  double x;       // local变量

  std::cin >> x;  // 读一个新值赋予local变量x
}
```

这个读取数据的语句指涉的是 local 变量 x，而不是 global 变量 x，因为内层作用域的名称会遮掩（遮蔽）外围作用域的名称。我们可以这样看本例的作用域形势：

<div id="fig-zh-item-33-zh-p0187" class="book-figure">

![全局作用域与 someFunc 的局部作用域](/figures/effective-cpp/zh/zh-p0187.svg)

</div>

当编译器处于 `someFunc` 的作用域内并遭遇名称 x 时，它在 local 作用域内查找是否有什么东西带着这个名称。如果找到就不再找其他作用域。本例的 `someFunc` 的 x 是 `double` 类型而 global x 是 `int` 类型，但那不要紧。C++ 的名称遮掩规则（`name`-hiding rules）所做的唯一事情就是：遮掩名称。至于名称是否应和相同或不同的类型，并不重要。本例中一个名为 x 的 `double` 遮掩了一个名为 x 的 `int`。

现在导入继承。我们知道，当位于一个 derived `class` 成员函数内指涉（refer to）base `class` 内的某物（也许是个成员函数、`typedef`、或成员变量）时，编译器可以找出我们所指涉的东西，因为 derived classes 继承了声明于 base classes 内的所有东西。实际运作方式是，derived `class` 作用域被嵌套在 base `class` 作用域内，像这样：

<div id="fig-zh-item-33-zh-p0188" class="book-figure">

![Base 和 Derived 的作用域及代码](/figures/effective-cpp/zh/zh-p0188.svg)

</div>

```cpp
class Base {
private:
  int x;

public:
  virtual void mf1() = 0;
  virtual void mf2();
  void mf3();
  ...
};

class Derived: public Base {
public:
  virtual void mf1();
  void mf4();
  ...
};
```

此例内含一组混合了 `public` 和 `private` 名称，以及一组成员变量和成员函数名称。这些成员函数包括 pure `virtual`,impure `virtual` 和 non-virtual 三种，这是为了强调我们谈的是名称，和其他无关。这个例子也可以加入各种名称类型，例如 enums，nested classes 和 typedefs。整个讨论中唯一重要的是这些东西的名称，至于这些东西是什么并不重要。本例使用单一继承，然而一旦了解单一继承下发生的事，很容易就可以推想 C++ 在多重继承下的行为。

假设 derived `class` 内的 `mf4` 的实现码部分像这样：

```cpp
void Derived::mf4()
{
  ...
  mf2();
  ...
}
```

当编译器看到这里使用名称 `mf2`，必须估算它指涉（refer to）什么东西。编译器的做法是查找各作用域，看看有没有某个名为 `mf2` 的声明式。首先查找 local 作用域（也就是 `mf4` 覆盖的作用域），在那儿没找到任何东西名为 `mf2`。于是查找其外围作用域，也就是 `class` `Derived` 覆盖的作用域。还是没找到任何东西名为 `mf2`，于是再往外围移动，本例为 base `class`。在那儿编译器找到一个名为 `mf2` 的东西了，于是停止查找。如果 `Base` 内还是没有 `mf2`，查找动作便继续下去，首先找内含 `Base` 的那个 `namespace`(s）的作用域（如果有的话），最后往 global 作用域找去。

刚才我描述的程序虽然精确，但范围不够广。我们的目标并不是为了知道撰写编译器必须实践的名称查找规则，而是希望知道足够的信息，用以避免发生让人不快的惊讶。对于后者，现在我们有了丰富的信息。

再次考虑前一个例子，这次让我们重载 `mf1` 和 `mf3`，并且添加一个新版 `mf3` 到 `Derived` 去。如[条款 36](./item-36.md) 所说，这里发生的事情是：`Derived` 重载了 `mf3`，那是一个继承而来的 non-virtual 函数。这会使整个设计立刻显得疑云重重，但为了充分认识继承体系内的“名称可视性”，我们暂时安之若素。

<div id="fig-zh-item-33-zh-p0189" class="book-figure">

![Derived 的同名成员遮掩基类成员](/figures/effective-cpp/zh/zh-p0189.svg)

</div>

```cpp
class Base {
private:
  int x;

public:
  virtual void mf1() = 0;
  virtual void mf1(int);

  virtual void mf2();

  void mf3();
  void mf3(double);
  ...
};

class Derived: public Base {
public:
  virtual void mf1();
  void mf3();
  void mf4();
  ...
};
```

这段代码带来的行为会让每一位第一次面对它的 C++ 程序员大吃一惊。以作用域为基础的“名称遮掩规则”并没有改变，因此 base `class` 内所有名为 `mf1` 和 `mf3` 的函数都被 derived `class` 内的 `mf1` 和 `mf3` 函数遮掩掉了。从名称查找观点来看，`Base`::`mf1` 和 `Base`::`mf3` 不再被 `Derived` 继承！

```cpp
Derived d;
int x;

...

d.mf1();   // 没问题，调用Derived：：mf1
d.mf1(x);  // 错误！因为Derived：:mf1遮掩了Base：:mf1
d.mf2();   // 没问题，调用Base：：mf2

d.mf3();   // 没问题，调用Derived：：mf3
d.mf3(x);  // 错误！因为Derived：：mf3遮掩了Base：:mf3
```

如你所见，上述规则都适用，即使 base classes 和 derived classes 内的函数有不同的参数类型也适用，而且不论函数是 `virtual` 或 non-virtual 一体适用。这和本条款一开始展示的道理相同，当时函数 `someFunc` 内的 `double` x 遮掩了 global 作用域内的 intx，如今 `Derived` 内的函数 `mf3` 遮掩了一个名为 `mf3` 但类型不同的 `Base` 函数。

这些行为背后的基本理由是为了防止你在程序库或应用框架（application framework）内建立新的 derived `class` 时附带地从疏远的 base classes 继承重载函数。不幸的是你通常会想继承重载函数。实际上如果你正在使用 `public` 继承而又不继承那些重载函数，就是违反 base 和 derived classes 之间的 is-a 关系，而[条款 32](./item-32.md) 说过 is-a 是 `public` 继承的基石。因此你几乎总会想要推翻（`override`）C++ 对“继承而来的名称”的缺省遮掩行为。

你可以使用 `using` 声明式达成目标：

<div id="fig-zh-item-33-zh-p0190" class="book-figure">

![使用 using 声明引入基类成员](/figures/effective-cpp/zh/zh-p0190.svg)

</div>

```cpp
class Base {
private:
  int x;

public:
  virtual void mf1() = 0;
  virtual void mf1(int);

  virtual void mf2();

  void mf3();
  void mf3(double);
  ...
};

class Derived: public Base {
public:
  using Base::mf1;      // 让 Base class 内名为 mf1 和 mf3 的所有东西
  using Base::mf3;      // 在 Derived 作用域内都可见（并且 public）

  virtual void mf1();
  void mf3();
  void mf4();
  ...
};
```

现在，继承机制将一如往昔地运作：

```cpp
Derived d;
int x;

...

d.mf1();   // 仍然没问题，仍然调用Derived：：mf1
d.mf1(x);  // 现在没问题了，调用Base：：mf1
d.mf2();   // 仍然没问题，仍然调用Base：：mf2

d.mf3();   // 没问题，调用Derived:：mf3
d.mf3(x);  // 现在没问题了，调用Base：：mf3
```

这意味如果你继承 base `class` 并加上重载函数，而你又希望重新定义或覆写（推翻）其中一部分，那么你必须为那些原本会被遮掩的每个名称引入一个 `using` 声明式，否则某些你希望继承的名称会被遮掩。

有时候你并不想继承 base classes 的所有函数，这是可以理解的。在 `public` 继承下，这绝对不可能发生，因为它违反了 `public` 继承所暗示的“base 和 derived classes 之间的 is-a 关系”。（这也就是为什么上述 `using` 声明式被放在 derived `class` 的 `public` 区域的原因：base `class` 内的 `public` 名称在 publicly derived `class` 内也应该是 `public`。）然而在 `private` 继承之下（见[条款 39](./item-39.md)）它却可能是有意义的。例如假设 `Derived` 以 `private` 形式继承 `Base`，而 `Derived` 唯一想继承的 `mf1` 是那个无参数版本。`using` 声明式在这里派不上用场，因为 `using` 声明式会令继承而来的某给定名称之所有同名函数在 derived `class` 中都可见。不，我们需要不同的技术，即一个简单的转交函数（forwarding function）：

```cpp
class Base {
public:
  virtual void mf1() = 0;
  virtual void mf1(int);
  ...                      // 与前同
};

class Derived: private Base {
public:
  virtual void mf1()       // 转交函数（forwarding function）；
  { Base::mf1(); }         // 暗自成为 inline（见条款 30）
  ...
};

...
Derived d;
int x;
d.mf1();                   // 很好，调用的是 Derived::mf1
d.mf1(x);                  // 错误！Base::mf1() 被遮掩了
```

`inline` 转交函数（forwarding `function`）的另一个用途是为那些不支持 `using` 声明式（注：这并非正确行为）的老旧编译器另辟一条新路，将继承而得的名称汇入 derived `class` 作用域内。

这就是继承和名称遮掩的完整故事。但是当继承结合 templates，我们又将面对“继承名称被遮掩”的一个全然不同的形式。关于“以角括号定界”的所有东西，详见[条款 43](./item-43.md)。

## 请记住

- derived classes 内的名称会遮掩 base classes 内的名称。在 `public` 继承下从来没有人希望如此。

- 为了让被遮掩的名称再见天日，可使用 `using` 声明式或转交函数（forwarding functions）。
