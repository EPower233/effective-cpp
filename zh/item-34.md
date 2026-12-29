# 条款 34　区分接口继承和实现继承

Differentiate between inheritance of interface and inheritance of implementation.

表面上直截了当的 `public` 继承概念，经过更严密的检查之后，发现它由两部分组成：函数接口（`function` interfaces）继承和函数实现（`function` implementations）继承。这两种继承的差异，很像本书导读所讨论的函数声明与函数定义之间的差异。

身为 `class` 设计者，有时候你会希望 derived classes 只继承成员函数的接口（也就是声明）；有时候你又会希望 derived classes 同时继承函数的接口和实现，但又希望能够覆写（`override`）它们所继承的实现；又有时候你希望 derived classes 同时继承函数的接口和实现，并且不允许覆写任何东西。

为了更好地感觉上述选择之间的差异，让我们考虑一个展现绘图程序中各种几何形状的 `class` 继承体系：

```cpp
class Shape {
public:
  virtual void draw() const = 0;
  virtual void error(const std::string& msg);
  int objectID() const;
  ...
};

class Rectangle: public Shape { ... };
class Ellipse: public Shape { ... };
```

`Shape` 是个抽象 `class`；它的 pure `virtual` 函数 `draw` 使它成为一个抽象 `class`。所以客户不能够创建 `Shape` `class` 的实体，只能创建其 derived classes 的实体。尽管如此，`Shape` 还是强烈影响了所有以 `public` 形式继承它的 derived classes，因为：

- 成员函数的接口总是会被继承。一如[条款 32](./item-32.md) 所说，`public` 继承意味 is-a（是一种），所以对 base `class` 为真的任何事情一定也对其 derived classes 为真。因此如果某个函数可施行于某 `class` 身上，一定也可施行于其 derived classes 身上。

`Shape` `class` 声明了三个函数。第一个是 `draw`，于某个隐喻的视屏中画出当前对象。第二个是 `error`，准备让那些“需要报导某个错误”的成员函数调用。第三个是 `objectID`，返回当前对象的一个独一无二的整数识别码。每个函数的声明方式都不相同：`draw` 是个 pure `virtual` 函数；`error` 是个简朴的（非纯）impurevirtual 函数；`objectID` 是个 non-virtual 函数。这些不同的声明带来什么样的暗示呢？

首先考虑 pure `virtual` 函数 `draw`：

```cpp
class Shape {
public:
  virtual void draw() const = 0;
  ...
};
```

pure `virtual` 函数有两个最突出的特性：它们必须被任何“继承了它们”的具象 `class` 重新声明，而且它们在抽象 `class` 中通常没有定义。把这两个性质摆在一起，你就会明白：

- 声明一个 pure `virtual` 函数的目的是为了让 derived classes 只继承函数接口。

这对 `Shape`::`draw` 函数是再合理不过的事了，因为所有 `Shape` 对象都应该是可绘出的，这是合理的要求。但 `Shape` `class` 无法为此函数提供合理的缺省实现，毕竟椭圆形绘法迥异于矩形绘法。`Shape`::`draw` 的声明式乃是对具象 derived classes 设计者说，“你必须提供一个 `draw` 函数，但我不干涉你怎么实现它。”

令人意外的是，我们竟然可以为 pure `virtual` 函数提供定义。也就是说你可以为 `Shape`::`draw` 供应一份实现代码，C++ 并不会发出怨言，但调用它的唯一途径是“调用时明确指出其 `class` 名称”：

```cpp
Shape *ps = new Shape;       // 错误！Shape是抽象的

Shape *ps1 = new Rectangle;  // 没问题
ps1->draw();                 // 调用Rectangle：：draw

Shape *ps2 = new Ellipse;    // 没问题
ps2->draw();                 // 调用Ellipse：:draw

ps1->Shape::draw();          // 调用shape：:draw

ps2->Shape::draw();          // 调用shape：:draw
```

