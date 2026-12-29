# 条款 35　考虑 virtual 函数以外的其他选择

Consider alternatives to virtual functions.

假设你正在写一个视频游戏软件，你打算为游戏内的人物设计一个继承体系。你的游戏属于暴力砍杀类型，剧中人物被伤害或因其他因素而降低健康状态的情况并不罕见。你因此决定提供一个成员函数 `healthValue`，它会返回一个整数，表示人物的健康程度。由于不同的人物可能以不同的方式计算他们的健康指数，将 `healthValue` 声明为 `virtual` 似乎是再明白不过的做法：

```cpp
class GameCharacter {
public:
  virtual int healthValue() const;  // 返回人物的健康指数；
                                    // derivedclasses可重新定义它。
  ...
};
```

`healthValue` 并未被声明为 pure `virtual`，这暗示我们将会有个计算健康指数的缺省算法（见[条款 34](./item-34.md)）。

这的确是再明白不过的设计，但是从某个角度说却反而成了它的弱点。由于这个设计如此明显，你可能因此没有认真考虑其他替代方案。为了帮助你跳脱面向对象设计路上的常轨，让我们考虑其他一些解法。

## 藉由 Non-Virtual Interface 手法实现 Template Method 模式

我们将从一个有趣的思想流派开始，这个流派主张 `virtual` 函数应该几乎总是 `private`。这个流派的拥护者建议，较好的设计是保留 `healthValue` 为 `public` 成员函数，但让它成为 non-virtual，并调用一个 `private` `virtual` 函数（例如 `doHealthValue`）进行实际工作：

```cpp
class GameCharacter {
public:
  int healthValue() const            // derivedclasses不重新定义它，
                                     // 见条款36。
                                     // 做一些事前工作，详下。
  {

    ...

    int retVal = doHealthValue();    // 做真正的工作。
                                     // 做一些事后工作，详下。

    ...

    return retVal;
  }
  ...

private:
  virtual int doHealthValue() const  // derivedclasses可重新定义它。
  {                                  // 缺省算法，计算健康指数。
    ...
  }
};
```

在这段（以及本条款其余的）代码中，我直接在 `class` 定义式内呈现成员函数本体。一如[条款 30](./item-30.md) 所言，那也就让它们全都暗自成了 `inline`。但其实我以这种方式呈现代码只是为了让你比较容易阅读。我所描述的设计与 inlining 其实没有关联，所以请不要认为成员函数在这里被定义于 classes 内有特殊用意。不，它没有。

这一基本设计，也就是“令客户通过 `public` non-virtual 成员函数间接调用 `private` `virtual` 函数”，称为 non-virtual interface（NVI）手法。它是所谓 Template Method 设计模式（与 C++templates 并无关联）的一个独特表现形式。我把这个 non-virtual 函数（`healthValue`）称为 `virtual` 函数的外覆器（wrapper）。

NVI 手法的一个优点隐身在上述代码注释“做一些事前工作”和“做一些事后工作”之中。那些注释用来告诉你当时的代码保证在“`virtual` 函数进行真正工作之前和之后”被调用。这意味外覆器（wrapper）确保得以在一个 `virtual` 函数被调用之前设定好适当场景，并在调用结束之后清理场景。“事前工作”可以包括锁定互斥器（locking a mutex）、制造运转日志记录项（log entry）、验证 `class` 约束条件、验证函数先决条件等等。“事后工作”可以包括互斥器解除锁定（unlocking a mutex）、验证函数的事后条件、再次验证 `class` 约束条件等等。如果你让客户直接调用 `virtual` 函数，就没有任何好办法可以做这些事。

有件事实或许会妨碍你跃跃欲试的心：NVI 手法涉及在 derived classes 内重新定义 `private` `virtual` 函数。啊，重新定义若干个 derived classes 并不调用的函数！这里并不存在矛盾。“重新定义 `virtual` 函数”表示某些事“如何”被完成，“调用 `virtual` 函数”则表示它“何时”被完成。这些事情都是各自独立互不相干的。NVI 手法允许 derived classes 重新定义 `virtual` 函数，从而赋予它们“如何实现机能”的控制能力，但 base `class` 保留诉说“函数何时被调用”的权利。一开始这些听起来似乎诡异，但 C++ 的这种“derived classes 可重新定义继承而来的 `private` `virtual` 函数”的规则完全合情合理。

