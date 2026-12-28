# 条款 15　在资源管理类中提供对原始资源的访问

Provide access to raw resources in resource-managing classes.

资源管理类（resource-managing classes）很棒。它们是你对抗资源泄漏的堡垒。排除此等泄漏是良好设计系统的根本性质。在一个完美世界中你将倚赖这样的 classes 来处理和资源之间的所有互动，而不是玷污双手直接处理原始资源（raw resources）。但这个世界并不完美。许多 APIs 直接指涉资源，所以除非你发誓（这其实是一种少有实际价值的举动）永不录用这样的 APIs，否则只得绕过资源管理对象（resource-managing objects）直接访问原始资源（raw resources）。

举个例子，[条款 13](./item-13.md) 导入一个观念：使用智能指针如 `auto_ptr` 或 `tr1`::`shared_ptr` 保存 factory 函数如 `createInvestment` 的调用结果：

```cpp
std::tr1::shared_ptr<Investment> pInv(createInvestment());  // 见条款13
```

假设你希望以某个函数处理 `Investment` 对象，像这样：

```cpp
int daysHeld(const Investment *pi);  // 返回投资天数
```

你想要这么调用它：

```cpp
int days = daysHeld(pInv);  // 错误！
```

却通不过编译，因为 `daysHeld` 需要的是 `Investment`&#42;指针，你传给它的却是个类型为 `tr1`::`shared_ptr`&lt;`Investment`&gt; 的对象。

这时候你需要一个函数可将 RAII `class` 对象（本例为 `tr1`::`shared_ptr`）转换为其所内含之原始资源（本例为底部之 `Investment`&#42;）。有两个做法可以达成目标：显式转换和隐式转换。

`tr1`::`shared_ptr` 和 `auto_ptr` 都提供一个 `get` 成员函数，用来执行显式转换，也就是它会返回智能指针内部的原始指针（的复件）：

```cpp
int days = daysHeld(pInv.get());  // 很好，将pInv内的原始指针
                                  // 传给daysHeld
```

就像（几乎）所有智能指针一样，`tr1`::`shared_ptr` 和 `auto_ptr` 也重载了指针取值（pointer dereferencing）操作符（`operator`-&gt; 和 `operator`&#42;），它们允许隐式转换至底部原始指针：

```cpp
class Investment {                                  // investment继承体系的根类
public:
  bool isTaxFree() const;
  ...
};

Investment* createInvestment();                     // factory函数

std::tr1::shared_ptr<Investment>                    // 令tr1::shared_ptr
  pi1(createInvestment());                          // 管理一笔资源。

bool taxable1 = !(pi1->isTaxFree());                // 经由operator->访问资源。
...

std::auto_ptr<Investment> pi2(createInvestment());  // 令auto_ptr
                                                    // 管理一笔资源。

bool taxable2 = !((*pi2).isTaxFree());              // 经由operator*访问资源。
...
```

由于有时候还是必须取得 RAII 对象内的原始资源，某些 RAII `class` 设计者于是联想到“将油脂涂在滑轨上”，做法是提供一个隐式转换函数。考虑下面这个用于字体的 RAII `class`（对 CAPI 而言字体是一种原生数据结构）：

```cpp
FontHandle getFont();  // 这是个CAPI。为求简化暂略参数。
void releaseFont(FontHandle fh);  // 来自同一组CAPI
class Font {                      // RAIIclass
public:
  explicit Font(FontHandle fh)    // 获得资源；
  : f(fh)                         // 采用pass-by-value,
  {}                              // 因为CAPI这样做。

  ~Font() { releaseFont(f); }     // 释放资源

  ...

private:
  FontHandle f;                   // 原始（raw）字体资源
};
```

假设有大量与字体相关的 CAPI，它们处理的是 FontHandles，那么“将 `Font` 对象转换为 `FontHandle`”会是一种很频繁的需求。`Font` `class` 可为此提供一个显式转换函数，像 `get` 那样：

```cpp
class Font {
public:
  ...
  FontHandle get() const { return f; }  // 显式转换函数
  ...
};
```

不幸的是这使得客户每当想要使用 API 时就必须调用 `get`：

```cpp
void changeFontSize(FontHandle f, int newSize);  // CAPI

Font f(getFont());
int newFontSize;

...

changeFontSize(f.get(), newFontSize);            // 明白地将Font转换为FontHandle
```

某些程序员可能会认为，如此这般地到处要求显式转换，足以使人们倒尽胃口，不再愿意使用这个 `class`，从而增加了泄漏字体的可能性，而 `Font` `class` 的主要设计目的就是为了防止资源（字体）泄漏。

另一个办法是令 `Font` 提供隐式转换函数，转型为 `FontHandle`：

```cpp
class Font {
public:
  ...
  operator FontHandle() const  // 隐式转换函数
  { return f; }
  ...
};
```

这使得客户调用 CAPI 时比较轻松且自然：

```cpp
Font f(getFont());
int newFontSize;
...
changeFontSize(f, newFontSize);     // 将 Font 隐式转换为 FontHandle
```

但是这个隐式转换会增加错误发生机会。例如客户可能会在需要 `Font` 时意外创建-一个 `FontHandle`：

```cpp
Font f1(getFont());

...

FontHandle f2 = f1;  // 喔欧！原意是要拷贝一个Font对象，
                     // 却反而将f1隐式转换为其底部的FontHandle
                     // 然后才复制它。
```

以上程序有个 `FontHandle` 由 `Font` 对象 `f1` 管理，但那个 `FontHandle` 也可通过直接使用 `f2` 取得。那几乎不会有好下场。例如当 `f1` 被销毁，字体被释放，而 `f2` 因此成为“虚吊的”（dangle）。

是否该提供一个显式转换函数（例如 `get` 成员函数）将 RAII `class` 转换为其底部资源，或是应该提供隐式转换，答案主要取决于 RAII `class` 被设计执行的特定工作，以及它被使用的情况。最佳设计很可能是坚持[条款 18](./item-18.md) 的忠告：“让接口容易被正确使用，不易被误用”。通常显式转换函数如 `get` 是比较受欢迎的路子，因为它将“非故意之类型转换”的可能性最小化了。然而有时候，隐式类型转换所带来的“自然用法”也会引发天秤倾斜。

你的内心也可能认为，RAII `class` 内的那个返回原始资源的函数，与“封装”发生矛盾。那是真的，但一般而言它谈不上是什么设计灾难。RAII classes 并不是为了封装某物而存在；它们的存在是为了确保一个特殊行为一一资源释放一会发生。如果一定要，当然也可以在这基本功能之上再加一层资源封装，但那并非必要。此外也有某些 RAII classes 结合十分松散的底层资源封装，藉以获得真正的封装实现。例如 `tr1`::`shared_ptr` 将它的所有引用计数机构封装了起来，但还是让外界很容易访问其所内含的原始指针。就像多数设计良好的 classes 一样，它隐藏了客户不需要看的部分，但备妥客户需要的所有东西。

## 请记住

- APIs 往往要求访问原始资源（raw resources），所以每一个 RAII `class` 应该提供一个“取得其所管理之资源”的办法。

- 对原始资源的访问可能经由显式转换或隐式转换。一般而言显式转换比较安全，但隐式转换对客户比较方便。