除了能够帮助你在鸡尾酒派对上留给大师级程序员一个深刻的印象，一般而言这项性质用途有限。但是一如稍后你将看到，它可以实现一种机制，为简朴的（非纯）impurevirtual 函数提供更平常更安全的缺省实现。

简朴的 impurevirtual 函数背后的故事和 pure `virtual` 函数有点不同。一如往常，derived classes 继承其函数接口，但 impurevirtual 函数会提供一份实现代码，derived classes 可能覆写（`override`）它。稍加思索，你就会明白：

- 声明简朴的（非纯）impurevirtual 函数的目的，是让 derived classes 继承该函数的接口和缺省实现。

考虑 `Shape::error` 这个例子：

```cpp
class Shape {
public:
  virtual void error(const std::string& msg);
  ...
};
```

其接口表示，每个 `class` 都必须支持一个“当遇上错误时可调用”的函数，但每个 `class` 可自由处理错误。如果某个 `class` 不想针对错误做出任何特殊行为，它可以退回到 `Shape` `class` 提供的缺省错误处理行为。也就是说 `Shape`::`error` 的声明式告诉 derived classes 的设计者，“你必须支持一个 `error` 函数，但如果你不想自己写一个，可以使用 `Shape` `class` 提供的缺省版本”。

但是，允许 impurevirtual 函数同时指定函数声明和函数缺省行为，却有可能造成危险。欲探讨原因，让我们考虑 XYZ 航空公司设计的飞机继承体系。该公司只有 A 型和 B 型两种飞机，两者都以相同方式飞行。因此 XYZ 设计出这样的继承体系：

```cpp
class Airport { ... };                    // 用以表现机场
class Airplane {
public:
  virtual void fly(const Airport& destination);
  ...
};

void Airplane::fly(const Airport& destination)
{
  缺省代码，将飞机飞至指定的目的地
}

class ModelA: public Airplane { ... };

class ModelB: public Airplane { ... };
```

为了表示所有飞机都一定能飞，并阐明“不同型飞机原则上需要不同的 `fly` 实现”，`Airplane`::`fly` 被声明为 `virtual`。然而为了避免在 `ModelA` 和 `ModelB` 中撰写相同代码，缺省飞行行为由 `Airplane`::`fly` 提供，它同时被 `ModelA` 和 `ModelB` 继承。

这是个典型的面向对象设计。两个 classes 共享一份相同性质（也就是它们实现 `fly` 的方式），所以共同性质被搬到 base `class` 中，然后被这两个 classes 继承。这个设计突显出共同性质，避免代码重复，并提升未来的强化能力，减缓长期维护所需的成本。所有这些都是面向对象技术如此受到欢迎的原因。XYZ 航空公司应该感到骄傲。

现在，假设 XYZ 盈余大增，决定购买一种新式 C 型飞机。C 型和 A 型以及 B 型有某些不同。更明确地说，它的飞行方式不同。

XYZ 公司的程序员在继承体系中针对 C 型飞机添加了一个 `class`，但由于他们急着让新飞机上线服务，竞忘了重新定义其 `fly` 函数：

```cpp
class ModelC: public Airplane {  // 未声明fly函数

  ...
};
```

然后代码中有一些诸如此类的动作：

```cpp
Airport PDX(...);  // PDX是我家附近的机场

Airplane *pa = new ModelC;

...

pa->fly(PDX);      // 调用Airplane::fly
```

这将酿成大灾难；这个程序试图以 `ModelA` 或 `ModelB` 的飞行方式来飞 `ModelC`。这不是一个可以公开鼓舞旅游信心的行为。

问题不在 `Airplane`::`fly` 有缺省行为，而在于 `ModelC` 在未明白说出“我要”的情况下就继承了该缺省行为。幸运的是我们可以轻易做到“提供缺省实现给 derived classes，但除非它们明白要求否则免谈”。此间技俩在于切断“`virtual` 函数接口”和其“缺省实现”之间的连接。下面是一种做法：