在 NVI 手法下其实没有必要让 `virtual` 函数一定得是 `private`。某些 `class` 继承体系要求 derived `class` 在 `virtual` 函数的实现内必须调用其 base `class` 的对应兄弟（例如 p.120 的程序），而为了让这样的调用合法，`virtual` 函数必须是 `protected`，不能是 `private`。有时候 `virtual` 函数甚至一定得是 `public`（例如具备多态性质的 base classes 的析构函数一见[条款 7](./item-07.md)），这么一来就不能实施 NVI 手法了。

## 藉由 Function Pointers 实现 Strategy 模式

NVI 手法对 `public` `virtual` 函数而言是一个有趣的替代方案，但从某种设计角度观之，它只比窗饰花样更强一些而已。毕竟我们还是使用 `virtual` 函数来计算每个人物的健康指数。另一个更戏剧性的设计主张“人物健康指数的计算与人物类型无关”，这样的计算完全不需要“人物”这个成分。例如我们可能会要求每个人物的构造函数接受一个指针，指向一个健康计算函数，而我们可以调用该函数进行实际计算：

```cpp
class GameCharacter;  // 前置声明（forwarddeclaration）
                      // 以下函数是计算健康指数的缺省算法。

int defaultHealthCalc(const GameCharacter& gc);

class GameCharacter {
public:
  typedef int (*HealthCalcFunc)(const GameCharacter&);

  explicit GameCharacter(HealthCalcFunc hcf = defaultHealthCalc)
  : healthFunc(hcf)
  {}

  int healthValue() const
  { return healthFunc(*this); }

  ...

private:
  HealthCalcFunc healthFunc;
};
```

这个做法是常见的 Strategy 设计模式的简单应用。拿它和“植基于 `GameCharacter` 继承体系内之 `virtual` 函数”的做法比较，它提供了某些有趣弹性：

- 同一人物类型之不同实体可以有不同的健康计算函数。例如：

```cpp
  class EvilBadGuy: public GameCharacter {
  public:
    explicit EvilBadGuy(HealthCalcFunc hcf = defaultHealthCalc)
    : GameCharacter(hcf)
    { ... }

    ...

  };

  int loseHealthQuickly(const GameCharacter&);  // 健康指数计算函数1
  int loseHealthSlowly(const GameCharacter&);   // 健康指数计算函数2

  EvilBadGuy ebg1(loseHealthQuickly);           // 相同类型的人物搭配
  EvilBadGuy ebg2(loseHealthSlowly);            // 不同的健康计算方式
```

- 某已知人物之健康指数计算函数可在运行期变更。例如 `GameCharacter` 可提供一个成员函数 `setHealthCalculator`，用来替换当前的健康指数计算函数。

换句话说，“健康指数计算函数不再是 `GameCharacter` 继承体系内的成员函数”这一事实意味，这些计算函数并未特别访问“即将被计算健康指数”的那个对象的内部成分。例如 `defaultHealthCalc` 并未访问 `EvilBadGuy` 的 non-public 成分。

如果人物的健康可纯粹根据该人物 `public` 接口得来的信息加以计算，这就没有问题，但如果需要 non-public 信息进行精确计算，就有问题了。实际上任何时候当你将 `class` 内的某个机能（也许取道自某个成员函数）替换为 `class` 外部的某个等价机能（也许取道自某个 non-member non-friend 函数或另一个 `class` 的 non-friend 成员函数），这都是潜在争议点。这个争议将持续至本条款其余篇幅，因为我们即将考虑的所有替代设计也都涉及使用 `GameCharacter` 继承体系外的函数。

一般而言，唯一能够解决“需要以 non-member 函数访问 `class` 的 non-public 成分”的办法就是：弱化 `class` 的封装。例如 `class` 可声明那个 non-member 函数为 friends，或是为其实现的某一部分提供 `public` 访问函数（其他部分则宁可隐藏起来）。运用函数指针替换 `virtual` 函数，其优点（像是“每个对象可各自拥有自己的健康计算函数”和“可在运行期改变计算函数”）是否足以弥补缺点（例如可能必须降低 `GameCharacter` 封装性），是你必须根据每个设计情况的不同而执择的。

## 藉由 `tr1::function` 完成 Strategy 模式

一旦习惯了 templates 以及它们对隐式接口（见[条款 41](./item-41.md)）的使用，基于函数指针的做法看起来便过分苛刻而死板了。为什么要求“健康指数之计算”必须是个函数，而不能是某种“像函数的东西”（例如函数对象）呢？如果一定得是函数，为什么不能够是个成员函数？为什么一定得返回 `int` 而不是任何可被转换为 `int` 的类型呢？

