# 条款 46　需要类型转换时请为模板定义非成员函数

Define non-member functions inside templates when type conversions are desired.

[条款 24](./item-24.md) 讨论过为什么惟有 non-member 函数才有能力“在所有实参身上实施隐式类型转换”，该条款并以 `Rational` `class` 的 `operator`&#42;函数为例。我强烈建议你继续看下去之前先让自己熟稔那个例子，因为本条款首先以一个看似无害的改动扩充[条款 24](./item-24.md) 的讨论；本条款将 `Rational` 和 `operator`&#42;模板化了：

```cpp
template<typename T>
class Rational {
public:
  Rational(const T& numerator = 0,     // 条款20告诉你为什么参数以
           const T& denominator = 1);  // passedbyreference方式传递。

  const T numerator() const;           // 条款28告诉你为什么返回值
  const T denominator() const;         // 以passedbyvalue方式传递。
  ...                                  // 条款3告诉你为什么它们是const.

};

template<typename T>
const Rational<T> operator*(const Rational<T>& lhs,
                            const Rational<T>& rhs)
{ ... }
```

就像[条款 24](./item-24.md) 一样，我们希望支持混合式（mixed-mode）算术运算，所以我们希望以下代码顺利通过编译。我们也预期它会，因为它正是[条款 24](./item-24.md) 所列的同一份代码，唯-一不同的是 `Rational` 和 `operator`&#42;如今都成了 templates：

```cpp
Rational<int> oneHalf(1, 2);         // 这个例子米自条款24，
                                     // 唯一不同是Rational改为template。

Rational<int> result = oneHalf * 2;  // 错误！无法通过编译。
```

上述失败给我们的启示是，模板化的 `Rational` 内的某些东西似乎和其 non-template 版本不同。事实的确如此。在[条款 24](./item-24.md) 内，编译器知道我们尝试调用什么函数（就是接受两个 Rationals 参数的那个 `operator`&#42;啦），但这里编译器不知道我们想要调用哪个函数。取而代之的是，它们试图想出什么函数被名为 `operator`&#42;的 `template` 具现化（产生）出来。它们知道它们应该可以具现化某个“名为 `operator`&#42;并接受两个 `Rational`&lt;T&gt; 参数”的函数，但为完成这一具现化行动，必须先算出 T 是什么。问题是它们没有这个能耐。

为了推导 T，它们看了看 `operator`&#42;调用动作中的实参类型。本例中那些类型分别是 `Rational`&lt;`int`&gt;（`oneHalf` 的类型）和 `int`（2 的类型）。每个参数分开考虑。

以 `oneHalf` 进行推导，过程并不困难。`operator`&#42;的第一参数被声明为 `Rational`&lt;T&gt;，而传递给 `operator`&#42;的第一实参（`oneHalf`）的类型是 `Rational`&lt;`int`&gt;，所以 T 一定是 `int`。其他参数的推导则没有这么顺利。`operator`&#42;的第二参数被声明为 `Rational`&lt;T&gt;，但传递给 `operator`&#42;的第二实参（2）类型是 `int`。编译器如何根据这个推算出 T？你或许会期盼编译器使用 `Rational`&lt;`int`&gt; 的 non-explicit 构造函数将 2 转换为 `Rational`&lt;`int`&gt;，进而将 T 推导为 `int`，但它们不那么做，因为在 `template` 实参推导过程中从不将隐式类型转换函数纳入考虑。绝不！这样的转换在函数调用过程中的确被使用，但在能够调用一个函数之前，首先必须知道那个函数存在。而为了知道它，必须先为相关的 `function` `template` 推导出参数类型（然后才可将适当的函数具现化出来）。然而 `template` 实参推导过程中并不考虑采纳“通过构造函数而发生的”隐式类型转换。[条款 24](./item-24.md) 不涉及 templates，所以 `template` 实参推导不成为讨论议题。现在我们却是处在 `template` part of C++（见[条款 1](./item-01.md)）领域内，`template` 实参推导是我们的重大议题。

只要利用一个事实，我们就可以缓和编译器在 `template` 实参推导方面受到的挑战：`template` `class` 内的 `friend` 声明式可以指涉某个特定函数。那意味 `class` `Rational`&lt;T&gt; 可以声明 `operator`&#42;是它的一个 `friend` 函数。Class templates 并不倚赖 `template` 实参推导（后者只施行于 `function` templates 身上），所以编译器总是能够在 `class` `Rational`&lt;T&gt; 具现化时得知 T。因此，令 `Rational`&lt;T&gt;`class` 声明适当的 `operator`&#42;为其 `friend` 函数，可简化整个问题：

```cpp
template<typename T>
class Rational {
public:
friend                                               // 声明
  const Rational operator*(const Rational& lhs,      // operator*函数，
                          const Rational& rhs);      // 细节详下。
};

template<typename T>                                 // 定义
const Rational<T> operator*(const Rational<T>& lhs,  // operator*函数。
                            const Rational<T>& rhs)
{ ... }
```

现在对 `operator`&#42;的混合式调用可以通过编译了，因为当对象 `oneHalf` 被声明为一个 `Rational`&lt;`int`&gt;，`class` `Rational`&lt;`int`&gt; 于是被具现化出来，而作为过程的一部分，`friend` 函数 `operator`&#42;（接受 `Rational`&lt;`int`&gt; 参数）也就被自动声明出来。后者身为一个函数而非函数模板（`function` `template`），因此编译器可在调用它时使用隐式转换函数（例如 `Rational` 的 non-explicit 构造函数），而这便是混合式调用之所以成功的原因。