```cpp
class Airplane {
public:
  virtual void fly(const Airport& destination) = 0;

  ...

protected:
  void defaultFly(const Airport& destination);
};

void Airplane::defaultFly(const Airport& destination)
{
  缺省行为，将飞机飞至指定的目的地。
}
```

请注意，`Airplane`::`fly` 已被改为一个 pure `virtual` 函数，只提供飞行接口。其缺省行为也出现在 `Airplane` `class` 中，但此次系以独立函数 `defaultFly` 的姿态出现。若想使用缺省实现（例如 `ModelA` 和 `ModelB`），可以在其 `fly` 函数中对 `defaultFly` 做一个 `inline` 调用（但请注意[条款 30](./item-30.md) 所言，`inline` 函数和 `virtual` 函数之间的交互关系）：

```cpp
class ModelA: public Airplane {
public:
  virtual void fly(const Airport& destination)
  { defaultFly(destination); }

  ...

};

class ModelB: public Airplane {
public:
  virtual void fly(const Airport& destination)
  { defaultFly(destination); }

  ...

};
```

现在 `ModelC` `class` 不可能意外继承不正确的 `fly` 实现代码了，因为 `Airplane` 中的 pure `virtual` 函数迫使 `ModelC` 必须提供自己的 `fly` 版本：

```cpp
class ModelC: public Airplane {
public:
  virtual void fly(const Airport& destination);
  ...
};

void ModelC::fly(const Airport& destination)
{
  将 C 型飞机飞至指定的目的地
}
```

这个方案并非安全无虞，程序员还是可能因为剪贴（copy-and-paste）代码而招来麻烦，但它的确比原先的设计值得倚赖。至于 `Airplane`::`defaultFly`，请注意它现在成了 `protected`，因为它是 `Airplane` 及其 derived classes 的实现细目。乘客应该只在意飞机能不能飞，不在意它们怎么飞。

`Airplane`::`defaultFly` 是个 non-virtual 函数，这一点也很重要。因为没有任何一个 derived `class` 应该重新定义此函数（见[条款 36](./item-36.md)）。如果 `defaultFly` 是 `virtual` 函数，就会出现一个循环问题：万一某些 derived `class` 忘记重新定义 `defaultFly`，会怎样？

有些人反对以不同的函数分别提供接口和缺省实现，像上述的 `fly` 和 `defaultFly` 那样。他们关心因过度雷同的函数名称而引起的 `class` 命名空间污染问题。但是他们也同意，接口和缺省实现应该分开。这个表面上看起来的矛盾该如何解决？唔，我们可以利用“pure `virtual` 函数必须在 derived classes 中重新声明，但它们也可以拥有自己的实现”这一事实。下面便是 `Airplane` 继承体系如何给 pure `virtual` 函数一份定义：

```cpp
class Airplane {
public:
  virtual void fly(const Airport& destination) = 0;
  ...
};

void Airplane::fly(const Airport& destination)   // pure virtual 函数实现
{
  缺省行为，将飞机飞至指定的目的地
}

class ModelA: public Airplane {
public:
  virtual void fly(const Airport& destination)
  { Airplane::fly(destination); }
  ...
};

class ModelB: public Airplane {
public:
  virtual void fly(const Airport& destination)
  { Airplane::fly(destination); }
  ...
};

class ModelC: public Airplane {
public:
  virtual void fly(const Airport& destination);
  ...
};

void ModelC::fly(const Airport& destination)
{
  将 C 型飞机飞至指定的目的地
}
```

这几乎和前一个设计一模一样，只不过 pure `virtual` 函数 `Airplane`::`fly` 替换了独立函数 `Airplane`::`defaultFly`。本质上，现在的 `fly` 被分割为两个基本要素：其声明部分表现的是接口（那是 derived classes 必须使用的），其定义部分则表现出缺省行为（那是 derived classes 可能使用的，但只有在它们明确提出申请时才是）。如果合并 `fly` 和 `defaultFly`，就丧失了“让两个函数享有不同保护级别”的机会：习惯上被设为 `protected` 的函数（`defaultFly`）如今成了 `public`（因为它在 `fly` 之中）。