如果我们不再使用函数指针（如前例的 `healthFunc`），而是改用一个类型为 tr1::`function` 的对象，这些约束就全都挥发不见了。就像[条款 54](./item-54.md) 所说，这样的对象可持有（保存）任何可调用物（callable entity，也就是函数指针、函数对象、或成员函数指针），只要其签名式兼容于需求端。以下将刚才的设计改为使用`tr1::function`：

```cpp
class GameCharacter;                            // 如前
int defaultHealthCalc(const GameCharacter& gc);  // 如前
class GameCharacter {
public:
  // HealthCalcFunc 可以是任何“可调用物”（callable entity），可被调用并接受
  // 任何兼容于 GameCharacter 之物，返回任何兼容于 int 的东西。详下。
  typedef std::tr1::function<int (const GameCharacter&)> HealthCalcFunc;
  explicit GameCharacter(HealthCalcFunc hcf = defaultHealthCalc)
  : healthFunc(hcf)
  {}

  int healthValue() const
  { return healthFunc(*this); }

  ...

private:
  HealthCalcFunc healthFunc;
};
```

如你所见，`HealthCalcFunc` 是个 `typedef`，用来表现 tr1::`function` 的某个具现体，意味该具现体的行为像一般的函数指针。现在我们靠近一点瞧瞧 `HealthCalcFunc` 是个什么样的 `typedef`：

```cpp
std::tr1::function<int (const GameCharacter&)>
```

这里我把 `tr1`::`function` 具现体（instantiation）的目标签名式（target signature）以不同颜色强调出来。那个签名代表的函数是“接受一个 reference 指向 `const` `GameCharacter`，并返回 `int`”。这个 tr1::`function` 类型（也就是我们所定义的 `HealthCalcFunc` 类型）产生的对象可以持有（保存）任何与此签名式兼容的可调用物（callable entity）。所谓兼容，意思是这个可调用物的参数可被隐式转换为 `const` `GameCharacter`&，而其返回类型可被隐式转换为 `int`。

和前一个设计（其 `GameCharacter` 持有的是函数指针）比较，这个设计几乎相同。唯一不同的是如今 `GameCharacter` 持有一个 `tr1`::`function` 对象，相当于个指向函数的泛化指针。这个改变如此细小，我总说它没有什么外显影响，除非客户在“指定健康计算函数”这件事上需要更惊人的弹性：

```cpp
short calcHealth(const GameCharacter&);      // 健康计算函数；
                                             // 注意其返回类型为non-int

struct HealthCalculator {                    // 为计算健康而设计的函数对象
  int operator()(const GameCharacter&) const
  { ... }
};

class GameLevel {
public:
  float health(const GameCharacter&) const;  // 成员函数，用以计算健康；
                                             // 注意其non-int返回类型
  ...
};

class EvilBadGuy: public GameCharacter {     // 同前
  ...
};

class EyeCandyCharacter: public GameCharacter {  // 另一个人物类型；
                                                 // 假设其构造函数与
                                                 // EvilBadGuy同
  ...
};

EvilBadGuy ebg1(calcHealth);                     // 人物1，使用某个
                                                 // 函数计算健康指数

EyeCandyCharacter ecc1(HealthCalculator());      // 人物2，使用某个
                                                 // 函数对象计算健康指数

GameLevel currentLevel;
...

EvilBadGuy ebg2(                                 // 人物3，使用某个
  std::tr1::bind(&GameLevel::health,             // 成员函数计算健康指数
               currentLevel,
               _1)                               // 详见以下
);
```

就我个人而言，当我发现 tr1::`function` 允许我们做的事时，非常吃惊。它让我浑身震颤。如果你没有这样的感觉，也许是你早已曾经惊叹 `tr1`::`bind` 所发生的事情。请允许我稍加解释。

首先我要表明，为计算 `ebg2` 的健康指数，应该使用 `GameLevel` `class` 的成员函数 `health`。好，`GameLevel`::`health` 宣称它自己接受一个参数（那是个 reference 指向 `GameCharacter`），但它实际上接受两个参数，因为它也获得一个隐式参数 `GameLevel`，也就是 `this` 所指的那个。然而 GameCharacters 的健康计算函数只接受单一参数：`GameCharacter`（这个对象将被计算出健康指数）。如果我们使用 `GameLevel`::`health` 作为 `ebg2` 的健康计算函数，我们必须以某种方式转换它，使它不再接受两个参数（一个 `GameCharacter` 和一个 `GameLevel`），转而接受单一参数（一个 `GameCharacter`）。在这个例子中我们必然会想要使用 `currentLevel` 作为“`ebg2` 的健康计算函数所需的那个 `GameLevel` 对象”，于是我们将 `currentLevel` 绑定为 `GameLevel` 对象，让它在“每次 `GameLevel`::`health` 被调用以计算 `ebg2` 的健康”时被使用。那正是 tr1::`bind` 的作为：它指出 `ebg2` 的健康计算函数应该总是以 `currentLevel` 作为 `GameLevel` 对象。