但是，此情境下的“成功”是个有趣的字眼，因为虽然这段代码通过编译，却无法连接。稍后我马上回来处理这个问题，首先我要谈谈在 `Rational` 内声明 `operator`&#42;的语法。

在一个 `class` `template` 内，`template` 名称可被用来作为“`template` 和其参数”的简略表达方式，所以在 `Rational`&lt;T&gt; 内我们可以只写 `Rational` 而不必写 `Rational`&lt;T&gt;。本例中这只节省我们少打几个字，但若出现许多参数，或参数名称很长，这可以节省我们的时间，也可以让代码比较干净。我谈这个是因为，本例中的 `operator`&#42;被声明为接受并返回 Rationals（而非 `Rational`&lt;T&gt;s）。如果它被声明如下，一样有效：

```cpp
template<typename T>
class Rational {
public:
  ...

friend
  const Rational<T> operator*(const Rational<T>& lhs,
                              const Rational<T>& rhs);
  ...
};
```

然而使用简略表达方式（速记式）比较轻松也比较普遍。

现在回头想想我们的问题。混合式代码通过了编译，因为编译器知道我们要调用哪个函数（就是接受一个 `Rational`&lt;`int`&gt; 以及又一个 `Rational`&lt;`int`&gt; 的那个 `operator`&#42;），但那个函数只被声明于 `Rational` 内，并没有被定义出来。我们意图令此 `class` 外部的 `operator`&#42;`template` 提供定义式，但是行不通——如果我们自己声明了一个函数（那正是 `Rational` `template` 内的作为），就有责任定义那个函数。既然我们没有提供定义式，连接器当然找不到它！

或许最简单的可行办法就是将 `operator`&#42;函数本体合并至其声明式内：

```cpp
template<typename T>
class Rational {
public:
  ...

friend const Rational operator*(const Rational& lhs, const Rational& rhs)
{
  return Rational(lhs.numerator() * rhs.numerator(),      // 实现码与
                 lhs.denominator() * rhs.denominator());  // 条款24同
}

};
```

这便如同我们所期望地正常运作了起来：对 `operator`&#42;的混合式调用现在可编译连接并执行。万岁！

这项技术的一个趣味点是，我们虽然使用 `friend`，却与 `friend` 的传统用途“访问 `class` 的 non-public 成分”毫不相干。为了让类型转换可能发生于所有实参身上，我们需要一个 non-member 函数（[条款 24](./item-24.md)）；为了令这个函数被自动具现化，我们需要将它声明在 `class` 内部；而在 `class` 内部声明 non-member 函数的唯一办法就是：令它成为一个 `friend`。因此我们就这样做了。不习惯？是的。有效吗？不必怀疑。

一如[条款 30](./item-30.md) 所说，定义于 `class` 内的函数都暗自成为 `inline`，包括像 `operator`&#42;这样的 `friend` 函数。你可以将这样的 `inline` 声明所带来的冲击最小化，做法是令 `operator`&#42;不做任何事情，只调用一个定义于 `class` 外部的辅助函数。在本条款的例子中，这样做并没有太大意义，因为 `operator`&#42;已经是个单行函数，但对更复杂的函数而言，那么做也许就有价值。“令 `friend` 函数调用辅助函数”的做法的确值得细究一番。

“`Rational` 是个 `template`”这一事实意味上述的辅助函数通常也是个 `template`，所以定义了 `Rational` 的头文件代码，很典型地长这个样子：

```cpp
template<typename T> class Rational;  // 声明Rationaltemplate
template<typename T>                // 声明helpertemplate
const Rational<T> doMultiply( const Rational<T>& lhs,
                              const Rational<T>& rhs);

template<typename T>
class Rational {
public:
  ...

friend
  const Rational<T> operator*(const Rational<T>& lhs,
                              const Rational<T>& rhs)
  { return doMultiply(lhs, rhs); }  // 令friend调用helper
  ...
};
```

许多编译器实质上会强迫你把所有 `template` 定义式放进头文件内，所以你或许需要在头文件内定义 `doMultiply`（一如[条款 30](./item-30.md) 所言，这样的 templates 不需非得是 `inline` 不可），看起来像这样：

```cpp
template<typename T>                                      // 若有必要，
const Rational<T> doMultiply(const Rational<T>& lhs,       // 在头文件内定义
                             const Rational<T>& rhs)      // helper template
{
  return Rational<T>(lhs.numerator() * rhs.numerator(),
                     lhs.denominator() * rhs.denominator());
}
```

作为一个 `template`，`doMultiply` 当然不支持混合式乘法，但它其实也不需要。它只被 `operator`&#42;调用，而 `operator`&#42;支持了混合式操作！本质上 `operator`&#42;支持了类型转换所需的任何东西，确保两个 `Rational` 对象能够相乘，然后它将这两个对象传给一个适当的 `doMultiply` `template` 具现体，完成实际的乘法操作。协作为成功之本，不是吗？

## 请记住

- 当我们编写一个 `class` `template`，而它所提供之“与此 `template` 相关的”函数支持“所有参数之隐式类型转换”时，请将那些函数定义为“`class` `template` 内部的 `friend` 函数”。