最后，让我们看看 `Shape` 的 non-virtual 函数 `objectID`：

```cpp
class Shape {
public:
  int objectID() const;
  ...
};
```

如果成员函数是个 non-virtual 函数，意味是它并不打算在 derived classes 中有不同的行为。实际上一个 non-virtual 成员函数所表现的不变性（invariant）凌驾其特异性（specialization），因为它表示不论 derived `class` 变得多么特异化，它的行为都不可以改变。就其自身而言：

- 声明 non-virtual 函数的目的是为了令 derived classes 继承函数的接口及一份强制性实现。

你可以把 `Shape::objectID` 的声明想做是：“每个 `Shape` 对象都有一个用来产生对象识别码的函数；此识别码总是采用相同计算方法，该方法由 `Shape`::`objectID` 的定义式决定，任何 derived `class` 都不应该尝试改变其行为”。由于 non-virtual 函数代表的意义是不变性（invariant）凌驾特异性（specialization），所以它绝不该在 derived `class` 中被重新定义。这也是[条款 36](./item-36.md) 所讨论的一个重点。

pure `virtual` 函数、simple（impure)`virtual` 函数、non-virtual 函数之间的差异，使你得以精确指定你想要 derived classes 继承的东西：只继承接口，或是继承接口和一份缺省实现，或是继承接口和一份强制实现。由于这些不同类型的声明意味根本意义并不相同的事情，当你声明你的成员函数时，必须谨慎选择。如果你确实履行，应该能够避免经验不足的 `class` 设计者最常犯的两个错误。

第一个错误是将所有函数声明为 non-virtual。这使得 derived classes 没有余裕空间进行特化工作。non-virtual 析构函数尤其会带来问题（见[条款 7](./item-07.md)）。当然啦，设计一个并不想成为 base `class` 的 `class` 是绝对合理的，既然这样，将其所有成员函数都声明为 non-virtual 也很适当。但这种声明如果不是忽略了 `virtual` 和 non-virtual 函数之间的差异，就是过度担心 `virtual` 函数的效率成本。实际上任何 `class` 如果打算被用来当做一个 base `class`，都会拥有若干 `virtual` 函数（再次见[条款 7](./item-07.md)）。

如果你关心 `virtual` 函数的成本，请容许我介绍所谓的 80-20 法则（也可见[条款 30](./item-30.md)）。这个法则说，一个典型的程序有 80%的执行时间花费在 20%的代码身上。此一法则十分重要，因为它意味，平均而言你的函数调用中可以有 80%是 `virtual` 而不冲击程序的大体效率。所以当你担心是否有能力负担 `virtual` 函数的成本之前，请先将心力放在那举足轻重的 20%代码上头，它才是真正的关键。

另一个常见错误是将所有成员函数声明为 `virtual`。有时候这样做是正确的，例如[条款 31](./item-31.md) 的 Interface classes。然而这也可能是 `class` 设计者缺乏坚定立场的前兆。某些函数就是不该在 derived `class` 中被重新定义，果真如此你应该将那些函数声明为 non-virtual。没有人有权利妄称你的 `class` 适用于任何人任何事任何物而他们只需花点时间重新定义你的函数就可以享受一切。如果你的不变性（invariant）凌驾特异性（specialization），别害怕说出来。

## 请记住

- 接口继承和实现继承不同。在 `public` 继承之下，derived classes 总是继承 base `class` 的接口。

- pure `virtual` 函数只具体指定接口继承。

- 简朴的（非纯）impurevirtual 函数具体指定接口继承及缺省实现继承。

- non-virtual 函数具体指定接口继承以及强制性实现继承。