我跳过了一大堆细节，像是为什么”&#95;1”意味“当为 `ebg2` 调用 `GameLevel`::`health` 时系以 `currentLevel` 作为 `GameLevel` 对象”。这样的细节不难阐述，但它们会分散我要说的根本重点：若以 tr1::`function` 替换函数指针，吾人将因此允许客户在计算人物健康指数时使用任何兼容的可调用物（callable entity）。如果这还不酷，什么是酷？

## 古典的 Strategy 模式

如果你对设计模式（design patterns）比对 C++ 的酷劲更有兴趣，我告诉你，传统（典型）的 Strategy 做法会将健康计算函数做成一个分离的继承体系中的 `virtual` 成员函数。设计结果看起来像这样：

<div id="fig-zh-item-35-zh-p0207" class="book-figure">

![游戏角色与健康计算策略的继承关系](/figures/effective-cpp/zh/zh-p0207.svg)

</div>

如果你并未精通 UML 符号，别担心，这图只是告诉你 `GameCharacter` 是某个继承体系的根类，体系中的 `EvilBadGuy` 和 `EyeCandyCharacter` 都是 derived classes；`HealthCalcFunc` 是另一个继承体系的根类，体系中的 `SlowHealthLoser` 和 `FastHealthLoser` 都是 derived classes，每一个 `GameCharacter` 对象都内含一个指针，指向一个来自 `HealthCalcFunc` 继承体系的对象。

下面是对应的代码骨干：

```cpp
class GameCharacter;  // 前置声明（forwarddeclaration）

class HealthCalcFunc {
public:
  ...
  virtual int calc(const GameCharacter& gc) const
  { ... }
  ...

};

HealthCalcFunc defaultHealthCalc;

class GameCharacter {
public:
  explicit GameCharacter(HealthCalcFunc *phcf = &defaultHealthCalc)
  : pHealthCalc(phcf)
  {}

  int healthValue() const
  { return pHealthCalc->calc(*this); }

  ...

private:
  HealthCalcFunc *pHealthCalc;
};
```

这个解法的吸引 l 力在于，熟悉标准 Strategy 模式的人很容易辨认它，而且它还提供“将一个既有的健康算法纳入使用”的可能性一—只要为 `HealthCalcFunc` 继承体系添加一个 derived `class` 即可。

## 摘要

本条款的根本忠告是，当你为解决问题而寻找某个设计方法时，不妨考虑 `virtual` 函数的替代方案。下面快速重点复习我们验证过的几个替代方案：

- 使用 non-virtual interface（NVI）手法，那是 Template Method 设计模式的一种特殊形式。它以 `public` non-virtual 成员函数包裹较低访问性（`private` 或 `protected`）的 `virtual` 函数。

- 将 `virtual` 函数替换为“函数指针成员变量”，这是 Strategy 设计模式的一种分解表现形式。

- 以 tr1::`function` 成员变量替换 `virtual` 函数，因而允许使用任何可调用物（callable entity）搭配一个兼容于需求的签名式。这也是 Strategy 设计模式的某种形式。

- 将继承体系内的 `virtual` 函数替换为另一个继承体系内的 `virtual` 函数。这是 Strategy 设计模式的传统实现手法。

以上并未彻底而详尽地列出 `virtual` 函数的所有替换方案，但应该足够让你知道的确有不少替换方案。此外，它们各有其相对的优点和缺点，你应该把它们全部列入考虑。

为避免陷入面向对象设计路上因常规而形成的凹洞中，偶而我们需要对着车轮猛推一把。这个世界还有其他许多道路，值得我们花时间加以研究。

## 请记住

- `virtual` 函数的替代方案包括 NVI 手法及 Strategy 设计模式的多种形式。NVI 手法自身是一个特殊形式的 Template Method 设计模式。

- 将机能从成员函数移到 `class` 外部函数，带来的一个缺点是，非成员函数无法访问 `class` 的 non-public 成员。

- tr1::`function` 对象的行为就像一般函数指针。这样的对象可接纳“与给定之自标签名式（target signature）兼容”的所有可调用物（callable entities）。
