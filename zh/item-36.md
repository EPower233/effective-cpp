# 条款 36　绝不重新定义继承而来的 non-virtual 函数

Never redefine an inherited non-virtual function.

假设我告诉你，classD 系由 classB 以 `public` 形式派生而来，classB 定义有一个 `public` 成员函数 `mf`。由于 `mf` 的参数和返回值都不重要，所以我假设两者皆为 `void`。换句话说我的意思是：

```cpp
class B {
public:
  void mf();
  ...
};

class D: public B { ... };
```

虽然我们对 B，D 和 `mf` 一无所知，但面对一个类型为 D 的对象 x：

```cpp
D x;                 // x 是一个类型为 D 的对象
```

如果以下行为：

```cpp
B *pB = &x;  // 获得一个指针指向x

pB->mf();    // 经由该指针调用mf
```

异于以下行为：

```cpp
D *pD = &x;  // 获得一个指针指向x

pD->mf();    // 经由该指针调用mf
```

你可能会相当惊讶。毕竟两者都通过对象 x 调用成员函数 `mf`。由于两者所调用的函数都相同，凭借的对象也相同，所以行为也应该相同，是吗？

是的，理应如此，但事实可能不是如此。更明确地说，如果 `mf` 是个 non-virtual 函数而 D 定义有自己的 `mf` 版本，那就不是如此：

```cpp
class D: public B {
public:
  void mf();  // 遮掩（hides）了B：:mf；见条款33

  ...

};

pB->mf();     // 调用B：：mf

pD->mf();     // 调用D：：mf
```

造成此一两面行为的原因是，non-virtual 函数如 B::`mf` 和 D::`mf` 都是静态绑定（statically bound，见[条款 37](./item-37.md)）。这意思是，由于 `pB` 被声明为一个 pointer-to-B，通过 `pB` 调用的 non-virtual 函数永远是 B 所定义的版本，即使 `pB` 指向一个类型为“B 派生之 `class`”的对象，一如本例。

但另一方面，`virtual` 函数却是动态绑定（dynamically bound，见[条款 37](./item-37.md)），所以它们不受这个问题之苦。如果 `mf` 是个 `virtual` 函数，不论是通过 `pB` 或 `pD` 调用 `mf`，都会导致调用 D::`mf`，因为 `pB` 和 `pD` 真正指的都是一个类型为 D 的对象。

如果你正在编写 classD 并重新定义继承自 classB 的 non-virtual 函数 `mf`，D 对象很可能展现出精神分裂的不一致行径。更明确地说，当 `mf` 被调用，任何一个 D 对象都可能表现出 B 或 D 的行为；决定因素不在对象自身，而在于“指向该对象之指针”当初的声明类型。References 也会展现和指针一样难以理解的行径。

但那只是实务面上的讨论。我知道你真正想要的是理论层面的理由（关于“绝不重新定义继承而来的 non-virtual 函数”这回事）。我很乐意为你服务。

[条款 32](./item-32.md) 已经说过，所谓 `public` 继承意味 is-a（是一种）的关系。[条款 34](./item-34.md) 则描述为什么在 `class` 内声明一个 non-virtual 函数会为该 `class` 建立起一个不变性（invariant），凌驾其特异性（specialization）。如果你将这两个观点施行于两个 classes B 和 D 以及 non-virtual 成员函数 B::`mf` 身上，那么：

- 适用于 B 对象的每一件事，也适用于 D 对象，因为每个 D 对象都是一个 B 对象；

- B 的 derived classes 一定会继承 `mf` 的接口和实现，因为 `mf` 是 B 的一个 non-virtual 函数。

现在，如果 B 重新定义 `mf`，你的设计便出现矛盾。如果 D 真有必要实现出与 B 不同的 `mf`，并且如果每一个 B 对象—不管多么特化—真的必须使用 B 所提供的 `mf` 实现码，那么“每个 D 都是一个 B”就不为真。既然如此 D 就不该以 `public` 形式继承 B。另一方面，如果 D 真的必须以 `public` 方式继承 B，并且如果 D 真有需要实现出与 B 不同的 `mf`，那么 `mf` 就无法为 B 反映出“不变性凌驾特异性”的性质。既然这样 `mf` 应该声明为 `virtual` 函数。最后，如果每个 D 真的是一个 B，并且如果 `mf` 真的为 B 反映出“不变性凌驾特异性”的性质，那么 D 便不需要重新定义 `mf`，而且它也不应该尝试这样做。

不论哪一个观点，结论都相同：任何情况下都不该重新定义一个继承而来的 non-virtual 函数。如果此条款使你感到枯燥乏味，或许是因为你已经读过[条款 7](./item-07.md)，该条款解释为什么多态性（polymorphic）base classes 内的析构函数应该是 `virtual`。如果你违反那个准则（也就是说如果你在 polymorphic base `class` 内声明一个 non-virtual 析构函数），你也就违反了本条款，因为 derived classes 绝对不该重新定义一个继承而来的 non-virtual 函数（此处指的是 base `class` 析构函数）。即使没有声明析构函数，此亦为真，因为[条款 5](./item-05.md) 说，析构函数是“如果你没有为自己声明一个，编译器会为你生成一个”的数种成员函数之一。就本质而言，[条款 7](./item-07.md) 只不过是本条款的一个特殊案例，尽管它也足够重要到单独成为一个条款。

## 请记住

- 绝对不要重新定义继承而来的 non-virtual 函数。
